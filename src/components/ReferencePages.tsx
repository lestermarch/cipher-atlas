import { useState } from 'react'
import { ArrowRight, BookOpen, Check, CircleDashed, FileCheck2, Info, Search, ShieldCheck } from 'lucide-react'
import type { Surface } from '../data/types'
import { evidenceStatus } from '../lib/catalogue'
import { EvidenceBadge, LayerBadge } from './SurfaceDetails'

export function Methodology() {
  return <section className="reference-page">
    <div className="page-intro"><span className="eyebrow">HOW TO READ THE CATALOGUE</span><h1>A construction.<br />Not just an algorithm.</h1><p>Good encryption decisions start with what is protected, who holds the keys, and where plaintext exists.</p></div>
    <div className="principle-grid">
      {[
        ['01', 'Start at the boundary', 'A service can have different cryptography for ingress, origin traffic, storage, backups and client-side fields. Each is a separate surface.'],
        ['02', 'Separate capability from use', 'Supported, preferred, default and required are different claims. Only traffic observations can establish what a particular connection negotiated.'],
        ['03', 'Make uncertainty visible', 'An unknown is not a negative. Illustrative data, missing evidence and a stale review must never look like verified product capability.'],
      ].map(([number, title, text]) => <article className="principle" key={number}><span>{number}</span><h2>{title}</h2><p>{text}</p></article>)}
    </div>
    <div className="section-title"><div><span className="eyebrow">READ THE SIGNALS</span><h2>Context instead of a traffic light</h2></div><ShieldCheck size={26} /></div>
    <div className="method-table-wrap"><table className="method-table"><thead><tr><th scope="col">Dimension</th><th scope="col">What we show</th><th scope="col">What it does not mean</th></tr></thead><tbody>
      <tr><th scope="row">Construction</th><td>Protocol, exact algorithm and authentication design.</td><td>An algorithm name alone establishes security.</td></tr>
      <tr><th scope="row">Use</th><td>Preferred, default, required and CBC status.</td><td>Offering a cipher proves it is negotiated.</td></tr>
      <tr><th scope="row">Post-quantum cryptography (PQC)</th><td>Documented support and controls for this surface, documented limitations, or gaps in public documentation.</td><td>Every connection or key hierarchy meets a PQC mandate.</td></tr>
      <tr><th scope="row">Control</th><td>Customer configuration, policy choice, provider or client control.</td><td>Every internal service connection is configurable.</td></tr>
      <tr><th scope="row">Key management</th><td>CMK, HSM type and KEK-to-DEK relationship.</td><td>An HSM-backed CMK provides field-level encryption.</td></tr>
      <tr><th scope="row">Guidance</th><td>Modern option, context-dependent or needs assessment, with rationale.</td><td>A universal risk score, a compliance decision or a guarantee.</td></tr>
      <tr><th scope="row">Evidence</th><td>Claim-specific sources, review method, open questions and review due date.</td><td>AI-assisted source review is human verification, or a documentation link proves every claim.</td></tr>
    </tbody></table></div>
    <div className="two-column-section">
      <article className="reference-card"><Info size={23} /><h2>Why CBC needs context</h2><p>TLS CBC constructions have a different history and threat model from authenticated encrypt-then-MAC formats. TLS 1.2 also permits AEAD; a minimum TLS version alone does not specify a cipher allow-list.</p><p>A blanket ban on the primitive can exclude field-encryption features without establishing that their construction has the same risks as legacy TLS.</p></article>
      <article className="reference-card"><FileCheck2 size={23} /><h2>What source-reviewed means</h2><p>First-party documentation has been reviewed with AI assistance. Evidence summaries map to specific record fields, and unresolved details remain explicit. This is not independent human verification or a complete service inventory.</p><p>Documentation-link dates are separate from capability-review dates. No tenant access, resource inspection or traffic measurement is performed. Recommendations are catalogue guidance, not provider defaults or commitments.</p></article>
      <article className="reference-card pqc-methodology"><ShieldCheck size={23} /><h2>Check the scope of a PQC mandate</h2><p>Supported means Microsoft documents at least one PQC capability for the named surface. Not supported means the documented protocol or key options rule it out for that scope. Not documented means the evidence does not establish support. Do not rely on undocumented support where PQC is mandatory.</p><p>Check key exchange, certificate signatures and key wrapping separately. Hybrid key exchange can protect a connection from future decryption without changing its certificate signatures. AES-256 is a symmetric algorithm. It does not prove that public-key steps resist quantum attacks. Check whether your policy permits classical fallback, hybrid groups or specific symmetric alternatives.</p><p><a href="https://learn.microsoft.com/en-us/security/saf/foundations/post-quantum-cryptography-readiness" target="_blank" rel="noopener noreferrer">Plan for post-quantum readiness on Microsoft Learn<span className="sr-only"> (opens in a new tab)</span></a></p></article>
    </div>
    <div className="section-title"><div><span className="eyebrow">REVIEW LIFECYCLE</span><h2>From documented support to assurance</h2></div></div>
    <ol className="research-steps">
      <li><span>01</span><div><h3>Define the exact scope</h3><p>Service feature, SKU, cloud, region, endpoint direction and client or driver version.</p></div></li>
      <li><span>02</span><div><h3>Research first-party sources</h3><p>Verify each claim, record applicable configuration and capture limitations. Keep gaps explicit.</p></div></li>
      <li><span>03</span><div><h3>Obtain independent human review</h3><p>Source-reviewed is an intermediate status, not Verified. Assign a qualified reviewer and assess the exact customer configuration separately.</p></div></li>
      <li><span>04</span><div><h3>Maintain the evidence</h3><p>A 90-day review target is a catalogue maintenance policy, not a product retirement date. Overdue records are flagged and changes retained in version control.</p></div></li>
    </ol>
  </section>
}

