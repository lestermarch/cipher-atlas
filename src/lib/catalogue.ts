import type { Category, Surface } from '../data/types.ts'

export const categories = ['Networking', 'Compute', 'Storage', 'Databases', 'Microsoft 365', 'Platform', 'Business applications', 'Analytics'] as const satisfies readonly Category[]
export const layers = ['In transit', 'At rest', 'Client-side'] as const
export const controls = ['Customer-configurable', 'Policy selection', 'Provider-managed', 'Client-managed'] as const
export const capabilities = [
  { value: 'tls13', label: 'TLS 1.3 listed' },
  { value: 'pqc', label: 'PQC support documented' },
  { value: 'cmk', label: 'Customer-managed keys' },
  { value: 'hsm', label: 'HSM support listed' },
  { value: 'field', label: 'Field-level encryption' },
  { value: 'cbc-free', label: 'CBC not used on this surface' },
  { value: 'cbc-required', label: 'CBC required by construction' },
] as const

export interface Filters {
  q: string
  category: string
  layer: string
  control: string
  capability: string
  sort: string
}

export const emptyFilters: Filters = { q: '', category: '', layer: '', control: '', capability: '', sort: 'product' }

export function readFilters(params: URLSearchParams): Filters {
  const known = (key: string, allowed: readonly string[]) => {
    const value = params.get(key) ?? ''
    return allowed.includes(value) ? value : ''
  }
  return {
    q: params.get('q') ?? '',
    category: known('category', categories),
    layer: known('layer', layers),
    control: known('control', controls),
    capability: known('capability', capabilities.map((item) => item.value)),
    sort: known('sort', ['product', 'layer', 'control']) || 'product',
  }
}

function matchesCapability(surface: Surface, capability: string) {
  switch (capability) {
    case 'tls13': return surface.protocols.includes('TLS 1.3')
    case 'pqc': return surface.pqc.status === 'Supported'
    case 'cmk': return surface.keys.cmk === 'Supported'
    case 'hsm': return surface.keys.hsm === 'Supported'
    case 'field': return surface.granularity === 'Field / property'
    case 'cbc-free': return surface.cbc.status === 'Not used'
    case 'cbc-required': return surface.cbc.status === 'Required by construction'
    default: return true
  }
}

export function pqcHeadline({ pqc }: Surface) {
  return pqc.status === 'Supported' ? `${pqc.status} · ${pqc.control}` : pqc.status
}

export function catalogueAlgorithms(surface: Surface) {
  return [...surface.algorithms, ...(surface.pqc.algorithms ?? []).map(({ name, kind, purpose }) => `${name} (${kind}; ${purpose})`)]
}

export function filterSurfaces(surfaces: Surface[], filters: Filters): Surface[] {
  const words = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return surfaces.filter((surface) => {
    const text = [
      surface.product, surface.name, surface.summary, surface.category, surface.layer,
      surface.granularity, ...surface.protocols, ...catalogueAlgorithms(surface), ...surface.keys.stores,
      surface.pqc.status === 'Supported' ? 'post-quantum cryptography' : '',
      surface.keys.model, surface.control, surface.cbc.status,
    ].join(' ').toLowerCase()
    return words.every((word) => text.includes(word))
      && (!filters.category || surface.category === filters.category)
      && (!filters.layer || surface.layer === filters.layer)
      && (!filters.control || surface.control === filters.control)
      && matchesCapability(surface, filters.capability)
  }).sort((a, b) => {
    const first = filters.sort === 'layer' ? a.layer.localeCompare(b.layer)
      : filters.sort === 'control' ? a.control.localeCompare(b.control) : 0
    return first || a.product.localeCompare(b.product) || a.name.localeCompare(b.name)
  })
}

export function comparisonIds(value: string | null, surfaces: Surface[]): string[] {
  const valid = new Set(surfaces.map((surface) => surface.id))
  return [...new Set((value ?? '').split(','))].filter((id) => valid.has(id)).slice(0, 4)
}

export function evidenceStatus(surface: Surface, today = new Date()): 'Illustrative' | 'Source-reviewed' | 'Review overdue' | 'Verified' | 'Review incomplete' {
  if (surface.verification.status === 'Illustrative') return 'Illustrative'
  const { status, reviewedOn, nextReview, owner } = surface.verification
  const parseDate = (value: string | null) => {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN
    const timestamp = Date.parse(value)
    return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value ? timestamp : NaN
  }
  const review = parseDate(reviewedOn)
  const next = parseDate(nextReview)
  if (!Number.isFinite(review) || !Number.isFinite(next) || review > today.getTime()
    || next <= review || !owner.trim() || owner === 'Unassigned' || surface.evidence.length === 0) return 'Review incomplete'
  if (status === 'Source-reviewed' && (!surface.research || !surface.evidence.some((source) => source.claims?.some((claim) => claim.fields.length > 0 && claim.statement.trim())))) return 'Review incomplete'
  const day = today.toISOString().slice(0, 10)
  return nextReview! < day ? 'Review overdue' : status
}

export function exportCatalogue(records: Surface[], filters: Filters) {
  return {
    schemaVersion: '1.3.0',
    exportedAt: new Date().toISOString(),
    title: 'Cipher Atlas - Microsoft encryption catalogue',
    disclaimer: 'Source-reviewed means AI-assisted first-party documentation review, not human verification, a security assessment or evidence of negotiated traffic. Review claim citations, scope and research gaps. PQC support is scoped to this record and is not a compliance determination. Illustrative records remain unverified. Configuration guide review is separate from capability evidence.',
    filters,
    records,
  }
}
