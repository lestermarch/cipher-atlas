import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowRightLeft, ArrowUpRight, Check, ChevronRight, ExternalLink, FileCheck2, Info, KeyRound, LockKeyhole, ShieldCheck, X } from 'lucide-react'
import type { Surface } from '../data/types'
import { catalogueAlgorithms, evidenceStatus, pqcHeadline } from '../lib/catalogue'
import { DocumentationLinks } from './DocumentationLinks'

export function LayerBadge({ layer }: { layer: Surface['layer'] }) {
  const Icon = layer === 'In transit' ? ArrowRightLeft : layer === 'At rest' ? LockKeyhole : KeyRound
  return <span className={`badge layer-${layer.toLowerCase().replaceAll(' ', '-')}`}><Icon size={12} aria-hidden="true" />{layer}</span>
}

export function EvidenceBadge({ surface }: { surface: Surface }) {
  const status = evidenceStatus(surface)
  return <span className={`evidence-badge ${status === 'Verified' ? 'verified' : ''}`}><span className="status-dot" />{status === 'Illustrative' ? 'Illustrative data' : status}</span>
}

export function Definition({ term, children }: { term: string; children: React.ReactNode }) {
  return <div className="definition"><dt>{term}</dt><dd>{children}</dd></div>
}

function ResearchGaps({ surface }: { surface: Surface }) {
  if (!surface.research) return null
  return <section className="research-gaps" aria-label="Research limitations">
    <h3>Open questions and limits</h3>
    <p className="muted">AI-assisted documentation review, not human sign-off or a live configuration assessment. Catalogue recommendations are guidance, not service defaults.</p>
    {surface.research.gaps.length > 0
      ? <ul className="considerations">{surface.research.gaps.map((gap) => <li key={gap}>{gap}</li>)}</ul>
      : <p className="muted">No additional documentation gaps recorded within this scope. Deployment-specific assessment is still required.</p>}
  </section>
}

function PqcContext({ surface }: { surface: Surface }) {
  const { rationale, nextStep, reviewedOn, sources } = surface.pqc
  return <section aria-labelledby="pqc-in-context">
    <h3 id="pqc-in-context">Post-quantum cryptography (PQC) in context</h3>
    <div className="context-card">
      <strong>{pqcHeadline(surface)}</strong>
      <p>{rationale}</p>
      <div className="next-step"><ArrowUpRight size={18} aria-hidden="true" /><span>{nextStep}</span></div>
      <p>Sources reviewed <time dateTime={reviewedOn}>{reviewedOn}</time>. Not a compliance determination.</p>
      <ul className="pqc-sources">{sources.map((source) => <li key={source.url}>
        <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}<ExternalLink size={12} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
      </li>)}</ul>
    </div>
  </section>
}

