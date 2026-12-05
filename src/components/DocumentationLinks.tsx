import { BookOpen, ExternalLink, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import type { DocumentationLink, Surface } from '../data/types'

function DocumentationAnchor({ link, label, surface, children }: {
  link: DocumentationLink; label: string; surface: Surface; children: React.ReactNode
}) {
  return <a
    href={link.url}
    target="_blank"
    rel="noopener noreferrer"
    title={`${link.title} (opens in a new tab)`}
    aria-label={`${label} for ${surface.product}: ${surface.name} (opens in a new tab)`}
  >{children}<ExternalLink size={12} aria-hidden="true" /></a>
}

export function DocumentationLinks({ surface, expanded = false, showPqcGuides = false }: { surface: Surface; expanded?: boolean; showPqcGuides?: boolean }) {
  const { reference, configuration, configurationNote } = surface.documentation
  if (!expanded) return <div className="documentation-links">
    <DocumentationAnchor surface={surface} link={reference} label="Documentation"><BookOpen size={13} aria-hidden="true" />Documentation</DocumentationAnchor>
    {configuration && <DocumentationAnchor surface={surface} link={configuration} label="Configuration guide"><SlidersHorizontal size={13} aria-hidden="true" />Configure</DocumentationAnchor>}
  </div>

  const links = [
    { label: 'Documentation', link: reference, Icon: BookOpen },
    ...(configuration ? [{ label: 'Configuration guide', link: configuration, Icon: SlidersHorizontal }] : []),
    ...(showPqcGuides ? surface.pqc.sources.filter((link) => link.guide && link.url !== reference.url && link.url !== configuration?.url)
      .map((link) => ({ label: 'PQC guidance', link, Icon: ShieldCheck })) : []),
  ]
  return <div className="documentation-panel">
    {links.map(({ label, link, Icon }) => <div className="documentation-entry" key={`${label}:${link.url}`}>
      <span className="documentation-kind"><Icon size={15} aria-hidden="true" />{label}</span>
      <DocumentationAnchor surface={surface} link={link} label={label === 'PQC guidance' ? link.title : label}>{link.title}</DocumentationAnchor>
      <span className="documentation-date">{link.checkedOn ? `Link and topic reviewed ${link.checkedOn}` : 'Link not yet reviewed'}</span>
    </div>)}
    <p className="documentation-scope">{configurationNote}</p>
    <p className="documentation-disclaimer">Documentation review confirms the destination and topic, not every capability in this record. Opens Microsoft Learn in a new tab.</p>
  </div>
}
