import type { ResearchUpdate } from './types'

export const storageResearch = {
  'blob-https': {
    summary: 'Azure Storage account access over HTTPS is governed by secure transfer and minimum TLS settings. Microsoft documents TLS 1.2 as the recommended minimum, and the setting rejects older TLS versions rather than acting as a custom cipher allow-list.',
    scope: 'Client HTTPS requests to Blob Storage data endpoints and the storage-account TLS controls that govern them. Other service protocols and at-rest encryption are separate.',
    protocols: ['HTTPS', 'TLS 1.2', 'TLS 1.3'],
    algorithms: ['TLS negotiation with the client', 'Cipher suites are not account-configurable'],
    preferred: 'Enable secure transfer and set the minimum TLS version to TLS 1.2 for storage accounts that can support it.',
    required: 'When a minimum TLS version is configured, older TLS clients are rejected. Microsoft states TLS 1.2 is the recommended minimum.',
    defaultConfiguration: 'New portal-created storage accounts require secure transfer by default, and minimum TLS is a separate setting from secure transfer.',
    control: 'Customer-configurable',
    controls: ['Set the minimum TLS version on the storage account', 'Keep secure transfer required enabled', 'Use storage logging to assess client TLS usage before tightening policy'],
    cbc: {
      status: 'Not assessed',
      rationale: 'The page defines minimum TLS behavior but does not enumerate allowed TLS cipher suites or establish whether CBC suites are negotiated on any given connection.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not applicable',
      stores: ['N/A'],
      model: 'TLS is negotiated between the client and the storage endpoint; no encryption key store is involved in the control itself.',
    },
    plaintextBoundary: 'Plaintext exists on the client and after TLS termination. The setting only governs the transport link.',
    considerations: [
      'Minimum TLS is not a custom cipher-suite policy',
      'Enforcing TLS 1.2 can block older clients',
      'TLS 1.3 support does not imply TLS 1.3 can be forced as the minimum',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'The setting is a useful baseline, but compatibility with legacy clients still needs assessment.',
      nextStep: 'Check client TLS support and then enforce the minimum TLS version that the client estate can sustain.',
    },
    evidence: [{
      label: 'Minimum TLS version for Azure Storage',
      url: 'https://learn.microsoft.com/en-us/azure/storage/common/transport-layer-security-configure-minimum-version',
      claims: [
        { fields: ['scope', 'required', 'defaultConfiguration'], statement: 'Azure Storage supports TLS 1.2 and TLS 1.3, but TLS 1.3 is not currently enforceable as the minimum; TLS 1.2 is the recommended minimum version.' },
        { fields: ['controls', 'considerations', 'protocols'], statement: 'The article describes a storage-account control for minimum TLS, and notes that older requests fail when they use a version below the configured minimum.' },
        { fields: ['plaintextBoundary'], statement: 'The control applies to the transport layer between client and storage endpoint, not to content encryption at rest.' },
      ],
    }],
    research: {
      method: 'First-party documentation review',
      gaps: ['The reviewed page does not provide a storage-account cipher-suite allow-list.', 'No packet capture or negotiated-session validation was performed.'],
    },
  },
  'blob-server-side-at-rest': {
    summary: 'Azure Storage encrypts data at rest by default with service-side encryption. Customer-managed keys can be used for Blob Storage and Azure Files through the storage-account encryption model.',
    scope: 'Blob Storage service-level encryption of persisted objects. Optional infrastructure double encryption, internal service hops and other products are separate boundaries.',
    protocols: ['Service-side encryption (SSE)'],
    algorithms: ['AES-256-GCM'],
    preferred: 'Use service-side encryption by default; add customer-managed keys when you need to control key custody.',
    required: 'Storage encryption is enabled for all storage accounts and cannot be disabled.',
    defaultConfiguration: 'Microsoft-managed keys are used by default in a new storage account.',
    control: 'Customer-configurable',
    controls: ['Switch the account to a customer-managed key', 'Use Azure Key Vault or Azure Key Vault Managed HSM for key storage', 'Apply encryption scopes only if you need container- or blob-level key scoping'],
    cbc: {
      status: 'Not used',
      rationale: 'The Storage SSE guide explicitly names AES-256-GCM for uploaded objects. This claim is limited to that service-level construction, not every internal or infrastructure encryption layer.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: ['Azure Key Vault', 'Azure Key Vault Managed HSM'],
      model: 'The storage account root data-encryption key is wrapped by the selected key store key.',
    },
    plaintextBoundary: 'Storage service encrypts and decrypts data transparently; clients do not handle the at-rest encryption boundary.',
    considerations: [
      'Customer-managed keys for Blob Storage and Azure Files are supported; Queue and Table are not automatically protected unless explicitly configured when creating the account',
      'Encryption scopes can provide finer scoping within Blob Storage',
      'CMK is separate from client-side encryption and from secure transfer',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'Service-side encryption is the default posture, and CMK is the supported way to add customer key custody.',
      nextStep: 'Decide whether the account can remain on Microsoft-managed keys or needs CMK for compliance or custody reasons.',
    },
    evidence: [
      {
        label: 'Azure Storage encryption for data at rest',
        url: 'https://learn.microsoft.com/en-us/azure/storage/common/storage-service-encryption',
        claims: [
          { fields: ['required', 'defaultConfiguration', 'plaintextBoundary'], statement: 'Azure Storage encryption is enabled for all storage accounts and uses Microsoft-managed keys by default.' },
          { fields: ['algorithms', 'controls'], statement: 'The service-side encryption description states that Azure Storage uses 256-bit AES-GCM and that customer-managed keys are optional for controlling key custody.' },
        ],
      },
      {
        label: 'Customer-managed keys for account encryption',
        url: 'https://learn.microsoft.com/en-us/azure/storage/common/customer-managed-keys-overview',
        claims: [
          { fields: ['keys', 'controls', 'considerations'], statement: 'Customer-managed keys can be stored in Azure Key Vault or Azure Key Vault Managed HSM, and the storage account identity needs wrapKey, unwrapKey and get permissions.' },
          { fields: ['scope'], statement: 'The overview distinguishes account-level encryption for Blob Storage and Azure Files from the separate queue-and-table configuration path.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['No encryption-scope deployment was tested.', 'Optional infrastructure double encryption and internal service hops require their own mode evidence.'],
    },
  },
  'blob-client-side-v2': {
    summary: 'Blob client-side encryption encrypts data inside the client before upload. Version 2 uses AES-GCM, while version 1 uses AES-CBC and is no longer recommended.',
    scope: 'The v2 client-side encryption format in supported Azure Blob Storage client libraries; legacy v1 ciphertext is outside this construction.',
    protocols: ['Client-side application encryption', 'Azure Blob Storage client library integration'],
    algorithms: ['AES-GCM (v2)'],
    preferred: 'Use client-side encryption v2 with Azure Key Vault if you must keep data encrypted before it leaves the app.',
    required: 'If you still use v1, migrate off it. Microsoft recommends service-side encryption for most scenarios.',
    defaultConfiguration: 'Service-side encryption is the recommended default; client-side encryption is optional and requires explicit client configuration.',
    control: 'Client-managed',
    controls: ['Configure client-side encryption options in the SDK', 'Store or resolve keys through Azure Key Vault', 'Migrate any v1 data and code paths to v2'],
    cbc: {
      status: 'Not used',
      rationale: 'The reviewed v2 guidance is GCM-based; CBC appears only as the legacy v1 format and is not recommended.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Not assessed',
      stores: ['Azure Key Vault'],
      model: 'Client-side content encryption and the Key Vault wrapping-key integration are distinct layers. The plaintext content key is handled by the client; keeping its wrapping key in a vault does not place bulk encryption inside an HSM.',
    },
    plaintextBoundary: 'Plaintext remains in the application until the SDK encrypts it; storage receives ciphertext.',
    considerations: [
      'The tutorial is .NET-focused',
      'Microsoft recommends service-side encryption for most scenarios',
      'Legacy v1 CBC data may require migration and re-encryption',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'Client-side encryption is appropriate when the client must control plaintext exposure, but it adds SDK and key-management complexity.',
      nextStep: 'Confirm the SDK version and the client-side encryption format before enabling or migrating the feature.',
    },
    evidence: [
      {
        label: 'Client-side encryption for blobs',
        url: 'https://learn.microsoft.com/en-us/azure/storage/blobs/client-side-encryption',
        claims: [
          { fields: ['scope', 'protocols', 'plaintextBoundary'], statement: 'The Blob Storage client library supports encrypting data in the client before upload and decrypting it on download.' },
          { fields: ['algorithms', 'cbc', 'considerations'], statement: 'The page distinguishes v2 AES-GCM from v1 AES-CBC and warns that v1 is no longer recommended because of a security vulnerability.' },
        ],
      },
      {
        label: 'Encrypt and decrypt blobs using Azure Key Vault',
        url: 'https://learn.microsoft.com/en-us/azure/storage/blobs/storage-encrypt-decrypt-blobs-key-vault',
        claims: [
          { fields: ['controls', 'keys', 'required'], statement: 'The tutorial walks through configuring Key Vault permissions, creating a key, enabling client-side encryption options and using a blob client with encryption enabled.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The tutorial is .NET-specific, so other SDK parity was not established here.', 'No managed-HSM-backed blob client-side workflow was verified in the reviewed pages.'],
    },
  },
  'azure-files-smb': {
    summary: 'Azure Files classic shares share storage-account-wide SMB security settings for versions, channel encryption, authentication and Kerberos ticket encryption. AES-256-GCM is available for compatible SMB 3.1.1 clients.',
    scope: 'SMB session security for classic Azure Files shares; SMB protocol settings apply to all classic shares in the storage account, not independently to each share.',
    protocols: ['SMB 2.1', 'SMB 3.0', 'SMB 3.1.1'],
    algorithms: ['AES-128-CCM', 'AES-128-GCM', 'AES-256-GCM'],
    preferred: 'Use Require Encryption in Transit, SMB 3.1.1, Kerberos-only authentication and AES-256-GCM where clients support it.',
    required: 'Require Encryption in Transit for SMB can require encrypted SMB 3.x and reject SMB 2.1. Older clients may fail if channel algorithms are restricted.',
    defaultConfiguration: 'Azure Files is configured for maximum compatibility by default, and new portal-created accounts enable SMB encryption in transit by default.',
    control: 'Customer-configurable',
    controls: ['Set allowed SMB versions for the storage account classic shares', 'Explicitly configure Require Encryption in Transit for SMB', 'Restrict channel ciphers, authentication methods and Kerberos ticket encryption as separate settings'],
    cbc: {
      status: 'Not used',
      rationale: 'The documented encrypted SMB channels use GCM or CCM, not TLS-style CBC encryption. This is not a claim that every allowed session is encrypted: SMB 2.1 has no channel encryption, and authentication/ticket algorithms are separate.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not applicable',
      stores: [],
      model: 'This surface controls SMB session transport, not storage-account key custody.',
    },
    plaintextBoundary: 'Plaintext is protected while SMB traffic is in transit; the settings do not change at-rest encryption.',
    considerations: [
      'Restricting settings can block older clients',
      'AES-256-GCM requires newer Windows clients',
      'Azure portal and CLI defaults differ for encryption-in-transit toggles until explicitly changed',
      'Existing accounts initially inherit Secure transfer required behavior until the dedicated SMB encryption setting is explicitly configured',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'The documented secure profile is stricter than the default compatibility profile and aligns with modern client support.',
      nextStep: 'Map your client OS versions and then choose the narrowest SMB profile they can all support.',
    },
    evidence: [
      {
        label: 'Secure your Azure Files',
        url: 'https://learn.microsoft.com/en-us/azure/storage/files/secure-files',
        claims: [
          { fields: ['controls', 'required', 'considerations'], statement: 'The security guide recommends requiring SMB channel encryption, restricting SMB versions and using AES-256 Kerberos ticket encryption, while warning that stricter settings can block older clients.' },
        ],
      },
      {
        label: 'SMB Azure file shares',
        url: 'https://learn.microsoft.com/en-us/azure/storage/files/files-smb-protocol',
        claims: [
          { fields: ['protocols', 'algorithms', 'defaultConfiguration'], statement: 'Azure Files supports SMB 3.1.1, SMB 3.0 and SMB 2.1, and exposes SMB channel encryption algorithms including AES-128-CCM, AES-128-GCM and AES-256-GCM.' },
          { fields: ['scope', 'controls', 'plaintextBoundary', 'cbc'], statement: 'SMB protocol settings apply to all classic shares in the account. The guide enumerates GCM/CCM channel ciphers and distinguishes the dedicated SMB encryption setting from REST secure transfer.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The exact client mix and the highest secure profile that would still preserve connectivity were not assessed.', 'NFS-specific settings were not part of this surface.'],
    },
  },
  'azure-files-at-rest': {
    summary: 'Azure Files data at rest is protected by Storage SSE, and classic SMB/NFS shares on Microsoft.Storage can use customer-managed keys through the storage-account encryption model.',
    scope: 'Azure Files at-rest encryption for classic storage-account-backed shares.',
    protocols: ['Storage service-side encryption (SSE)'],
    algorithms: ['AES-256'],
    preferred: 'Use Microsoft-managed keys for the default posture; switch to customer-managed keys only when key custody or compliance requires it.',
    required: 'Azure Files data in a storage account is encrypted at rest automatically, and CMK setup uses a Key Vault or Managed HSM-backed storage-account encryption configuration.',
    defaultConfiguration: 'Microsoft-managed keys encrypt new storage accounts by default.',
    control: 'Customer-configurable',
    controls: ['Configure customer-managed keys at the storage-account level', 'Use a Key Vault or Managed HSM key store', 'Keep purge protection and identity permissions in place'],
    cbc: {
      status: 'Not assessed',
      rationale: 'These Files-specific CMK sources establish transparent AES encryption and key ownership, not a Files-specific data-mode guarantee. Lack of a CBC mention is not proof of absence.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: ['Azure Key Vault', 'Azure Key Vault Managed HSM'],
      model: 'Azure Files shares inherit the storage-account encryption key wrapping model; no per-share opt-in is required.',
    },
    plaintextBoundary: 'Azure Storage encrypts/decrypts files transparently and processes authorized file I/O. An HSM-backed wrapping key does not keep file plaintext or working data keys exclusively inside the HSM.',
    considerations: [
      'This applies to classic shares created with Microsoft.Storage, not the Microsoft.FileShares resource provider',
      'CMK is an account-level control, not SMB cipher policy',
      'Queue/Table protection is a separate account-encryption question',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'The default is already encrypted, and CMK is available when you need customer-controlled key custody.',
      nextStep: 'Decide whether your Azure Files deployment should remain on Microsoft-managed keys or move to CMK for compliance reasons.',
    },
    evidence: [
      {
        label: 'Customer-managed keys for account encryption',
        url: 'https://learn.microsoft.com/en-us/azure/storage/common/customer-managed-keys-overview',
        claims: [
          { fields: ['keys', 'required', 'defaultConfiguration'], statement: 'Azure Storage data is encrypted by default with Microsoft-managed keys, and customer-managed keys can be stored in Azure Key Vault or Azure Key Vault Managed HSM.' },
          { fields: ['scope', 'controls'], statement: 'The overview says Blob Storage and Azure Files are automatically protected by customer-managed keys when account-level CMK is configured.' },
        ],
      },
      {
        label: 'Configure Customer-Managed Keys for Azure Files',
        url: 'https://learn.microsoft.com/en-us/azure/storage/files/customer-managed-keys',
        claims: [
          { fields: ['scope', 'controls', 'considerations'], statement: 'The Azure Files CMK article applies to classic SMB and NFS shares created with Microsoft.Storage, not Microsoft.FileShares, and walks through the account-level setup steps.' },
          { fields: ['plaintextBoundary'], statement: 'When CMK is configured for the account, Azure Files data is automatically encrypted with the customer key without a per-share opt-in.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The Microsoft.FileShares resource-provider path was not compared beyond the article scope note.', 'A Files-specific data-mode guarantee and any optional infrastructure layer require further evidence.', 'No live CMK account was configured or rotated during this research.'],
    },
  },
  'netapp-volume-cmk': {
    summary: 'Azure NetApp Files uses a unique XTS-AES-256 data key per volume. Customer-managed keys control the wrapping-key hierarchy rather than changing the volume data cipher.',
    scope: 'Azure NetApp Files volume encryption and account-key wrapping.',
    protocols: [],
    algorithms: ['XTS-AES-256 (volume data)', 'RSA customer-managed wrapping key (padding not established here)'],
    preferred: 'Use CMK when you need key lifecycle control for ANF volumes, and keep the Key Vault and private endpoint configuration stable after creation.',
    required: 'A volume uses a customer-managed key only after the account is configured with the managed identity and the key-vault permissions the service needs.',
    defaultConfiguration: 'Platform-managed keys are the default model before CMK is configured.',
    control: 'Customer-configurable',
    controls: ['Assign the managed identity that Azure NetApp Files uses', 'Grant the service access to the Key Vault key', 'Keep the Key Vault or private endpoint configuration stable after volume creation'],
    cbc: {
      status: 'Not used',
      rationale: 'The security FAQ explicitly identifies XTS-AES-256 for volume data encryption. This does not describe SMB/NFS transport or replication traffic.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: ['Azure Key Vault', 'Azure Key Vault Managed HSM (documented CMK extension)'],
      model: 'The service wraps its account encryption key with the CMK and unwraps it when reading or writing volume data.',
    },
    plaintextBoundary: 'The service unwraps the encryption key to perform storage I/O; the customer key protects the data key rather than application plaintext directly.',
    considerations: [
      'If Key Vault becomes inaccessible, volumes protected by CMK can become inaccessible',
      'Do not change the underlying Key Vault or private endpoint after volume creation unless following the documented update procedure',
      'The guide distinguishes network features and replication scenarios from CMK setup',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'CMK is the right choice when key custody matters, but it adds dependency on Key Vault availability and network design.',
      nextStep: 'Validate Key Vault access, network settings and recovery assumptions before creating CMK-backed volumes.',
    },
    evidence: [
      {
        label: 'Azure NetApp Files security FAQ: volume data keys and custody',
        url: 'https://learn.microsoft.com/en-us/azure/azure-netapp-files/faq-security',
        claims: [
          { fields: ['algorithms', 'cbc', 'keys', 'defaultConfiguration'], statement: 'The FAQ names a unique XTS-AES-256 key for each volume, platform-managed keys by default, and Key Vault CMK plus a Managed HSM extension.' },
        ],
      },
      {
        label: 'Configure customer-managed keys for Azure NetApp Files volume encryption',
        url: 'https://learn.microsoft.com/en-us/azure/azure-netapp-files/configure-customer-managed-keys',
        claims: [
          { fields: ['scope', 'keys', 'controls'], statement: 'Azure NetApp Files uses managed identity to access a customer-managed key stored in Azure Key Vault and wraps the account encryption key with that CMK.' },
          { fields: ['considerations', 'plaintextBoundary', 'defaultConfiguration'], statement: 'The article states that CMK does not affect performance, that changing the Key Vault or private endpoint after creation can make volumes inaccessible, and that platform-managed keys are the default model before CMK is configured.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The CMK guide did not establish the exact RSA wrapping padding.', 'The Managed HSM extension is documented, but its full regional/prerequisite matrix was not assessed.', 'No volume or key-recovery configuration was tested.'],
    },
  },
  'azure-sql-tde': {
    summary: 'Azure SQL Database customer-managed TDE uses a protector in Key Vault or Managed HSM to protect the database encryption key. TDE does not conceal plaintext from the database engine.',
    scope: 'Azure SQL Database at-rest TDE with a logical-server customer-managed protector. Database-level CMK, Managed Instance and Synapse variants require their own scoped assessment.',
    protocols: ['Transparent data encryption (TDE)'],
    algorithms: ['AES-256 database encryption key (DEK)', 'AES-128 / 192 / 256 symmetric TDE protector', 'RSA / RSA-HSM 2048 / 3072 TDE protector'],
    preferred: 'Use CMK TDE when you need customer control over protector lifecycle or separation of duties. Microsoft recommends AES-256 for new Azure SQL Database TDE protectors.',
    required: 'The key store must allow the logical SQL server identity to access the protector, and the configuration must meet the documented key-store prerequisites.',
    defaultConfiguration: 'TDE is service-managed by default; CMK is an explicit configuration step.',
    control: 'Customer-configurable',
    controls: ['Assign a Key Vault or Managed HSM protector to the logical SQL server', 'Grant the server identity access to the key', 'Rotate or version the protector with backups and geo-replication in mind'],
    cbc: {
      status: 'Not assessed',
      rationale: 'The reviewed TDE sources describe envelope encryption and key management, but they do not establish a CBC-based data mode for this surface.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: ['Azure Key Vault (Premium required for AES keys)', 'Azure Key Vault Managed HSM'],
      model: 'SQL keeps the DEK encrypted at rest and resolves the protector through the logical server identity. The engine still handles the working DEK and plaintext data.',
    },
    plaintextBoundary: 'The SQL engine processes plaintext for authorized queries and uses the DEK for storage I/O. The external protector does not make TDE provider-blind or field-level encryption.',
    considerations: [
      'Server and instance scopes differ from database-level TDE protector management',
      'Key Vault soft delete and purge protection are required',
      'Versionless key identifiers are only supported for Azure SQL Database',
      'Automatic rotation changes a key version, not the protector key type; test recovery before migrating from RSA to AES',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'The CMK path is the documented way to add customer custody to SQL TDE without changing the at-rest protection model.',
      nextStep: 'Confirm whether the deployment uses server-level, instance-level or database-level protector management before configuring the key.',
    },
    evidence: [
      {
        label: 'Customer-managed transparent data encryption overview',
        url: 'https://learn.microsoft.com/en-us/azure/azure-sql/database/transparent-data-encryption-byok-overview?view=azuresql',
        claims: [
          { fields: ['scope', 'keys', 'required'], statement: 'The customer-managed TDE protector in Key Vault or Managed HSM protects the database encryption key.' },
          { fields: ['algorithms', 'keys', 'preferred'], statement: 'Azure SQL Database supports RSA or RSA-HSM protectors at 2048 or 3072 bits and symmetric AES protectors at 128, 192 or 256 bits in Key Vault Premium or Managed HSM. Microsoft recommends AES-256 for new protectors. Managed Instance does not support symmetric protectors.' },
          { fields: ['controls', 'plaintextBoundary', 'considerations'], statement: 'The protector is managed at the server or instance level, and the article calls out key-lifecycle control, permissions and backup/geo-replication recommendations.' },
        ],
      },
      {
        label: 'PowerShell and Azure CLI: Enable Transparent Data Encryption with customer-managed key from Azure Key Vault',
        url: 'https://learn.microsoft.com/en-us/azure/azure-sql/database/transparent-data-encryption-byok-configure?view=azuresql',
        claims: [
          { fields: ['controls', 'required'], statement: 'The how-to page instructs you to grant Key Vault permissions, add the vault key to the server and set that key as the TDE protector before enabling TDE.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The reviewed TDE sources do not establish all data cipher and protector implementation details.', 'No logical-server protector or recovery scenario was tested.'],
    },
  },
  'azure-sql-always-encrypted': {
    summary: 'Always Encrypted uses authenticated AES-256-CBC with HMAC-SHA-256 for selected columns. Client-held keys separate column confidentiality from database TDE.',
    scope: 'Azure SQL Database Always Encrypted columns without secure enclaves. The same data algorithm is documented for enclave variants, but their plaintext boundary differs.',
    protocols: ['Client-side encryption via Always Encrypted-enabled drivers'],
    algorithms: ['AEAD_AES_256_CBC_HMAC_SHA_256', 'RSA-OAEP (CEK wrapping; hash depends on provider)'],
    preferred: 'Catalogue guidance: choose randomized encryption where query requirements permit; assess deterministic pattern leakage and enclave trust before selecting either.',
    required: 'Provision column master keys in a trusted key store and configure column encryption through the driver or wizard.',
    defaultConfiguration: 'Columns are not encrypted unless configured; the database only stores metadata and encrypted CEK values.',
    control: 'Client-managed',
    controls: ['Choose a trusted key store such as Azure Key Vault or Windows Certificate Store', 'Provision column master keys and column encryption keys', 'Use the Always Encrypted wizard or client driver configuration'],
    cbc: {
      status: 'Required by construction',
      rationale: 'The documented data algorithm is AES-256-CBC with HMAC-SHA-256 in an encrypt-then-MAC construction. Deterministic and randomized modes use this same algorithm; it is not legacy TLS MAC-then-encrypt CBC.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Provider-dependent',
      stores: ['Windows Certificate Store', 'Azure Key Vault', 'HSM / custom key store provider'],
      model: 'Column master keys protect column encryption keys; the database stores metadata, not plaintext master keys or CEKs.',
    },
    plaintextBoundary: 'Without enclaves, selected column plaintext and plaintext CEKs remain in authorized clients, not the database engine. Secure enclaves permit protected server-side plaintext processing and are outside this boundary.',
    considerations: [
      'Deterministic encryption reveals equality patterns; randomized encryption has stricter query limitations',
      'Key-store support varies by driver and OS',
      'Key management tools should run on a different machine than the database host',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'Always Encrypted is appropriate when the client-side plaintext boundary matters, but it imposes driver, key-store and query-design constraints.',
      nextStep: 'Match the application driver and key store to the column set before enabling encryption.',
    },
    evidence: [
      {
        label: 'Always Encrypted cryptography: authenticated CBC and CEK wrapping',
        url: 'https://learn.microsoft.com/en-us/sql/relational-databases/security/encryption/always-encrypted-cryptography',
        claims: [
          { fields: ['algorithms', 'cbc', 'required', 'keys'], statement: 'All Always Encrypted editions use AEAD_AES_256_CBC_HMAC_SHA_256 with encrypt-then-MAC. Microsoft CMK providers use RSA-OAEP for CEKs; the .NET Framework CNG provider uses SHA-1 parameters and other Microsoft providers use SHA-256.' },
          { fields: ['considerations'], statement: 'Randomized and deterministic variants differ in IV generation; deterministic ciphertext reveals equal plaintext values.' },
        ],
      },
      {
        label: 'Always Encrypted',
        url: 'https://learn.microsoft.com/en-us/sql/relational-databases/security/encryption/always-encrypted-database-engine?view=sql-server-ver17',
        claims: [
          { fields: ['scope', 'plaintextBoundary', 'required'], statement: 'In the non-enclave model, the driver encrypts selected values before sending them and decrypts results in the client, keeping their plaintext keys outside the database engine.' },
          { fields: ['considerations', 'protocols'], statement: 'The feature includes query limitations on encrypted data unless secure enclaves are used.' },
        ],
      },
      {
        label: 'Create and store column master keys for Always Encrypted',
        url: 'https://learn.microsoft.com/en-us/sql/relational-databases/security/encryption/create-and-store-column-master-keys-always-encrypted?view=sql-server-ver17',
        claims: [
          { fields: ['keys', 'controls'], statement: 'Column master keys must live in a trusted key store such as Windows Certificate Store or Azure Key Vault, and driver support for custom providers varies.' },
        ],
      },
      {
        label: 'Configure Column Encryption Using Always Encrypted Wizard',
        url: 'https://learn.microsoft.com/en-us/sql/relational-databases/security/encryption/always-encrypted-wizard?view=sql-server-ver17',
        claims: [
          { fields: ['controls', 'considerations'], statement: 'The wizard can encrypt, decrypt or re-encrypt columns, and it can perform in-place operations when secure enclaves are available.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The exact driver/version matrix for every provider-backed key store was not fully enumerated here.', 'Secure-enclave attestation and server-side plaintext processing require a separate assessment.'],
    },
  },
  'cosmos-client-always-encrypted': {
    summary: 'Cosmos DB client-side Always Encrypted encrypts selected JSON properties in the client before write. The container encryption policy is immutable, top-level only, and depends on the NoSQL API and SDK client packages.',
    scope: 'Azure Cosmos DB NoSQL API client-side property encryption.',
    protocols: ['Cosmos DB SDK client-side encryption'],
    algorithms: ['AES-256-CBC + HMAC-SHA-256 (SDK: AeadAes256CbcHmacSha256)', 'RSA-OAEP (illustrated Key Vault wrapping integration)'],
    preferred: 'Use client-side encryption only for the properties you must keep opaque to the service, and design the container policy before creation.',
    required: 'The feature uses data encryption keys created client-side, with customer-managed keys in Azure Key Vault wrapping those keys.',
    defaultConfiguration: 'Azure Cosmos DB data is already service-encrypted at rest; client-side Always Encrypted is optional and must be configured on the client and container.',
    control: 'Client-managed',
    controls: ['Create the container encryption policy at container creation time', 'Keep encrypted paths to top-level JSON properties', 'Use SDKs that support the current encryption package version'],
    cbc: {
      status: 'Required by construction',
      rationale: 'The guide states that one data algorithm is supported and configures AeadAes256CbcHmacSha256. This is authenticated CBC with HMAC, not a TLS cipher policy; both deterministic and randomized properties use it.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Provider-dependent',
      stores: ['Azure Key Vault'],
      model: 'DEKs are generated client-side and then wrapped by the CMK before being stored in Cosmos DB.',
    },
    plaintextBoundary: 'The service never sees the plaintext of properties encrypted with Always Encrypted; decryption occurs in the client.',
    considerations: [
      'The encryption policy is immutable after container creation',
      'Deterministic encryption reveals equality; DEK rotation requires client-side data re-encryption rather than only rotating the wrapping key',
      'The guide notes a client encryption key limit of 20; confirm the quota scope for the target database/container design',
      'Keys and containers created with pre-1.0 encryption packages require the documented migration; this is not a blanket recreation instruction for current packages',
    ],
    guidance: {
      posture: 'Needs assessment',
      rationale: 'The feature is powerful for property-level confidentiality, but its NoSQL-only scope and immutable policy mean the model must be designed up front.',
      nextStep: 'Design the property map and SDK version before creating the container.',
    },
    evidence: [
      {
        label: 'Use client-side encryption with Always Encrypted',
        url: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-always-encrypted',
        claims: [
          { fields: ['scope', 'plaintextBoundary', 'required'], statement: 'The page describes a client-side encryption model for Azure Cosmos DB where the service never sees property plaintext, and keys are wrapped by a CMK stored in Azure Key Vault.' },
          { fields: ['controls', 'considerations'], statement: 'Encryption policies are container-level and immutable; top-level paths are supported. The 1.0 migration warning applies to keys and containers created with earlier encryption packages.' },
          { fields: ['algorithms', 'cbc'], statement: 'The guide states that only one data algorithm is supported and uses DataEncryptionAlgorithm.AeadAes256CbcHmacSha256 for keys and encrypted paths, with RSA-OAEP in its wrapping example.' },
          { fields: ['keys'], statement: 'The page notes a resource limit of 20 client encryption keys and explains that DEKs are created client-side.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The full SDK platform matrix and HSM provider compatibility were not enumerated here.', 'The exact scope of the documented 20 client-encryption-key quota should be confirmed.', 'No live Cosmos container or encryption package migration was exercised.'],
    },
  },
  'cosmos-server-side-at-rest': {
    summary: 'Cosmos DB account CMK adds customer-managed key control on top of built-in service encryption. The Key Vault must be reachable and protected with soft delete and purge protection.',
    scope: 'Azure Cosmos DB account-level encryption at rest; the cited guide applies to NoSQL, MongoDB, Cassandra, Gremlin and Table APIs. API-specific constraints still apply.',
    protocols: ['Service-side encryption (account-level)'],
    algorithms: ['AES-256 (service data encryption; mode not specified)', 'RSA customer-managed wrapping key'],
    preferred: 'Use CMK when you need control of the account encryption key and have the Key Vault prerequisites ready.',
    required: 'The reviewed page requires a reachable Key Vault with soft delete and purge protection enabled, plus appropriate permissions for Cosmos DB.',
    defaultConfiguration: 'Microsoft-managed keys protect Cosmos DB data at rest by default.',
    control: 'Customer-configurable',
    controls: ['Enable CMK on a Cosmos DB account', 'Use an Azure Key Vault-backed key store', 'Grant Cosmos DB access to the key vault'],
    cbc: {
      status: 'Not assessed',
      rationale: 'The service encryption reference specifies AES-256 but not the data mode. A CMK wrapping description does not prove CBC is absent.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Provider-dependent',
      stores: ['Azure Key Vault'],
      model: 'The account key is wrapped by the customer-managed key before use.',
    },
    plaintextBoundary: 'Cosmos DB decrypts and processes data in the service, including indexing and queries. Account CMKs do not move that plaintext boundary to the client; client-side Always Encrypted is a different feature.',
    considerations: [
      'The reviewed page explicitly warns that private-endpoint-only Key Vault access is not sufficient',
      'Soft delete and purge protection are required',
      'Existing-account enablement has separate instructions',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'CMK is the supported way to add customer custody to Cosmos DB account encryption.',
      nextStep: 'Validate Key Vault reachability and protection settings before enabling CMK.',
    },
    evidence: [
      {
        label: 'Cosmos DB data encryption: service processing and at-rest defaults',
        url: 'https://learn.microsoft.com/en-us/azure/cosmos-db/database-encryption-at-rest',
        claims: [
          { fields: ['scope', 'algorithms', 'defaultConfiguration', 'plaintextBoundary'], statement: 'Across the listed Cosmos DB APIs, at-rest encryption is always on using AES-256 and Microsoft-managed keys by default. The service processes/indexes documents; CMK adds another encryption layer.' },
        ],
      },
      {
        label: 'Configure Customer-Managed Keys - Azure Cosmos DB',
        url: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-setup-customer-managed-keys',
        claims: [
          { fields: ['scope', 'required', 'defaultConfiguration'], statement: 'Cosmos DB data is encrypted with Microsoft-managed keys by default, and customer-managed keys are supplied through Azure Key Vault.' },
          { fields: ['controls', 'considerations'], statement: 'The page requires Microsoft.DocumentDB registration, a Key Vault with soft delete and purge protection, and a Key Vault that is reachable through public network access or trusted Microsoft services.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The data AES mode and exact wrapping padding are not established in these sources.', 'The managed-HSM-specific Cosmos path was not fetched in this pass.', 'No existing-account CMK enablement was performed.'],
    },
  },
  'backup-vaulted-data-at-rest': {
    summary: 'Azure Backup CMK applies to new Recovery Services vaults and uses the vault identity to access a Key Vault key. It is not a blanket setting for every Backup vault type.',
    scope: 'Azure Backup encryption at rest for Recovery Services vaults using customer-managed keys.',
    protocols: ['Recovery Services vault encryption at rest'],
    algorithms: ['AES-256 DEK (mode not specified)', 'RSA customer-managed wrapping key'],
    preferred: 'Use CMK only for the Recovery Services vault scenario the documentation supports, and plan identity and key-vault prerequisites before enabling protection.',
    required: 'The vault must be new, have a managed identity, and use a Key Vault key in the same region with soft delete and purge protection enabled.',
    defaultConfiguration: 'Platform-managed keys protect backup data by default.',
    control: 'Customer-configurable',
    controls: ['Enable managed identity on the Recovery Services vault', 'Grant Key Vault access to the vault identity', 'Assign the CMK before registering items'],
    cbc: {
      status: 'Not assessed',
      rationale: 'The guide names an AES-256 DEK and RSA wrapping keys, but not the DEK mode or RSA padding. No CBC-free conclusion can be drawn from envelope encryption alone.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Not assessed',
      stores: ['Azure Key Vault'],
      model: 'The vault encrypts backup data with a DEK protected by a customer-managed key.',
    },
    plaintextBoundary: 'Vault CMK is service-side encryption, not client-only plaintext protection. The service uses its identity for key access during backup/restore, and restored data follows the target encryption configuration.',
    considerations: [
      'Only new Recovery Services vaults are supported',
      'MARS agent backup and classic VM backup are not supported by this CMK feature',
      'Once enabled, the vault cannot revert to PMK, and moving across resource groups or subscriptions is not supported',
      'The guide marks user-assigned identity support as preview and lists network/private-endpoint restrictions for that identity path',
      'Key access is required for backup and restore; preserve key versions and managed identity permissions through the recovery lifecycle',
    ],
    guidance: {
      posture: 'Needs assessment',
      rationale: 'CMK is only supported for a specific Recovery Services vault scenario, so the vault type and workload support need to be checked first.',
      nextStep: 'Confirm the vault is a new Recovery Services vault and that the protected workload is in scope before enabling CMK.',
    },
    evidence: [
      {
        label: 'Encrypt backup data by using customer-managed keys',
        url: 'https://learn.microsoft.com/en-us/azure/backup/encryption-at-rest-with-cmk',
        claims: [
          { fields: ['scope', 'required', 'defaultConfiguration', 'algorithms', 'keys'], statement: 'Azure Backup uses an AES-256 DEK and platform-managed keys by default; this CMK feature uses enabled RSA keys in same-region Key Vault and applies only to new Recovery Services vaults.' },
          { fields: ['controls', 'considerations'], statement: 'The page requires a managed identity, Key Vault permissions and same-region Key Vault keys, and it states that MARS, classic VM backup and reversion to PMK are not supported.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: ['The DEK mode, wrapping padding and HSM key-store compatibility are not established here.', 'The broader Backup-vault product taxonomy was not mapped beyond the Recovery Services vault scenario.', 'No live vault identity or CMK assignment was performed.'],
    },
  },
} satisfies Record<string, ResearchUpdate>
