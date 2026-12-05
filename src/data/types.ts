export type Layer = 'In transit' | 'At rest' | 'Client-side'
export type Category = 'Networking' | 'Compute' | 'Storage' | 'Databases' | 'Microsoft 365' | 'Platform' | 'Business applications' | 'Analytics'
export type Control = 'Customer-configurable' | 'Policy selection' | 'Provider-managed' | 'Client-managed'
export type Support = 'Supported' | 'Not supported' | 'Provider-dependent' | 'Not applicable' | 'Not assessed'
export type CbcStatus = 'Not used' | 'Optional / policy-dependent' | 'Required by construction' | 'Not assessed'

export interface DocumentationLink {
  title: string
  url: string
  checkedOn: string | null
}

export interface PqcAlgorithm {
  name: string
  kind: 'PQC' | 'Hybrid PQC'
  purpose: 'TLS key exchange' | 'TLS certificate authentication'
}

export type PqcSource = DocumentationLink & { guide?: true }

export type PqcAssessment = {
  rationale: string
  nextStep: string
  reviewedOn: string
  sources: PqcSource[]
} & ({
  status: 'Supported'
  control: Control
  algorithms: [PqcAlgorithm, ...PqcAlgorithm[]]
} | {
  status: 'Not supported' | 'Not documented'
  control?: never
  algorithms?: never
})

export interface SurfaceDocumentation {
  reference: DocumentationLink
  configuration?: DocumentationLink
  configurationNote: string
}

export type ResearchField = 'scope' | 'protocols' | 'algorithms' | 'preferred' | 'required'
  | 'defaultConfiguration' | 'controls' | 'cbc' | 'keys' | 'plaintextBoundary' | 'considerations'

export interface EvidenceSource {
  label: string
  url: string
  claims?: { fields: ResearchField[]; statement: string }[]
}

export interface Surface {
  id: string
  product: string
  name: string
  category: Category
  summary: string
  layer: Layer
  granularity: 'Connection' | 'Account / service' | 'Volume / file system' | 'Database' | 'Object / blob' | 'Field / property' | 'Document'
  scope: string
  protocols: string[]
  algorithms: string[]
  preferred: string
  required: string
  defaultConfiguration: string
  control: Control
  controls: string[]
  cbc: {
    status: CbcStatus
    rationale: string
  }
  pqc: PqcAssessment
  keys: {
    cmk: Support
    hsm: Support
    stores: string[]
    model: string
  }
  plaintextBoundary: string
  considerations: string[]
  guidance: {
    posture: 'Modern option' | 'Context-dependent' | 'Needs assessment'
    rationale: string
    nextStep: string
  }
  documentation: SurfaceDocumentation
  evidence: EvidenceSource[]
  research?: {
    method: 'First-party documentation review'
    gaps: string[]
  }
  verification: {
    status: 'Illustrative' | 'Source-reviewed' | 'Verified'
    reviewedOn: string | null
    nextReview: string | null
    owner: string
  }
}

export type ResearchUpdate = Pick<Surface, 'summary' | 'scope' | 'protocols' | 'algorithms'
  | 'preferred' | 'required' | 'defaultConfiguration' | 'control' | 'controls'
  | 'cbc' | 'keys' | 'plaintextBoundary' | 'considerations' | 'guidance' | 'evidence'>
  & { research: NonNullable<Surface['research']> }