const glossary = [
  { term: 'AEAD', expansion: 'Authenticated encryption with associated data', definition: 'Encryption that protects confidentiality and detects modification, while optionally authenticating unencrypted context. AES-GCM and ChaCha20-Poly1305 are examples.' },
  { term: 'AES-256', expansion: 'Advanced Encryption Standard with a 256-bit key', definition: 'A symmetric cipher that can encrypt data after a post-quantum key exchange. Using AES-256 does not make RSA key wrapping or classical signatures post-quantum.' },
  { term: 'AES-CBC', expansion: 'Cipher block chaining', definition: 'A block-cipher mode, not a complete security protocol. Authentication, IV generation, padding and implementation determine how safely it can be used. Authenticated storage formats are not equivalent to legacy TLS CBC.' },
  { term: 'AES-GCM', expansion: 'Galois/Counter Mode', definition: 'An AEAD mode widely used in modern TLS and storage designs. Correct nonce management is essential. The mode alone does not establish key-management or implementation quality.' },
  { term: 'Classical fallback', expansion: 'Connecting without a post-quantum key exchange', definition: 'If the client and server do not negotiate a shared PQC option, they may use a classical key exchange instead. A service can support hybrid PQC and still allow classical fallback.' },
  { term: 'CMK', expansion: 'Customer-managed key', definition: 'A key whose lifecycle and access policy the customer controls. In service-side encryption, it usually protects lower-level encryption keys; the service can still process plaintext.' },
  { term: 'CNSA 2.0', expansion: 'Commercial National Security Algorithm Suite 2.0', definition: 'An NSA suite of cryptographic algorithms for U.S. National Security Systems. It has specific rules for algorithms, parameter sizes and uses. General PQC support does not establish that an implementation meets those rules.' },
  { term: 'Crypto agility', expansion: 'The ability to change cryptography safely', definition: 'The ability to replace algorithms and update keys, certificates or protocols without unnecessary disruption. A cryptographic inventory helps teams identify what must change.' },
  { term: 'DEK / CEK', expansion: 'Data / column / content encryption key', definition: 'The key that encrypts data. The precise meaning of CEK depends on the product. Rotating this key generally requires re-encrypting data, rather than only rewrapping a key.' },
  { term: 'Deterministic encryption', expansion: 'Repeatable ciphertext', definition: 'The same plaintext produces the same ciphertext under the same key and settings. This can support equality queries but exposes repetition and frequency patterns.' },
  { term: 'Envelope encryption', expansion: 'A hierarchy of keys', definition: 'A data-encryption key encrypts content. A key-encryption key wraps that data key. An HSM may protect the wrapping key while the unwrapped data key is used in application or service memory.' },
  { term: 'Field-level encryption', expansion: 'Column or property protection', definition: 'Encryption of selected fields rather than a whole disk, database or blob. Client-side variants can exclude the database service from plaintext access, at the cost of query and processing limitations.' },
  { term: 'HNDL', expansion: 'Harvest now, decrypt later', definition: 'An attacker captures encrypted data today and keeps it in case future quantum computers can break the public-key cryptography that protected it. The risk matters most for data that must stay confidential for years.' },
  { term: 'HSM', expansion: 'Hardware security module', definition: 'A hardware-backed boundary for key protection and cryptographic operations. Key Vault Premium, Managed HSM and other HSM products are distinct integrations; support for one does not prove support for another.' },
  { term: 'Hybrid PQC', expansion: 'Classical and post-quantum algorithms used together', definition: 'A construction that combines both kinds of algorithm for the same operation. X25519MLKEM768 combines X25519 and ML-KEM-768 for TLS 1.3 key exchange. It does not change the algorithms used for TLS certificate authentication.' },
  { term: 'KEK', expansion: 'Key-encryption key', definition: 'A key that wraps other keys. Keeping a KEK inside an HSM does not imply that all protected data is encrypted inside the HSM or that lower-level keys never enter memory.' },
  { term: 'ML-DSA', expansion: 'Module-Lattice-Based Digital Signature Algorithm', definition: 'A post-quantum signature algorithm that NIST specifies in FIPS 204. It can sign data or certificates. It does not establish encryption keys.' },
  { term: 'ML-KEM', expansion: 'Module-Lattice-Based Key-Encapsulation Mechanism', definition: 'A post-quantum mechanism that NIST specifies in FIPS 203. It helps two parties establish a shared secret. In TLS, the peers derive keys from that secret to encrypt traffic.' },
  { term: 'Negotiated cipher suite', expansion: 'What a connection actually uses', definition: 'The suite selected by a client and server during a TLS handshake. Server support and preference lists are capabilities, not measurements of this selection.' },
  { term: 'Plaintext boundary', expansion: 'Who can see the data', definition: 'The components or principals that can access unencrypted data. Transparent service encryption, client-side encryption and secure enclaves have different trust boundaries.' },
  { term: 'PQC', expansion: 'Post-quantum cryptography', definition: 'Cryptographic algorithms designed to resist attacks from both classical and quantum computers. Different algorithms handle key establishment and signatures. Support for one operation does not establish support for another.' },
  { term: 'Pure PQC', expansion: 'A post-quantum algorithm used without a classical counterpart', definition: 'For example, a TLS 1.3 connection can use ML-KEM alone for key exchange rather than combining it with X25519. Pure key exchange does not imply post-quantum certificate signatures.' },
  { term: 'SLH-DSA', expansion: 'Stateless Hash-Based Digital Signature Algorithm', definition: 'A post-quantum signature algorithm that NIST specifies in FIPS 205. It uses hash functions rather than the lattice-based approach of ML-DSA.' },
  { term: 'TDE', expansion: 'Transparent data encryption', definition: 'Database-engine encryption of data files, logs and backups at rest. It does not hide query results or plaintext in the engine from authorised users or the database service.' },
  { term: 'TLS 1.2 / TLS 1.3', expansion: 'Transport Layer Security', definition: 'TLS 1.2 supports both legacy CBC and modern AEAD suites. TLS 1.3 uses AEAD only. TLS version, cipher policy and the peer implementation must be considered together.' },
  { term: 'TLS supported group', expansion: 'A named option for TLS key exchange', definition: 'In TLS 1.3, the client and server agree on a supported group, which can be classical, hybrid or purely post-quantum. The TLS 1.3 cipher suite does not tell you which group they chose.' },
]

