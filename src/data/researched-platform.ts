import type { ResearchUpdate } from './types'

export const platformResearch = {
  'microsoft-365-https': {
    summary: 'Microsoft 365 documents TLS 1.2 support and both GCM and CBC suites. TLS 1.3 availability remains workload-specific, not a guarantee for every HTTPS endpoint.',
    scope: 'Microsoft 365 browser/API HTTPS access, using the shared service encryption reference. This is not an endpoint inventory and excludes SMTP-specific exceptions.',
    protocols: ['HTTPS', 'TLS 1.2', 'TLS 1.3 (workload-dependent rollout)'],
    algorithms: ['TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384', 'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256', 'TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA384', 'TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA256', 'TLS_AES_256_GCM_SHA384 (TLS 1.3)', 'TLS_AES_128_GCM_SHA256 (TLS 1.3)'],
    preferred: 'Catalogue guidance: prefer supported clients negotiating AEAD; verify each workload before requiring TLS 1.3.',
    required: 'The shared reference states that Microsoft 365 connections use at least TLS 1.2, with a separately documented legacy SMTP AUTH exception outside this HTTPS surface.',
    defaultConfiguration: 'Microsoft manages service certificates and publishes its supported cipher list in strength order. A precise per-endpoint default or negotiated suite is not established here.',
    control: 'Provider-managed',
    controls: ['Maintain supported client TLS stacks and certificate validation', 'Inventory workload endpoints and any TLS inspection proxy', 'Do not treat Microsoft 365 Customer Key as an HTTPS cipher-policy control'],
    cbc: {
      status: 'Optional / policy-dependent',
      rationale: 'The shared Microsoft 365 TLS list includes two ECDHE-RSA AES-CBC suites alongside GCM. Listing support is not evidence that a given endpoint offers or negotiates every listed suite.',
    },
    keys: {
      cmk: 'Not applicable', hsm: 'Not applicable', stores: ['Microsoft-managed service certificates'],
      model: 'Microsoft supplies and maintains Office 365 certificates. Tenant at-rest or document key ownership does not transfer ownership of HTTPS session keys.',
    },
    plaintextBoundary: 'HTTPS protects the connection to its TLS termination point; it is not provider-blind document encryption. Content encryption is a separate mechanism.',
    considerations: ['Do not infer uniform TLS 1.3 from the Exchange Online rollout statement', 'Sovereign-cloud and workload differences require endpoint-specific evidence', 'The reference also discusses document AES-CBC; that is separate from its TLS cipher table'],
    guidance: { posture: 'Context-dependent', rationale: 'The shared list demonstrates that a product-wide CBC-free assertion is unsafe; it does not prove CBC is used on a customer connection.', nextStep: 'Select actual workload URLs and clients, then assess documented endpoint policy and negotiated traffic separately.' },
    evidence: [{
      label: 'Microsoft 365 technical encryption reference: TLS versions, suites and certificate ownership',
      url: 'https://learn.microsoft.com/en-us/purview/technical-reference-details-about-encryption',
      claims: [
        { fields: ['scope', 'protocols', 'required', 'considerations'], statement: 'TLS 1.2 is supported across Microsoft 365; TLS 1.3 rollout is workload-specific, and the legacy SMTP AUTH exception must not be generalized to HTTPS.' },
        { fields: ['algorithms', 'cbc', 'defaultConfiguration'], statement: 'The shared table lists two TLS 1.3 AES-GCM suites and four TLS 1.2 ECDHE-RSA suites: two GCM and two CBC, in documented strength order.' },
        { fields: ['keys', 'controls', 'plaintextBoundary'], statement: 'Microsoft maintains Office 365 service certificates; the article separates TLS connection protection from content encryption.' },
      ],
    }],
    research: { method: 'First-party documentation review', gaps: ['The exact suite set, preference and TLS 1.3 rollout state of every HTTPS endpoint are not established.', 'No tenant traffic, proxy termination or sovereign-cloud endpoint was measured.'] },
  },
  'purview-document-encryption': {
    summary: 'Rights Management sensitivity labels protect document content and authorized use. Microsoft documents AES-256-CBC as the modern Microsoft 365 Apps publishing default, distinct from TLS-CBC.',
    scope: 'Azure Rights Management-based document encryption in supported Microsoft 365 applications. Excludes S/MIME, Teams media encryption and a full Double Key Encryption assessment.',
    protocols: ['Azure Rights Management protected content format'],
    algorithms: ['AES-256-CBC (document publishing default in supported Microsoft 365 Apps)', 'AES-128-ECB (legacy compatibility format, not recommended here)'],
    preferred: 'Catalogue guidance: use supported clients and the current document protection format; do not downgrade to a legacy format solely to avoid the CBC name.',
    required: 'Rights Management must be activated and the label must apply encryption. The documented AES-256-CBC content format uses CBC; no interchangeable AES-GCM label setting is established by these sources.',
    defaultConfiguration: 'Labels need not encrypt at all. For rights-protected publishing, Microsoft documents the transition to AES-256-CBC in 2023; older clients and compatibility policies can differ. The tenant root key is Microsoft-managed by default.',
    control: 'Policy selection',
    controls: ['Configure label access control and administrator-defined or user-defined permissions', 'Configure expiry and offline access with compatible applications', 'Choose tenant root-key management separately from label encryption settings'],
    cbc: { status: 'Optional / policy-dependent', rationale: 'CBC is the documented current publishing default and intrinsic to that format, but this broad surface also includes legacy clients and content. This is document protection, not the TLS CBC record construction.' },
    keys: {
      cmk: 'Supported', hsm: 'Provider-dependent',
      stores: ['Microsoft-managed Azure Rights Management tenant key', 'Azure Key Vault tenant root key through BYOK'],
      model: 'Document and other keys cryptographically chain to the tenant root key. BYOK changes root-key custody, not document granularity. HSM requirements need the supported BYOK topology; Managed HSM support is not inferred.',
    },
    plaintextBoundary: 'Authorized clients and authorized super-user services can read protected content. Standard Rights Management labels and BYOK alone do not exclude Microsoft services from all plaintext processing.',
    considerations: ['Editing a label does not uniformly re-encrypt every previously labeled item; behavior differs by application and service', 'Do not conflate sensitivity-label encryption, at-rest Customer Key and Double Key Encryption', 'Legacy client and hybrid Exchange compatibility must be assessed before changing publishing policy'],
    guidance: { posture: 'Context-dependent', rationale: 'A primitive-wide CBC prohibition can conflict with documented content-encryption defaults. Assess the complete content format and trust model rather than importing TLS-CBC conclusions.', nextStep: 'Inventory publishing clients and existing protected content, and review the exact BYOK or DKE boundary required by the customer.' },
    evidence: [
      {
        label: 'Microsoft 365 technical reference: AES256-CBC support and compatibility',
        url: 'https://learn.microsoft.com/en-us/purview/technical-reference-details-about-encryption',
        claims: [
          { fields: ['algorithms', 'cbc', 'defaultConfiguration', 'required', 'considerations'], statement: 'Microsoft documents the 2023 transition to AES-256-CBC publishing, legacy AES-128-ECB compatibility options, and client/Exchange/MIP SDK prerequisites.' },
        ],
      },
      {
        label: 'Sensitivity-label encryption: configuration, authorization and existing content',
        url: 'https://learn.microsoft.com/en-us/purview/encryption-sensitivity-labels',
        claims: [
          { fields: ['scope', 'protocols', 'controls', 'required'], statement: 'Rights Management labels can apply encryption and permissions; activation is a prerequisite, and S/MIME and Teams media use different mechanisms.' },
          { fields: ['plaintextBoundary', 'considerations'], statement: 'Authorized super users and services can inspect protected data; changed labels affect already-labeled content differently across clients and services.' },
        ],
      },
      {
        label: 'Azure Rights Management tenant root-key options',
        url: 'https://learn.microsoft.com/en-us/azure/information-protection/plan-design/plan-implement-tenant-key',
        claims: [
          { fields: ['keys', 'defaultConfiguration'], statement: 'Microsoft-managed root keys are the default; customer-managed BYOK keys use Azure Key Vault. DKE adds a separately controlled key and is a distinct design.' },
        ],
      },
    ],
    research: { method: 'First-party documentation review', gaps: ['The exact client estate, existing content formats and BYOK HSM topology are not established.', 'The technical reference gives inconsistent precise Microsoft 365 Apps build thresholds for the CBC transition; no exact minimum build is asserted.', 'Authentication/integrity details of the full content format and DKE deployment compatibility require additional review.'] },
  },
  'managed-hsm-key-wrapping': {
    summary: 'Managed HSM supports RSA and symmetric key-wrapping operations. HSM custody protects the wrapping key; it does not select a consuming application data cipher or provide field encryption by itself.',
    scope: 'Managed HSM keys used by a client or integrating service for wrap/unwrap. Signing, general-purpose data encryption and attested secure-key-release designs are separate assessments.',
    protocols: ['Managed HSM key-operation API (transport assessed separately)'],
    algorithms: ['RSA-OAEP-256', 'AES-KW (RFC 3394)', 'RSA-OAEP / RSA1_5 (legacy, not recommended)', 'AES-GCM / AES-CBC (also exposed for symmetric operations)'],
    preferred: 'Microsoft recommends RSA-OAEP-256 or stronger instead of legacy RSA padding. Catalogue guidance: choose an approved, consumer-supported wrapping construction; AES-KW is a documented symmetric option.',
    required: 'Key type, size, requested operation and the consumer integration must match. Access to the key operation is controlled separately from management-plane access.',
    defaultConfiguration: 'Creating an HSM or key does not configure encryption in consuming applications. Key type and permitted operations are explicit choices; there is no universal consumer wrapping default.',
    control: 'Customer-configurable',
    controls: ['Select compatible RSA-HSM or oct-HSM keys and permitted key_ops', 'Grant local data-plane RBAC at the appropriate HSM or key scope', 'Plan rotation and recovery together with each consumer integration'],
    cbc: { status: 'Optional / policy-dependent', rationale: 'The Managed HSM reference exposes AES-CBC among symmetric operations, but RSA-OAEP-256 and AES-KW wrapping do not require CBC. No consuming service data-mode conclusion follows from HSM support.' },
    keys: {
      cmk: 'Supported', hsm: 'Supported', stores: ['Azure Key Vault Managed HSM'],
      model: 'An HSM key can protect a separate content/data key. Get does not return private or symmetric key material; protected backup and attested Release are distinct operations, so a blanket never-exportable claim would be too broad.',
    },
    plaintextBoundary: 'The consumer handles application plaintext and generally the unwrapped content key. RSA wrapping can use public key material locally; HSM key operations are not a bulk application-data pipeline.',
    considerations: ['Managed HSM has its own algorithm reference and data-plane RBAC, separate from Key Vault vaults', 'Secure Release to attested confidential code is outside this wrap/unwrap-only scope', 'A supported HSM algorithm does not prove a particular database or storage provider can integrate with it'],
    guidance: { posture: 'Context-dependent', rationale: 'Key custody, wrapping algorithm, content cipher and plaintext exposure are independent requirements.', nextStep: 'Select the consumer first, then trace its KEK, DEK, wrap/unwrap permissions and plaintext boundary.' },
    evidence: [
      {
        label: 'Managed HSM key types, algorithms and operations',
        url: 'https://learn.microsoft.com/en-us/azure/key-vault/managed-hsm/about-keys-details',
        claims: [
          { fields: ['scope', 'algorithms', 'cbc', 'preferred'], statement: 'Managed HSM supports HSM-protected RSA, EC and AES keys; its reference lists RSA-OAEP-256, legacy RSA options, AES-KW, AES-GCM and AES-CBC, and recommends avoiding legacy RSA encryption padding.' },
          { fields: ['keys', 'plaintextBoundary', 'considerations'], statement: 'Wrapping protects a separate content key; Get excludes private/symmetric material, while protected backup and attested Release are separate supported operations. RSA public-key wrapping may be local.' },
          { fields: ['controls', 'required'], statement: 'Key operations can be limited with key_ops and local data-plane RBAC; the requested algorithm must match the key.' },
        ],
      },
      {
        label: 'Create and manage keys in Managed HSM',
        url: 'https://learn.microsoft.com/en-us/azure/key-vault/managed-hsm/key-management',
        claims: [{ fields: ['controls', 'defaultConfiguration'], statement: 'Creating a key involves selecting its type, size and permitted operations; application encryption integration is not automatically established.' }],
      },
    ],
    research: { method: 'First-party documentation review', gaps: ['No specific consumer/provider integration, performance target or DEK memory-handling behavior was assessed.', 'The API transport cipher policy and the attested key-release trust model are outside this surface.'] },
  },
  'managed-disks-server-encryption': {
    summary: 'Managed disk SSE uses AES-256 and platform-managed keys by default. Customer-managed RSA keys in Key Vault or Managed HSM protect disk data keys through envelope encryption.',
    scope: 'Azure managed OS/data disks and associated persisted snapshots/images using server-side encryption. Temporary disks, guest encryption and encryption-at-host behavior are separate.',
    protocols: [],
    algorithms: ['AES-256 (disk data encryption)', 'RSA 2048 / 3072 / 4096 (customer-managed wrapping keys)'],
    preferred: 'Catalogue guidance: select PMK or CMK for the custody requirement, preserve key access and recovery, and assess host/guest encryption separately.',
    required: 'Managed disks are encrypted at rest. CMK requires a compatible RSA key, disk encryption set and authorized identity; the key store must meet documented region and tenant rules.',
    defaultConfiguration: 'Managed disks, snapshots and images use platform-managed encryption keys by default. CMK is an explicit disk encryption set association.',
    control: 'Customer-configurable',
    controls: ['Associate disks with a disk encryption set and grant its identity key permissions', 'Choose Key Vault or Managed HSM using a supported RSA key', 'Configure key-version rotation and preserve old versions until rewrapping completes'],
    cbc: { status: 'Not assessed', rationale: 'The cited disk guide specifies AES-256 but does not establish its data cipher mode or exact RSA wrapping padding. It is not evidence for either CBC use or CBC absence.' },
    keys: {
      cmk: 'Supported', hsm: 'Supported',
      stores: ['Azure Key Vault software RSA keys', 'Azure Key Vault Premium HSM-backed RSA keys', 'Azure Key Vault Managed HSM'],
      model: 'The Storage service generates an AES-256 DEK; the customer RSA key protects it. Rotation rewraps DEKs rather than re-encrypting disk contents.',
    },
    plaintextBoundary: 'This is transparent disk-layer encryption: authorized VM I/O is decrypted. It does not conceal guest plaintext or memory merely because the wrapping key is HSM-backed.',
    considerations: ['Key disablement, deletion or expiry can fail I/O and shut down dependent VMs; key lifecycle is an availability dependency', 'Disks and key stores must be in the same region; cross-subscription and cross-tenant scenarios have separate restrictions', 'Encryption at host, temporary disks and Azure Disk Encryption have different scopes and compatibility rules'],
    guidance: { posture: 'Context-dependent', rationale: 'The documented envelope-encryption model supports HSM-backed custody but does not prove a CBC-free implementation or provider-blind field encryption.', nextStep: 'Map each disk and snapshot to its key dependencies, and seek service-specific mode evidence if a primitive-wide prohibition is mandatory.' },
    evidence: [
      {
        label: 'Azure Disk Storage SSE: defaults, envelope encryption and CMK restrictions',
        url: 'https://learn.microsoft.com/en-us/azure/virtual-machines/disk-encryption',
        claims: [
          { fields: ['scope', 'algorithms', 'required', 'defaultConfiguration'], statement: 'Managed disks use AES-256 encryption at rest with PMK by default; CMK supports software/HSM RSA keys of 2048, 3072 and 4096 bits.' },
          { fields: ['keys', 'controls', 'plaintextBoundary'], statement: 'CMKs in Key Vault or Managed HSM protect service-generated DEKs, and rotation rewraps those DEKs without re-encrypting disk data; SSE is transparent to VM I/O.' },
          { fields: ['considerations'], statement: 'Key revocation can disrupt I/O and VM availability; region, identity, snapshots, encryption-at-host and guest-encryption constraints are documented separately.' },
        ],
      },
      {
        label: 'Configure disk CMK and disk encryption sets in the portal',
        url: 'https://learn.microsoft.com/en-us/azure/virtual-machines/disks-enable-customer-managed-keys-portal',
        claims: [{ fields: ['controls', 'required'], statement: 'The portal workflow configures Key Vault, soft-delete/purge protection, a disk encryption set and permissions before disk association.' }],
      },
    ],
    research: { method: 'First-party documentation review', gaps: ['The disk data AES mode and RSA wrapping padding are not specified in the cited guide.', 'No deployed disk encryption set, tenant/region combination or key-revocation recovery was tested.'] },
  },
} satisfies Record<string, ResearchUpdate>
