import { test } from 'node:test'
import assert from 'node:assert/strict'
import { surfaces } from '../src/data/surfaces.ts'
import { documentationBySurface } from '../src/data/documentation.ts'
import { platformResearch } from '../src/data/researched-platform.ts'
import { storageResearch } from '../src/data/researched-storage.ts'
import { transportResearch } from '../src/data/researched-transport.ts'
import { analyticsResearch } from '../src/data/researched-analytics.ts'
import { businessAppResearch } from '../src/data/researched-business-apps.ts'
import { capabilities, catalogueAlgorithms, categories, comparisonIds, emptyFilters, evidenceStatus, exportCatalogue, filterSurfaces, pqcHeadline, readFilters } from '../src/lib/catalogue.ts'

test('researched catalogue has distinct complete records without claiming human verification', () => {
  assert.equal(surfaces.length, 33)
  assert.equal(new Set(surfaces.map((surface) => surface.product)).size, 20)
  assert.equal(new Set(surfaces.map((s) => s.id)).size, surfaces.length)
  const researchedIds = [...Object.keys(platformResearch), ...Object.keys(storageResearch), ...Object.keys(transportResearch), ...Object.keys(businessAppResearch), ...Object.keys(analyticsResearch)]
  assert.deepEqual(researchedIds.sort(), surfaces.map((s) => s.id).sort())
  assert.equal(new Set(surfaces.map((s) => s.layer)).size, 3)
  for (const s of surfaces) {
    assert.match(s.id, /^[a-z0-9-]+$/)
    for (const value of [s.product, s.name, s.scope, s.summary, s.plaintextBoundary, s.preferred, s.required, s.defaultConfiguration, s.cbc.rationale, s.keys.model, s.guidance.rationale, s.guidance.nextStep]) assert.ok(value.trim().length > 0, s.id)
    assert.ok(s.algorithms.length && s.controls.length && s.considerations.length && s.evidence.length, s.id)
    assert.equal(s.verification.status, 'Source-reviewed')
    assert.ok(s.verification.reviewedOn)
    assert.equal(evidenceStatus(s, new Date(`${s.verification.reviewedOn}T12:00:00Z`)), 'Source-reviewed')
    assert.equal(s.research?.method, 'First-party documentation review')
    assert.ok(s.research.gaps.every((gap) => gap.trim().length > 0))
    for (const source of s.evidence) {
      assert.equal(new URL(source.url).origin, 'https://learn.microsoft.com')
      assert.ok(source.claims?.length, `${s.id}: ${source.label}`)
      for (const claim of source.claims) {
        assert.ok(claim.statement.trim().length > 0)
        assert.ok(claim.fields.length > 0)
      }
    }
  }
})

test('filters are composable and case-insensitive across meaningful attributes', () => {
  assert.equal(filterSurfaces(surfaces, emptyFilters).length, surfaces.length)
  const sample = surfaces[0]
  const q = `  ${sample.product.toUpperCase()}   ${sample.algorithms[0]}  `
  assert.ok(filterSurfaces(surfaces, { ...emptyFilters, q }).some((s) => s.id === sample.id))
  for (const category of categories) {
    const results = filterSurfaces(surfaces, { ...emptyFilters, category })
    assert.ok(results.length > 0, category)
    assert.ok(results.every((s) => s.category === category))
  }
  const combined = filterSurfaces(surfaces, { ...emptyFilters, category: sample.category, layer: sample.layer, control: sample.control })
  assert.ok(combined.some((s) => s.id === sample.id))
  assert.ok(combined.every((s) => s.category === sample.category && s.layer === sample.layer && s.control === sample.control))
  assert.equal(filterSurfaces(surfaces, { ...emptyFilters, q: 'nonexistent-protocol-xyz' }).length, 0)
})

