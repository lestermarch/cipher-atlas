import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownToLine, ArrowRight, ArrowRightLeft, ArrowUpRight, BookOpen, Boxes, BriefcaseBusiness, ChartColumn, Check,
  ChevronRight, CircleHelp, Database, FileCheck2, Fingerprint, Globe2, HardDrive,
  Info, KeyRound, Layers3, LayoutGrid, List, LockKeyhole, Moon, Network,
  Search, Server, ShieldCheck, SlidersHorizontal, Sun, X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { surfaces } from './data/surfaces'
import type { Category, Surface } from './data/types'
import { capabilities, catalogueAlgorithms, categories, comparisonIds, controls, emptyFilters, evidenceStatus, exportCatalogue, filterSurfaces, layers, pqcHeadline, readFilters } from './lib/catalogue'
import { updateUrl, useUrlState } from './lib/url-state'
import { Comparison, EvidenceBadge, LayerBadge, SurfaceDetails } from './components/SurfaceDetails'
import { Evidence, Glossary, Methodology } from './components/ReferencePages'
import { DocumentationLinks } from './components/DocumentationLinks'

const categoryIcons = {
  Networking: Network, Compute: Server, Storage: HardDrive, Databases: Database,
  'Microsoft 365': Globe2, Platform: Boxes, 'Business applications': BriefcaseBusiness, Analytics: ChartColumn,
} satisfies Record<Category, LucideIcon>
const navItems = [
  { id: 'catalogue', label: 'Explore catalogue', icon: LayoutGrid },
  { id: 'methodology', label: 'How to read it', icon: CircleHelp },
  { id: 'glossary', label: 'Encryption glossary', icon: BookOpen },
  { id: 'evidence', label: 'Evidence & sources', icon: FileCheck2 },
]

function SurfaceIcon({ category }: { category: Category }) {
  const Icon = categoryIcons[category]
  return <span className="surface-icon"><Icon size={21} strokeWidth={1.6} /></span>
}

function SurfaceCard({ surface, selected, comparisonFull, onCompare, onOpen }: {
  surface: Surface; selected: boolean; comparisonFull: boolean; onCompare: () => void; onOpen: () => void
}) {
  const algorithms = catalogueAlgorithms(surface)
  return <article className={`surface-card ${selected ? 'is-selected' : ''}`}>
    <div className="card-topline"><SurfaceIcon category={surface.category} /><LayerBadge layer={surface.layer} /></div>
    <div className="card-title"><h3><button onClick={onOpen} aria-label={`${surface.product}: ${surface.name}`}>{surface.product}<ArrowUpRight size={16} /></button></h3><p>{surface.name}</p></div>
    <p className="card-summary">{surface.summary}</p>
    <div className="algorithm-tags">{algorithms.slice(0, 2).map((item) => <span key={item}>{item}</span>)}{algorithms.length > 2 && <span title={algorithms.slice(2).join(', ')}>+{algorithms.length - 2}</span>}</div>
    <dl className="card-properties">
      <div><dt><SlidersHorizontal size={13} />Control</dt><dd>{surface.control}</dd></div>
      <div><dt><KeyRound size={13} />CMK</dt><dd>{surface.keys.cmk}</dd></div>
      <div><dt><ShieldCheck size={13} aria-hidden="true" /><abbr title="Post-quantum cryptography">PQC</abbr></dt><dd>{pqcHeadline(surface)}</dd></div>
    </dl>
    <DocumentationLinks surface={surface} />
    <div className="card-footer"><EvidenceBadge surface={surface} /><button className={`compare-toggle ${selected ? 'selected' : ''}`} aria-pressed={selected} aria-label={`${selected ? 'Remove' : 'Compare'} ${surface.product} ${surface.name}`} disabled={!selected && comparisonFull} title={!selected && comparisonFull ? 'Remove a selected surface to add another (maximum 4).' : undefined} onClick={onCompare}>{selected ? <Check size={14} /> : <span className="check-square" />}{selected ? 'Selected' : 'Compare'}</button></div>
  </article>
}