export function SurfaceDetails({ surface, selected, canCompare, onCompare, onClose, restoreFocus }: {
  surface: Surface; selected: boolean; canCompare: boolean; onCompare: () => void; onClose: () => void; restoreFocus: () => void
}) {
  const [section, setSection] = useState('Overview')
  return <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
    <Dialog.Portal>
      <Dialog.Overlay className="dialog-overlay" />
      <Dialog.Content className="detail-panel" aria-describedby="detail-description" onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus() }}>
        <div className="detail-topline"><span>CATALOGUE <ChevronRight size={12} /> {surface.category.toUpperCase()}</span><Dialog.Close className="icon-button" aria-label="Close surface details"><X size={20} /></Dialog.Close></div>
        <div className="detail-heading">
          <LayerBadge layer={surface.layer} />
          <Dialog.Title>{surface.product}</Dialog.Title>
          <p className="detail-subtitle">{surface.name}</p>
          <Dialog.Description id="detail-description">{surface.summary}</Dialog.Description>
          <div className="detail-heading-footer"><EvidenceBadge surface={surface} /><button className="button secondary compact" onClick={onCompare} disabled={!selected && !canCompare}>{selected ? <Check size={15} /> : <ArrowRightLeft size={15} />}{selected ? 'Remove from comparison' : canCompare ? 'Add to comparison' : 'Comparison full (4)'}</button></div>
        </div>
        <nav className="detail-tabs" aria-label="Surface sections">
          {['Overview', 'Cryptography', 'Key management', 'Evidence'].map((item) => <button key={item} aria-current={section === item ? 'page' : undefined} onClick={() => setSection(item)}>{item}</button>)}
        </nav>
        <div className="detail-body">
          <div className="note compact-note"><Info size={16} /><p>{surface.verification.status === 'Illustrative' ? 'Illustrative record. Validate the exact SKU, policy and client before using this in an architecture or security review.' : 'A documented capability is not proof of your configuration or the cipher negotiated on a connection.'}</p></div>
          {section === 'Overview' && <>
            <h3>Documentation and setup</h3>
            <DocumentationLinks surface={surface} expanded showPqcGuides />
            <ResearchGaps surface={surface} />
            <h3><ShieldCheck size={18} /> Protection boundary</h3>
            <dl className="definition-list"><Definition term="Applies to">{surface.scope}</Definition><Definition term="Encryption granularity">{surface.granularity}</Definition><Definition term="Where plaintext exists">{surface.plaintextBoundary}</Definition><Definition term="Who controls this">{surface.control}</Definition></dl>
            <h3>Context, not a risk score</h3>
            <div className="context-card"><span className="eyebrow">{surface.guidance.posture}</span><p>{surface.guidance.rationale}</p><div className="next-step"><ArrowUpRight size={18} /><span>{surface.guidance.nextStep}</span></div></div>
            <h3>Implementation considerations</h3><ul className="considerations">{surface.considerations.map((item) => <li key={item}>{item}</li>)}</ul>
          </>}
          {section === 'Cryptography' && <>
            <h3>Protocol and construction</h3>
            <dl className="definition-list">
              <Definition term="Protocols">{surface.protocols.length ? surface.protocols.join(', ') : 'Not a transport surface'}</Definition>
              <Definition term="Algorithms / constructions"><div className="algorithm-stack">
                {surface.algorithms.map((item) => <code key={item}>{item}</code>)}
                {surface.pqc.algorithms?.map(({ name, kind, purpose }) => <div className="pqc-algorithm" key={name}>
                  <code>{name}</code><span className="badge pqc-badge">{kind}</span><span>{purpose}</span>
                </div>)}
              </div></Definition>
              <Definition term="Preferred option">{surface.preferred}</Definition>
              <Definition term="Default configuration">{surface.defaultConfiguration}</Definition>
              <Definition term="Required use">{surface.required}</Definition>
              <Definition term="Observed use">Not measured. This catalogue does not inspect your traffic or resources.</Definition>
            </dl>
            <h3>CBC in context</h3><div className="context-card"><strong>{surface.cbc.status}</strong><p>{surface.cbc.rationale}</p></div>
            <PqcContext surface={surface} />
            <h3>Configuration options</h3><ul className="considerations">{surface.controls.map((item) => <li key={item}>{item}</li>)}</ul>
            <DocumentationLinks surface={surface} expanded />
            <ResearchGaps surface={surface} />
          </>}
          {section === 'Key management' && <>
            <h3><KeyRound size={18} /> Key ownership and custody</h3>
            <dl className="definition-list">
              <Definition term="Customer-managed keys">{surface.keys.cmk}</Definition>
              <Definition term="HSM integration">{surface.keys.hsm}</Definition>
              <Definition term="Key stores / providers">{surface.keys.stores.length ? surface.keys.stores.join('; ') : 'Not applicable to this record'}</Definition>
              <Definition term="Key relationship">{surface.keys.model}</Definition>
              <Definition term="Plaintext / trust boundary">{surface.plaintextBoundary}</Definition>
            </dl>
            <div className="context-card"><strong>Key custody is not encryption granularity.</strong><p>An HSM-backed key often wraps a data-encryption key. It does not automatically provide field-level encryption or mean that plaintext and data keys never leave the HSM.</p></div>
            <h3>Documentation and setup</h3><DocumentationLinks surface={surface} expanded />
            <ResearchGaps surface={surface} />
          </>}
          {section === 'Evidence' && <>
            <h3><FileCheck2 size={18} /> Provenance and review</h3>
            <dl className="definition-list">
              <Definition term="Evidence status">{evidenceStatus(surface)}</Definition>
              <Definition term="Record owner">{surface.verification.owner}</Definition>
              <Definition term="Review method">{surface.research?.method ?? 'Not recorded'}</Definition>
              <Definition term="Last capability review">{surface.verification.reviewedOn ?? 'Not yet reviewed'}</Definition>
              <Definition term="Next review">{surface.verification.nextReview ?? 'Not scheduled'}</Definition>
              <Definition term="Roadmap">No verified roadmap captured. No retirement date or product commitment is implied.</Definition>
            </dl>
            <h3>Documentation and configuration guides</h3><DocumentationLinks surface={surface} expanded />
            <ResearchGaps surface={surface} />
            <h3>Claim-level evidence</h3><p className="muted">Each summary below is tied to its source and the record fields it supports. Source-reviewed does not mean independently verified.</p>
            <div className="claim-sources">{surface.evidence.map((item) => <article className="claim-source" key={item.url}>
              <a href={item.url} target="_blank" rel="noopener noreferrer">{item.label}<ExternalLink size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
              {item.claims?.length ? <ul>{item.claims.map((claim, index) => <li key={index}><span className="claim-fields">{claim.fields.join(' / ')}</span><p>{claim.statement}</p></li>)}</ul> : <p className="muted">Research starting point only; no claim mapping recorded.</p>}
            </article>)}</div>
          </>}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