test('every surface has curated documentation without promoting capability verification', () => {
  assert.deepEqual(Object.keys(documentationBySurface).sort(), surfaces.map((s) => s.id).sort())
  for (const surface of surfaces) {
    const { reference, configuration, configurationNote } = surface.documentation
    assert.ok(reference.title.trim().length > 0)
    assert.ok(configurationNote.trim().length > 0)
    for (const link of [reference, configuration].filter((link) => link !== undefined)) {
      const url = new URL(link.url)
      assert.equal(url.protocol, 'https:')
      assert.equal(url.hostname, 'learn.microsoft.com')
      assert.equal(url.username, '')
      assert.equal(url.password, '')
      assert.ok(link.checkedOn === null || /^\d{4}-\d{2}-\d{2}$/.test(link.checkedOn))
      if (link.checkedOn) assert.equal(new Date(link.checkedOn).toISOString().slice(0, 10), link.checkedOn)
    }
    assert.notEqual(evidenceStatus(surface), 'Verified')
  }
  assert.ok(surfaces.find((s) => s.id === 'front-door-client-ingress')!.documentation.configuration!.url.endsWith('#configure-a-tls-policy'))
  assert.equal(surfaces.find((s) => s.id === 'microsoft-365-https')!.documentation.configuration, undefined)
})

test('source review requires claim mappings and never auto-promotes a draft', () => {
  const record = structuredClone(surfaces[0])
  const now = new Date('2026-09-09T12:00:00Z')
  record.verification = { status: 'Source-reviewed', reviewedOn: '2026-09-09', nextReview: '2026-12-08', owner: 'AI-assisted documentation review' }
  assert.equal(evidenceStatus(record, now), 'Source-reviewed')
  assert.equal(evidenceStatus(record, new Date('2026-12-09')), 'Review overdue')
  record.evidence = record.evidence.map(({ label, url }) => ({ label, url }))
  assert.equal(evidenceStatus(record, now), 'Review incomplete')
  record.verification.status = 'Illustrative'
  assert.equal(evidenceStatus(record, now), 'Illustrative')
  record.verification.status = 'Source-reviewed'
  delete record.research
  assert.equal(evidenceStatus(record, now), 'Review incomplete')
})

test('scoped unknowns and real CBC constructions are not collapsed into blanket safety claims', () => {
  const byId = (id: string) => surfaces.find((surface) => surface.id === id)!
  assert.equal(byId('managed-disks-server-encryption').cbc.status, 'Not assessed')
  assert.equal(byId('azure-sql-always-encrypted').cbc.status, 'Required by construction')
  assert.equal(byId('cosmos-client-always-encrypted').cbc.status, 'Required by construction')
  assert.equal(byId('cosmos-server-side-at-rest').cbc.status, 'Not assessed')
  assert.equal(byId('backup-vaulted-data-at-rest').cbc.status, 'Not assessed')
  assert.equal(byId('azure-files-at-rest').cbc.status, 'Not assessed')
  assert.equal(byId('netapp-volume-cmk').cbc.status, 'Not used')
  assert.ok(byId('netapp-volume-cmk').algorithms.some((algorithm) => algorithm.includes('XTS-AES-256')))
  assert.equal(byId('blob-client-side-v2').cbc.status, 'Not used')
  assert.ok(byId('blob-client-side-v2').algorithms.every((algorithm) => !algorithm.includes('CBC')))
  assert.match(byId('azure-files-smb').scope, /all classic shares in the storage account/)
  assert.equal(byId('managed-hsm-key-wrapping').cbc.status, 'Optional / policy-dependent')
  assert.equal(byId('microsoft-365-https').protocols.includes('TLS 1.3'), false)
  assert.ok(byId('purview-document-encryption').algorithms.some((algorithm) => algorithm.includes('AES-256-CBC')))
})