export function Glossary() {
  const [query, setQuery] = useState('')
  const terms = glossary.filter((item) => `${item.term} ${item.expansion} ${item.definition}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="reference-page">
    <div className="page-intro"><span className="eyebrow">A SHARED VOCABULARY</span><h1>The words behind<br />the standards.</h1><p>Short definitions for the distinctions that matter in encryption and key management.</p></div>
    <div className="search-box glossary-search"><Search size={19} /><input aria-label="Search glossary" placeholder="Find a term, concept or acronym..." value={query} onChange={(event) => setQuery(event.target.value)} /><BookOpen size={18} /></div>
    <p className="muted" role="status">{terms.length} terms</p>
    <dl className="glossary-grid">{terms.map((item) => <div className="glossary-card" key={item.term}><dt>{item.term}<span>{item.expansion}</span></dt><dd>{item.definition}</dd></div>)}</dl>
    {!terms.length && <div className="empty-state"><Search size={28} /><h2>No matching terms</h2><p>Try a shorter phrase, such as PQC, TLS or CBC.</p><button className="button secondary" onClick={() => setQuery('')}>Clear search</button></div>}
  </section>
}

export function Evidence({ surfaces, onOpen }: { surfaces: Surface[]; onOpen: (id: string) => void }) {
  const verified = surfaces.filter((s) => evidenceStatus(s) === 'Verified').length
  const overdue = surfaces.filter((s) => evidenceStatus(s) === 'Review overdue').length
  const reviewed = surfaces.filter((s) => evidenceStatus(s) === 'Source-reviewed').length
  return <section className="reference-page">
    <div className="page-intro"><span className="eyebrow">PROVENANCE FIRST</span><h1>Trust is a process.<br />Not a badge.</h1><p>See what has been reviewed, what is still a draft, and where research starts.</p></div>
    <div className="evidence-summary">
      <div><BookOpen size={22} /><strong>{reviewed}</strong><span>Source-reviewed records</span></div>
      <div><FileCheck2 size={22} /><strong>{verified}</strong><span>Human-verified records</span></div>
      <div><CircleDashed size={22} /><strong>{surfaces.reduce((total, s) => total + (s.research?.gaps.length ?? 0), 0)}</strong><span>Open questions / limits</span></div>
      <div><Check size={22} /><strong>{overdue}</strong><span>Overdue reviews</span></div>
    </div>
    <div className="note"><Info size={19} /><div><strong>AI-assisted source review is not independent verification</strong><p>Open a surface's Evidence section for claim mappings, sources and unresolved points. Reviewed documentation is not proof of a deployed policy or negotiated cipher. Human sign-off and customer-specific assessment remain separate steps.</p></div></div>
    <div className="section-title"><div><span className="eyebrow">RESEARCH QUEUE</span><h2>Surface-level evidence</h2></div><span className="muted">{surfaces.length} records</span></div>
    <div className="evidence-list">{surfaces.map((surface) => <button key={surface.id} onClick={() => onOpen(surface.id)} className="evidence-row"><div><strong>{surface.product}</strong><span>{surface.name}</span></div><LayerBadge layer={surface.layer} /><EvidenceBadge surface={surface} /><span className="review-date">{surface.verification.reviewedOn ?? 'Not yet reviewed'}</span><ArrowRight size={17} /></button>)}</div>
  </section>
}