const comparisonRows: { label: string; value: (surface: Surface) => string }[] = [
  { label: 'Protection layer', value: (s) => s.layer },
  { label: 'Granularity', value: (s) => s.granularity },
  { label: 'Applies to', value: (s) => s.scope },
  { label: 'Protocols', value: (s) => s.protocols.join(', ') || 'Not a transport surface' },
  { label: 'Algorithms / constructions', value: (s) => catalogueAlgorithms(s).join('\n') },
  { label: 'Preferred option', value: (s) => s.preferred },
  { label: 'Default configuration', value: (s) => s.defaultConfiguration },
  { label: 'Required use', value: (s) => s.required },
  { label: 'Customer control', value: (s) => `${s.control}\n${s.controls.join('\n')}` },
  { label: 'CBC status', value: (s) => `${s.cbc.status}\n${s.cbc.rationale}` },
  { label: 'PQC status', value: (s) => `${pqcHeadline(s)}\n${s.pqc.rationale}` },
  { label: 'Customer-managed keys', value: (s) => s.keys.cmk },
  { label: 'HSM integration', value: (s) => `${s.keys.hsm}\n${s.keys.stores.join('; ')}` },
  { label: 'Key relationship', value: (s) => s.keys.model },
  { label: 'Plaintext boundary', value: (s) => s.plaintextBoundary },
  { label: 'Considerations', value: (s) => s.considerations.join('\n') },
  { label: 'Evidence status', value: (s) => `${evidenceStatus(s)}\nLast capability review: ${s.verification.reviewedOn ?? 'Never'}\nOwner: ${s.verification.owner}` },
  { label: 'Research gaps', value: (s) => s.research?.gaps.join('\n') || 'No additional gaps recorded; not a configuration assessment.' },
]

export function Comparison({ surfaces, onClose, restoreFocus }: { surfaces: Surface[]; onClose: () => void; restoreFocus: () => void }) {
  const [differences, setDifferences] = useState(false)
  const rows = comparisonRows.filter((row) => !differences || new Set(surfaces.map(row.value)).size > 1)
  return <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
    <Dialog.Portal>
      <Dialog.Overlay className="dialog-overlay" />
      <Dialog.Content className="comparison-panel" onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus() }}>
        <header className="comparison-heading"><div><span className="eyebrow">SIDE BY SIDE</span><Dialog.Title>Compare encryption surfaces</Dialog.Title><Dialog.Description>Compare the boundary, not just the algorithm. Review evidence and open questions; this is not a security rating.</Dialog.Description></div><Dialog.Close className="icon-button" aria-label="Close comparison"><X size={21} /></Dialog.Close></header>
        <div className="comparison-tools"><label><input type="checkbox" checked={differences} onChange={(event) => setDifferences(event.target.checked)} /> Show differences only</label><span>{surfaces.length} of 4 surfaces</span></div>
        <div className="comparison-scroll" tabIndex={0} role="region" aria-label="Scrollable encryption comparison">
          <table className="comparison-table">
            <caption className="sr-only">Encryption capabilities comparison, including provenance and research gaps.</caption>
            <thead><tr><th scope="col">Capability</th>{surfaces.map((s) => <th scope="col" key={s.id}><LayerBadge layer={s.layer} /><strong>{s.product}</strong><span>{s.name}</span></th>)}</tr></thead>
            <tbody>{rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{surfaces.map((s) => <td key={s.id}>{row.value(s)}</td>)}</tr>)}<tr><th scope="row">Documentation and setup</th>{surfaces.map((s) => <td key={s.id}><DocumentationLinks surface={s} expanded /></td>)}</tr><tr><th scope="row">Research links</th>{surfaces.map((s) => <td key={s.id}>{s.evidence.map((e) => <a className="comparison-source" key={e.url} href={e.url} target="_blank" rel="noreferrer">{e.label}<ExternalLink size={12} /></a>)}</td>)}</tr></tbody>
          </table>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