test('capability filters never infer support from an unknown or wrapping key', () => {
  const predicates = {
    tls13: (s: typeof surfaces[number]) => s.protocols.includes('TLS 1.3'),
    pqc: (s: typeof surfaces[number]) => s.pqc.status === 'Supported',
    cmk: (s: typeof surfaces[number]) => s.keys.cmk === 'Supported',
    hsm: (s: typeof surfaces[number]) => s.keys.hsm === 'Supported',
    field: (s: typeof surfaces[number]) => s.granularity === 'Field / property',
    'cbc-free': (s: typeof surfaces[number]) => s.cbc.status === 'Not used',
    'cbc-required': (s: typeof surfaces[number]) => s.cbc.status === 'Required by construction',
  }
  for (const { value } of capabilities) {
    const expected = surfaces.filter(predicates[value]).map((s) => s.id).sort()
    const actual = filterSurfaces(surfaces, { ...emptyFilters, capability: value }).map((s) => s.id).sort()
    assert.deepEqual(actual, expected)
    assert.ok(actual.length > 0, value)
  }
})

test('PQC support and controls follow the surface rather than the product or cipher suite', () => {
  const frontDoor = surfaces.find((s) => s.id === 'front-door-client-ingress')!
  const origin = surfaces.find((s) => s.id === 'front-door-origin-connection')!
  const appService = surfaces.find((s) => s.id === 'app-service-https')!
  const schannel = surfaces.find((s) => s.id === 'windows-schannel-tls')!
  const finance = surfaces.find((s) => s.id === 'dynamics-365-finops-https')!
  const sqlTde = surfaces.find((s) => s.id === 'azure-sql-tde')!
  const filtered = filterSurfaces(surfaces, readFilters(new URLSearchParams('capability=pqc')))
  assert.deepEqual(filtered.map((s) => s.id).sort(), [frontDoor.id, appService.id, schannel.id].sort())
  assert.ok(origin.protocols.includes('TLS 1.3'))
  assert.equal(origin.pqc.status, 'Not documented')
  assert.equal(finance.pqc.status, 'Not supported')
  assert.equal(pqcHeadline(appService), 'Supported · Provider-managed')
  assert.ok(catalogueAlgorithms(frontDoor).includes('SecP384r1MLKEM1024 (Hybrid PQC; TLS key exchange)'))
  assert.ok(catalogueAlgorithms(schannel).includes('ML-DSA (PQC; TLS certificate authentication)'))
  assert.ok(sqlTde.algorithms.some((algorithm) => algorithm.startsWith('AES-128 / 192 / 256 symmetric')))
  assert.equal(sqlTde.pqc.algorithms, undefined)
  assert.deepEqual(filterSurfaces(surfaces, { ...emptyFilters, q: 'x25519mlkem768' }).map((s) => s.id).sort(), [frontDoor.id, appService.id].sort())
})

test('each PQC assessment has scoped guidance and dated sources; only documented capabilities have tags', () => {
  const exported = exportCatalogue(surfaces, emptyFilters)
  for (const { id, pqc } of exported.records) {
    assert.ok(pqc.rationale.trim() && pqc.nextStep.trim(), id)
    assert.equal(new Date(pqc.reviewedOn).toISOString().slice(0, 10), pqc.reviewedOn)
    assert.ok(pqc.sources.length, id)
    assert.equal(new Set(pqc.sources.map((source) => source.url)).size, pqc.sources.length, id)
    for (const source of pqc.sources) {
      const url = new URL(source.url)
      assert.equal(url.protocol, 'https:')
      assert.ok(['learn.microsoft.com', 'techcommunity.microsoft.com'].includes(url.hostname), id)
      if (source.guide) assert.equal(url.hostname, 'learn.microsoft.com')
    }
    if (pqc.status === 'Supported') {
      assert.ok(pqc.algorithms.length && pqc.sources.some((source) => source.guide), id)
    } else {
      assert.equal(pqc.algorithms, undefined, id)
    }
  }
})

test('unknown URL filters fall back to a visible, consistent state', () => {
  assert.deepEqual(readFilters(new URLSearchParams('category=bogus&layer=bogus&control=bogus&capability=bogus&sort=bogus')), emptyFilters)
  assert.equal(readFilters(new URLSearchParams('q=AES%26TLS')).q, 'AES&TLS')
  assert.equal(readFilters(new URLSearchParams('capability=cmk&layer=At+rest')).layer, 'At rest')
})