export default function App() {
  const params = useUrlState()
  const page = navItems.some((item) => item.id === params.get('page')) ? params.get('page')! : 'catalogue'
  const filters = readFilters(params)
  const selectedIds = comparisonIds(params.get('compare'), surfaces)
  const selected = selectedIds.map((id) => surfaces.find((s) => s.id === id)!)
  const focused = surfaces.find((s) => s.id === params.get('surface'))
  const comparing = params.get('comparison') === 'open' && selected.length >= 2 && !focused
  const view = params.get('view') === 'table' ? 'table' : 'cards'
  const results = filterSurfaces(surfaces, filters)
  const queryTheme = params.get('clawpilotTheme')
  const theme = queryTheme === 'light' || queryTheme === 'dark' ? queryTheme
    : document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  const [notice, setNotice] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const dialogTrigger = useRef<HTMLElement | null>(null)
  const hasFilters = Boolean(filters.q || filters.category || filters.layer || filters.control || filters.capability)
  const productCount = new Set(surfaces.map((s) => s.product)).size
  const verifiedCount = surfaces.filter((s) => evidenceStatus(s) === 'Verified').length
  const sourceReviewedCount = surfaces.filter((s) => evidenceStatus(s) === 'Source-reviewed').length

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      const target = event.target
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !focused && !comparing
        && !(target instanceof HTMLElement && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable))) {
        if (page === 'catalogue') { event.preventDefault(); searchRef.current?.focus() }
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [focused, comparing, page])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4500)
    return () => window.clearTimeout(timer)
  }, [notice])

  function navigate(id: string) {
    updateUrl({ page: id === 'catalogue' ? null : id, surface: null, comparison: null })
    window.scrollTo({ top: 0 })
  }
  function toggleCompare(id: string) {
    if (selectedIds.includes(id)) updateUrl({ compare: selectedIds.filter((item) => item !== id).join(',') })
    else if (selectedIds.length < 4) updateUrl({ compare: [...selectedIds, id].join(',') })
    else setNotice('You can compare up to four surfaces. Remove one to add another.')
  }
  function openDialog(patch: Record<string, string | null>) {
    dialogTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    updateUrl(patch)
  }
  function restoreFocus() {
    const target = dialogTrigger.current?.isConnected ? dialogTrigger.current : document.getElementById('main')
    target?.focus()
  }
  function downloadData() {
    const blob = new Blob([JSON.stringify(exportCatalogue(results, filters), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'cipher-atlas-catalogue.json'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice(`Exported ${results.length} filtered records, including provenance and the prototype disclaimer.`)
  }
  function toggleTheme() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    updateUrl({ clawpilotTheme: next }, true)
  }
  const clearFilters = () => updateUrl({ ...emptyFilters, sort: null })

  return <div className="app-shell">
    <a className="skip-link" href="#main">Skip to content</a>
    <aside className="sidebar">
      <a className="brand" href="?page=catalogue" onClick={(event) => { event.preventDefault(); navigate('catalogue') }}><span className="brand-mark"><Fingerprint size={29} strokeWidth={1.5} /></span><span>Cipher Atlas<small>MICROSOFT EDITION</small></span></a>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="primary-nav" aria-label="Main navigation">{navItems.map((item) => <a key={item.id} href={`?page=${item.id}`} aria-current={page === item.id ? 'page' : undefined} onClick={(event) => { event.preventDefault(); navigate(item.id) }}><item.icon size={18} strokeWidth={1.6} />{item.label}{page === item.id && <span className="nav-dot" />}</a>)}</nav>
      <div className="sidebar-bottom">
        <div className="research-card"><span className="prototype-tag"><span className="status-dot" /> RESEARCH PREVIEW</span><h3>Transparency by design.</h3><p>First-party sources. Explicit gaps. Human review remains separate.</p><div className="research-meter"><span style={{ width: `${surfaces.length ? (sourceReviewedCount + verifiedCount) / surfaces.length * 100 : 0}%` }} /></div><span className="research-caption">{sourceReviewedCount} source-reviewed / {verifiedCount} verified</span><button onClick={() => navigate('evidence')}>View research status <ArrowUpRight size={15} /></button></div>
        <p className="independent-note">An independent reference prototype.<br />Not an official Microsoft publication.</p>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="breadcrumb"><span>Resources</span><ChevronRight size={14} /><strong>{navItems.find((item) => item.id === page)?.label}</strong></div><div className="topbar-actions"><span className="version-tag">PREVIEW <span>v0.1</span></span><button className="icon-button" aria-label="Toggle light or dark theme" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button></div></header>
      <main id="main" className="main-content" tabIndex={-1}>
        {page === 'catalogue' && <>
          <section className="hero">
            <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-line" /> KNOW YOUR ENCRYPTION</span><h1>Encryption,<br /><span>in context.</span></h1><p>Explore how Azure and Microsoft services protect your data.<br className="desktop-break" /> Understand the algorithms, the options, and the boundaries.</p></div>
            <div className="hero-diagram" aria-label="Understand data protection, encryption construction and key custody">
              <div className="diagram-caption">FOLLOW THE PROTECTION</div>
              <div className="diagram-flow"><div><span><Database size={23} strokeWidth={1.4} /></span><strong>Your data</strong></div><span className="flow-line"><ArrowRight size={15} /></span><div className="diagram-center"><span><ShieldCheck size={28} strokeWidth={1.3} /></span><strong>Encryption</strong></div><span className="flow-line"><ArrowRight size={15} /></span><div><span><KeyRound size={23} strokeWidth={1.4} /></span><strong>Key custody</strong></div></div>
              <div className="diagram-bottom"><span>What is protected?</span><span>Who has access?</span></div>
            </div>
          </section>
          <section className="stats-strip" aria-label="Catalogue coverage">
            <div><Layers3 size={18} /><strong>{surfaces.length}</strong><span>encryption surfaces</span></div>
            <div><Boxes size={18} /><strong>{productCount}</strong><span>Microsoft products</span></div>
            <div><LockKeyhole size={18} /><strong>{new Set(surfaces.map((s) => s.layer)).size}</strong><span>protection layers</span></div>
            <div><FileCheck2 size={18} /><strong>{sourceReviewedCount}</strong><span>source-reviewed</span><span className="small-tag">PHASE 2</span></div>
          </section>
          <div className="prototype-notice"><Info size={17} /><p><strong>Source-reviewed, not independently verified.</strong> Read claim citations, scope and open questions. No customer traffic or configuration has been measured.</p><button onClick={() => navigate('methodology')}>How to read it <ArrowRight size={15} /></button></div>
          <section className="catalogue-section" aria-labelledby="catalogue-heading">
            <div className="catalogue-title"><div><span className="eyebrow">EXPLORE THE LANDSCAPE</span><h2 id="catalogue-heading">Find your encryption surface</h2></div><button className="button secondary compact" onClick={downloadData}><ArrowDownToLine size={16} />Export JSON</button></div>
            <div className="category-tabs" role="group" aria-label="Product category"><button aria-pressed={!filters.category} onClick={() => updateUrl({ category: null })}>All surfaces<span>{surfaces.length}</span></button>{categories.map((category) => <button key={category} aria-pressed={filters.category === category} onClick={() => updateUrl({ category })}>{category}</button>)}</div>
            <div className="filters-panel">
              <div className="search-box"><Search size={20} /><input ref={searchRef} type="search" value={filters.q} onChange={(event) => updateUrl({ q: event.target.value }, true)} placeholder="Search services, algorithms, protocols or key stores..." aria-label="Search encryption surfaces" />{filters.q ? <button className="icon-button" aria-label="Clear search" onClick={() => updateUrl({ q: null }, true)}><X size={16} /></button> : <kbd>/</kbd>}</div>
              <div className="filter-row">
                <label><span>PROTECTION LAYER</span><select value={filters.layer} onChange={(event) => updateUrl({ layer: event.target.value })}><option value="">All protection layers</option>{layers.map((layer) => <option key={layer}>{layer}</option>)}</select></label>
                <label><span>CONFIGURATION OWNER</span><select value={filters.control} onChange={(event) => updateUrl({ control: event.target.value })}><option value="">All control owners</option>{controls.map((control) => <option key={control}>{control}</option>)}</select></label>
                <label><span>CAPABILITY</span><select value={filters.capability} onChange={(event) => updateUrl({ capability: event.target.value })}><option value="">All encryption options</option>{capabilities.map((capability) => <option key={capability.value} value={capability.value}>{capability.label}</option>)}</select></label>
                <button className="reset-button" disabled={!hasFilters} onClick={clearFilters}><X size={14} />Reset</button>
              </div>
            </div>
            <div className="quick-filters"><span>QUICK EXPLORE</span>{[{ value: 'tls13', label: 'TLS 1.3' }, { value: 'cmk', label: 'Customer-managed keys' }, { value: 'field', label: 'Field-level encryption' }, { value: 'cbc-required', label: 'CBC constructions' }].map((item) => <button aria-pressed={filters.capability === item.value} key={item.value} onClick={() => updateUrl({ capability: filters.capability === item.value ? null : item.value })}>{item.label}<ArrowUpRight size={12} /></button>)}</div>
            <div className="results-toolbar"><p role="status"><strong>{results.length}</strong> {results.length === 1 ? 'surface' : 'surfaces'}{hasFilters ? ` matching your filters · ${surfaces.length} total` : ' across the Microsoft ecosystem'}</p><div><label className="sort-label">Sort by<select aria-label="Sort surfaces" value={filters.sort} onChange={(event) => updateUrl({ sort: event.target.value })}><option value="product">Product name</option><option value="layer">Protection layer</option><option value="control">Control owner</option></select></label><div className="view-switch" role="group" aria-label="Results layout"><button aria-label="Card view" aria-pressed={view === 'cards'} onClick={() => updateUrl({ view: null })}><LayoutGrid size={16} /></button><button aria-label="Table view" aria-pressed={view === 'table'} onClick={() => updateUrl({ view: 'table' })}><List size={18} /></button></div></div></div>
            {results.length > 0 ? view === 'cards' ? <div className="surface-grid">{results.map((surface) => <SurfaceCard key={surface.id} surface={surface} selected={selectedIds.includes(surface.id)} comparisonFull={selected.length >= 4} onCompare={() => toggleCompare(surface.id)} onOpen={() => openDialog({ surface: surface.id })} />)}</div>
              : <div className="results-table-wrap" tabIndex={0} role="region" aria-label="Scrollable surface results"><table className="results-table"><caption className="sr-only">Matching encryption surfaces with evidence status.</caption><thead><tr><th scope="col">Surface</th><th scope="col">Layer</th><th scope="col">Algorithms</th><th scope="col">Control</th><th scope="col">PQC</th><th scope="col">Evidence</th><th scope="col">Compare</th></tr></thead><tbody>{results.map((s) => <tr key={s.id}><td><button className="table-surface" onClick={() => openDialog({ surface: s.id })}><strong>{s.product}</strong><span>{s.name}</span></button><DocumentationLinks surface={s} /></td><td><LayerBadge layer={s.layer} /></td><td className="table-algorithms">{catalogueAlgorithms(s).join(', ')}</td><td>{s.control}</td><td>{pqcHeadline(s)}</td><td><EvidenceBadge surface={s} /></td><td><input type="checkbox" aria-label={`Compare ${s.product} ${s.name}`} checked={selectedIds.includes(s.id)} disabled={selected.length >= 4 && !selectedIds.includes(s.id)} onChange={() => toggleCompare(s.id)} /></td></tr>)}</tbody></table></div>
              : <div className="empty-state"><Search size={30} /><h3>No surfaces match this combination</h3><p>Try a broader term or remove a filter. Unknown support is not treated as supported.</p><button className="button secondary" onClick={clearFilters}>Reset all filters</button></div>}
            <div className="catalogue-end"><ShieldCheck size={18} /><p><strong>Supported is not negotiated. Key custody is not granularity.</strong><br />Read the surface details before drawing a conclusion.</p><button onClick={() => navigate('methodology')}>Our methodology <ArrowRight size={15} /></button></div>
          </section>
        </>}
        {page === 'methodology' && <Methodology />}
        {page === 'glossary' && <Glossary />}
        {page === 'evidence' && <Evidence surfaces={surfaces} onOpen={(id) => openDialog({ surface: id })} />}
        <footer className="site-footer"><span>CIPHER ATLAS <span className="footer-divider">/</span> Microsoft encryption, made clearer.</span><span>Research preview <span className="footer-divider">/</span> No tenant access or browser analytics</span></footer>
      </main>
      {selected.length > 0 && <div className="compare-dock" aria-label="Selected comparison surfaces">
        <div className="dock-count"><ArrowRightLeft size={20} /><strong>{selected.length}<span>/ 4</span></strong></div>
        <div className="dock-selections">{selected.map((surface) => <span className="dock-chip" key={surface.id} title={`${surface.product} - ${surface.name}`}>
          <span>{surface.product}<small>{surface.name}</small></span>
          <button aria-label={`Remove ${surface.product} ${surface.name} from comparison`} onClick={() => toggleCompare(surface.id)}><X size={14} /></button>
        </span>)}</div>
        <div className="dock-actions">
          <button className="text-button" onClick={() => updateUrl({ compare: null, comparison: null })}>Clear</button>
          <button className="button primary" disabled={selected.length < 2} onClick={() => openDialog({ comparison: 'open', surface: null })}>{selected.length < 2 ? 'Select one more' : 'Compare surfaces'}<ArrowRight size={16} /></button>
        </div>
      </div>}
    </div>
    {focused && <SurfaceDetails key={focused.id} surface={focused} selected={selectedIds.includes(focused.id)} canCompare={selected.length < 4} onCompare={() => toggleCompare(focused.id)} onClose={() => updateUrl({ surface: null })} restoreFocus={restoreFocus} />}
    {comparing && <Comparison surfaces={selected} onClose={() => updateUrl({ comparison: null })} restoreFocus={restoreFocus} />}
    <div className={notice ? 'toast' : 'sr-only'} role="status">{notice}</div>
  </div>
}