test('business and analytics families have separately scoped cloud transport and stored-data records', () => {
  const families = [
    { product: 'Power Platform', category: 'Business applications' },
    { product: 'Dynamics 365', category: 'Business applications' },
    { product: 'Microsoft Fabric', category: 'Analytics' },
    { product: 'Power BI', category: 'Analytics' },
  ]
  for (const { product, category } of families) {
    const records = surfaces.filter((surface) => surface.product === product)
    assert.ok(records.length >= 2, product)
    assert.ok(records.every((surface) => surface.category === category), product)
    assert.ok(records.some((surface) => surface.layer === 'In transit'), product)
    assert.ok(records.some((surface) => surface.layer === 'At rest'), product)
    assert.ok(records.every((surface) => surface.verification.status === 'Source-reviewed'), product)
    assert.ok(filterSurfaces(surfaces, { ...emptyFilters, q: product }).some((surface) => surface.product === product), product)
    for (const record of records.filter((surface) => surface.layer === 'In transit')) {
      assert.equal(record.granularity, 'Connection', record.id)
      assert.equal(record.keys.cmk, 'Not applicable', record.id)
    }
  }
})

test('new category URLs and exports retain scoped records without inferring field encryption from CMK', () => {
  for (const category of ['Business applications', 'Analytics']) {
    const filters = readFilters(new URLSearchParams({ category, layer: 'At rest' }))
    assert.equal(filters.category, category)
    const records = filterSurfaces(surfaces, filters)
    assert.ok(records.length > 0, category)
    assert.ok(records.every((surface) => surface.category === category && surface.layer === 'At rest'))
    assert.deepEqual(exportCatalogue(records, filters).records, records)
    assert.deepEqual(filterSurfaces(surfaces, { ...filters, capability: 'field' }), [])
  }
})

test('new SaaS transport filters follow documented protocol and cipher scope', () => {
  const byId = (id: string) => surfaces.find((surface) => surface.id === id)!
  const tls13 = new Set(filterSurfaces(surfaces, { ...emptyFilters, capability: 'tls13' }).map((surface) => surface.id))
  for (const id of ['power-platform-dataverse-https', 'fabric-service-https']) assert.ok(tls13.has(id), id)
  for (const id of ['dynamics-365-finops-https', 'power-bi-service-https']) assert.ok(!tls13.has(id), id)
  for (const id of ['power-platform-dataverse-https', 'dynamics-365-finops-https']) {
    const record = byId(id)
    assert.equal(record.cbc.status, 'Optional / policy-dependent')
    assert.ok(record.algorithms.some((algorithm) => algorithm.includes('_CBC_')))
    assert.ok(record.algorithms.some((algorithm) => algorithm.includes('_GCM_')))
  }
  for (const id of ['power-platform-dataverse-https', 'dynamics-365-finops-https', 'fabric-service-https', 'power-bi-service-https']) {
    assert.equal(byId(id).documentation.configuration, undefined, id)
  }
  for (const id of ['fabric-service-https', 'power-bi-service-https']) assert.equal(byId(id).cbc.status, 'Not assessed')
})

test('analytics key options retain their narrower coverage and distinct HSM integrations', () => {
  const byId = (id: string) => surfaces.find((surface) => surface.id === id)!
  const hsmIds = filterSurfaces(surfaces, { ...emptyFilters, category: 'Analytics', capability: 'hsm' }).map((surface) => surface.id).sort()
  assert.deepEqual(hsmIds, ['fabric-workspace-cmk', 'power-bi-semantic-model-byok'])
  for (const id of ['fabric-onelake-at-rest', 'power-bi-persisted-data-at-rest']) {
    assert.equal(byId(id).keys.cmk, 'Provider-dependent', id)
    assert.equal(byId(id).keys.hsm, 'Provider-dependent', id)
  }
  assert.ok(byId('fabric-workspace-cmk').keys.stores.some((store) => store.includes('Managed HSM')))
  assert.ok(byId('power-bi-semantic-model-byok').keys.stores.every((store) => !store.includes('Managed HSM')))
  assert.ok(byId('power-bi-semantic-model-byok').keys.stores.some((store) => store.includes('RSA-HSM 4096')))
  for (const id of ['fabric-workspace-cmk', 'power-bi-semantic-model-byok']) {
    assert.ok(byId(id).documentation.configuration)
    assert.match(byId(id).plaintextBoundary, /not.*field/i)
  }
  const newIds = new Set([...Object.keys(businessAppResearch), ...Object.keys(analyticsResearch)])
  for (const surface of surfaces.filter((record) => newIds.has(record.id) && record.layer === 'At rest')) {
    assert.equal(surface.cbc.status, 'Not assessed', surface.id)
    assert.notEqual(surface.granularity, 'Field / property', surface.id)
  }
})

test('comparison IDs are known, unique and limited to four', () => {
  const ids = surfaces.slice(0, 6).map((s) => s.id)
  assert.deepEqual(comparisonIds([ids[0], 'missing', ...ids].join(','), surfaces), ids.slice(0, 4))
  assert.deepEqual(comparisonIds(null, surfaces), [])
})

test('verified records require evidence, ownership and a coherent review window', () => {
  const record = structuredClone(surfaces[0])
  const now = new Date('2026-09-09T12:00:00Z')
  record.verification = { status: 'Verified', reviewedOn: '2026-09-01', nextReview: '2026-12-01', owner: 'Product reviewer' }
  assert.equal(evidenceStatus(record, now), 'Verified')
  record.verification.nextReview = '2026-09-08'
  assert.equal(evidenceStatus(record, now), 'Review overdue')
  record.verification.nextReview = '2026-09-09'
  assert.equal(evidenceStatus(record, now), 'Verified')
  record.verification.reviewedOn = '2026-09-10'
  assert.equal(evidenceStatus(record, now), 'Review incomplete')
  record.verification.reviewedOn = null
  assert.equal(evidenceStatus(record, now), 'Review incomplete')
  record.verification.reviewedOn = 'not-a-date'
  assert.equal(evidenceStatus(record, now), 'Review incomplete')
  record.verification.reviewedOn = '2026-02-30'
  assert.equal(evidenceStatus(record, now), 'Review incomplete')
  record.verification.reviewedOn = '2026-09-01'
  record.verification.owner = 'Unassigned'
  assert.equal(evidenceStatus(record, now), 'Review incomplete')
  record.verification.owner = 'Product reviewer'
  record.evidence = []
  assert.equal(evidenceStatus(record, now), 'Review incomplete')
})

test('export preserves selected scope, full records and provenance warnings', () => {
  const filters = { ...emptyFilters, layer: 'Client-side' }
  const records = filterSurfaces(surfaces, filters)
  const exported = JSON.parse(JSON.stringify(exportCatalogue(records, filters)))
  assert.equal(exported.schemaVersion, '1.3.0')
  assert.match(exported.disclaimer, /Illustrative/)
  assert.deepEqual(exported.filters, filters)
  assert.deepEqual(exported.records, records)
  assert.ok(exported.records.every((record: typeof surfaces[number]) => record.documentation.reference.url))
  assert.ok(exported.records.every((record: typeof surfaces[number]) => record.research && record.evidence.some((source) => source.claims?.length)))
  assert.deepEqual(exportCatalogue([], emptyFilters).records, [])
})

test('sorting uses the requested dimension with deterministic product tie-breaking', () => {
  for (const key of ['product', 'layer', 'control'] as const) {
    const records = filterSurfaces(surfaces, { ...emptyFilters, sort: key })
    for (let i = 1; i < records.length; i++) assert.ok(records[i - 1][key].localeCompare(records[i][key]) <= 0, key)
  }
})
