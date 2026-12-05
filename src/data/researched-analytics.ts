import type { ResearchUpdate } from './types'

export const analyticsResearch = {
  'fabric-service-https': {
    summary: 'Microsoft Fabric requires TLS 1.2 or later for inbound service communication and negotiates TLS 1.3 when possible. The reviewed service documentation does not publish a Fabric-specific cipher-suite list.',
    scope: 'Inbound HTTPS communication from browsers and client applications to Microsoft Fabric. Internal service hops, outbound data-source connections, and gateway or connector protocol inventories are outside this service-ingress surface.',
    protocols: ['HTTPS', 'TLS 1.2', 'TLS 1.3'],
    algorithms: ['Service cipher-suite list not established by the reviewed documentation'],
    preferred: 'Fabric negotiates TLS 1.3 when possible. Catalogue guidance: maintain clients that support current TLS versions and normal certificate validation, without treating negotiation language as a tenant-configurable TLS 1.3 requirement.',
    required: 'Inbound Fabric communication enforces TLS 1.2 and negotiates TLS 1.3 when possible; TLS 1.3 is supported, not required for every connection.',
    defaultConfiguration: 'Transport encryption is always on for Fabric interactions. Microsoft manages the service-side protocol and cipher configuration; no tenant cipher-suite selector is established by the reviewed sources.',
    control: 'Provider-managed',
    controls: [
      'Keep browser, API client, and TLS inspection components compatible with TLS 1.2 or later',
      'Use Private Link or Conditional Access when network-path or access restrictions are also required',
      'Assess gateways and external data-source connections separately from Fabric service HTTPS',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The Fabric sources establish protocol versions but do not list cipher suites. HTTPS with TLS 1.2 or later is not evidence that AES-CBC is absent.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not applicable',
      stores: ['Microsoft-managed service certificates'],
      model: 'TLS service-certificate and ephemeral session-key custody is provider-managed. Workspace CMK controls at-rest envelope encryption and does not select HTTPS keys or suites.',
    },
    plaintextBoundary: 'HTTPS protects data to the Fabric TLS termination point. Fabric services process authorized plaintext; transport encryption is not client-side or service-blind encryption.',
    considerations: [
      'TLS 1.3 is negotiated when possible, not documented as the only accepted protocol',
      'Exact cipher suites, ordering, certificate key types, and sovereign-cloud endpoint differences are not specified in the reviewed Fabric pages',
      'Power BI gateway, VNet gateway, OneLake shortcut, and individual connector transit behavior require separate endpoint-specific assessment',
      'No network traffic was observed or negotiated suite verified',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'The service enforces TLS 1.2 and supports TLS 1.3 negotiation, but a CBC-free claim requires suite-level evidence that the reviewed documentation does not provide.',
      nextStep: 'Validate supported client and proxy stacks, then test actual endpoints separately if a protocol- or suite-specific control must be evidenced.',
    },
    evidence: [
      {
        label: 'Microsoft Fabric security fundamentals: data in transit',
        url: 'https://learn.microsoft.com/en-us/fabric/security/security-fundamentals',
        claims: [
          {
            fields: ['scope', 'protocols', 'required', 'defaultConfiguration'],
            statement: 'Fabric documents at least TLS 1.2 for service-to-service traffic, TLS 1.2 enforcement for inbound communication, TLS 1.3 negotiation when possible, and TLS 1.2 or later for outbound communication to customer infrastructure.',
          },
          {
            fields: ['controls', 'plaintextBoundary', 'considerations'],
            statement: 'The architecture places secure internet endpoints in front of multitenant Fabric services and separately describes external data connections, so service HTTPS does not establish every connector or gateway transport.',
          },
        ],
      },
      {
        label: 'Fabric security overview: always-on encryption and network controls',
        url: 'https://learn.microsoft.com/en-us/fabric/security/security-overview',
        claims: [
          {
            fields: ['defaultConfiguration', 'controls', 'plaintextBoundary'],
            statement: 'Fabric describes every interaction as encrypted by default and identifies Private Link and Conditional Access as additional controls rather than replacements for transport encryption.',
          },
        ],
      },
      {
        label: 'OneLake security: inbound TLS and differing outbound guidance',
        url: 'https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security',
        claims: [
          {
            fields: ['protocols', 'considerations'],
            statement: 'OneLake also documents inbound TLS 1.2 enforcement with TLS 1.3 negotiation when possible, but its outbound legacy-fallback description differs from Fabric security fundamentals; outbound behavior is outside this record.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'Fabric-specific TLS cipher suites, ordering, certificate key types, and CBC availability are not published in the reviewed sources.',
        'No endpoint traffic, TLS inspection path, gateway, connector, shortcut, or sovereign-cloud endpoint was tested.',
        'Fabric security fundamentals and the OneLake security page differ on legacy outbound-protocol fallback. Outbound connections are excluded and require connector-specific review rather than a blanket TLS minimum assertion.',
      ],
    },
  },
  'fabric-onelake-at-rest': {
    summary: 'OneLake encrypts stored data at rest by default with Microsoft-managed keys and performs encryption and decryption transparently. The reviewed OneLake source does not state the data-encryption algorithm or mode.',
    scope: 'Data persisted in Microsoft Fabric OneLake, including the OneLake storage used by Fabric data items. This default-encryption record does not claim that external data reached through shortcuts is re-encrypted in the external source, and it separates workspace CMK envelope encryption into its own surface.',
    protocols: [],
    algorithms: ['OneLake data cipher and mode not established by the reviewed documentation'],
    preferred: 'Catalogue guidance: retain default at-rest encryption and use workspace CMK only where customer control of the wrapping key and its supported-item boundary meet the requirement.',
    required: 'Data stored in OneLake is encrypted at rest by default with Microsoft-managed keys; encryption and decryption are transparent to authorized workloads.',
    defaultConfiguration: 'Microsoft-managed encryption is enabled by default and Microsoft rotates the managed keys. Customer-managed keys are an optional additional workspace-scoped envelope-encryption layer.',
    control: 'Provider-managed',
    controls: [
      'Use workspace and item permissions plus OneLake security for authorization; encryption does not replace access control',
      'Assess workspace customer-managed keys separately when customer key control is required',
      'Trace shortcut targets and exported files to their own storage encryption boundaries',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The OneLake source states encryption at rest and FIPS 140-2 compliance but does not name an algorithm or mode. Azure Storage implementation details are not carried into this consuming-service record without an explicit OneLake statement.',
    },
    keys: {
      cmk: 'Provider-dependent',
      hsm: 'Provider-dependent',
      stores: ['Microsoft-managed keys', 'Azure Key Vault (optional workspace CMK)', 'Azure Key Vault Managed HSM (optional workspace CMK)'],
      model: 'Microsoft-managed keys provide the default encryption. Optional workspace CMK wraps a Microsoft-managed data encryption key; Managed HSM support belongs to that separately configured workspace-CMK topology.',
    },
    plaintextBoundary: 'OneLake decrypts data transparently for authorized Fabric workloads and users. Data can be processed unencrypted in service memory, so this storage control is not field encryption and does not create a service-blind plaintext boundary.',
    considerations: [
      'OneLake shortcuts can expose data stored in another system; the external target retains its own encryption and key boundary',
      'Workspace CMK support is item- and capacity-constrained and must not be implied for every Fabric item',
      'Exports and sensitivity-label protection are separate controls after data leaves OneLake',
      'The cited pages do not establish an AES mode, integrity construction, or per-file key hierarchy',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'Default encryption is automatic and broad, while customer key control has a narrower workspace and supported-item boundary.',
      nextStep: 'Inventory where each item physically persists data, including shortcuts and exports, then decide whether default keys or workspace CMK satisfy the custody requirement.',
    },
    evidence: [
      {
        label: 'OneLake data security: encryption at rest and shortcuts',
        url: 'https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security',
        claims: [
          {
            fields: ['scope', 'required', 'defaultConfiguration', 'controls'],
            statement: 'OneLake documents default at-rest encryption with Microsoft-managed keys, transparent encryption and decryption, managed key rotation, and optional workspace customer-managed keys.',
          },
          {
            fields: ['plaintextBoundary', 'considerations'],
            statement: 'The page distinguishes OneLake data access from shortcut access and makes workspace and data-plane authorization separate from storage encryption.',
          },
        ],
      },
      {
        label: 'Fabric security fundamentals: storage and processing boundary',
        url: 'https://learn.microsoft.com/en-us/fabric/security/security-fundamentals',
        claims: [
          {
            fields: ['scope', 'defaultConfiguration', 'plaintextBoundary'],
            statement: 'All Fabric data stores, including customer, system, and metadata data, use Microsoft-managed at-rest encryption; data can be unencrypted while processed in memory but is not persisted unencrypted.',
          },
          {
            fields: ['keys', 'considerations'],
            statement: 'The source describes workspace CMK as encrypting the Microsoft encryption key in selected workspaces rather than as client-side encryption.',
          },
        ],
      },
      {
        label: 'Fabric workspace CMK: supported key stores and item limitations',
        url: 'https://learn.microsoft.com/en-us/fabric/security/workspace-customer-managed-keys',
        claims: [
          {
            fields: ['keys', 'considerations'],
            statement: 'Optional workspace CMK supports Key Vault and Managed HSM, subject to the listed item, key, capacity, and exclusion requirements; it must not be generalized to every Fabric item.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'OneLake does not specify its data-encryption algorithm, mode, integrity construction, or detailed key hierarchy in the reviewed pages.',
        'Shortcut target encryption, exported-file protection, and experience-specific caches must be assessed at their actual storage boundary.',
      ],
    },
  },
  'fabric-workspace-cmk': {
    summary: 'Fabric workspace CMK adds customer-controlled envelope encryption to supported Fabric item content, including OneLake data. It is a workspace key-custody control with explicit item, capacity, metadata, and cache exclusions.',
    scope: 'Customer-managed key encryption enabled on a Microsoft Fabric workspace and its supported existing and future items. This is distinct from default OneLake encryption because it adds a customer-controlled KEK, supported-item admission rules, revocation behavior, and documented exclusions.',
    protocols: [],
    algorithms: ['Data-encryption cipher and mode not established by the reviewed documentation', 'RSA 2048 / 3072 / 4096 (KEK)', 'RSA-HSM 2048 / 3072 / 4096 (KEK)'],
    preferred: 'Catalogue guidance: use a versionless RSA or RSA-HSM key identifier, keep soft delete and purge protection enabled, and preserve the prior key version for at least the documented 24-hour discovery period before disabling it.',
    required: 'A Fabric administrator must enable the tenant setting; a workspace administrator enables CMK. The Fabric Platform CMK service principal requires get, wrapKey, and unwrapKey access. The key must be versionless, RSA or RSA-HSM, and 2048, 3072, or 4096 bits; Fabric SQL Database does not support 4096-bit keys.',
    defaultConfiguration: 'Workspace CMK is disabled at the tenant level by default and must then be enabled per workspace. Fabric continues to encrypt all stores with Microsoft-managed keys; the customer KEK wraps the Microsoft-managed DEK as an additional layer.',
    control: 'Customer-configurable',
    controls: [
      'Enable the Apply customer-managed keys tenant setting and then configure Encryption in workspace settings',
      'Create the Fabric Platform CMK service principal and grant Key Vault Crypto Service Encryption User or equivalent get, wrapKey, and unwrapKey permissions',
      'Use a versionless RSA or RSA-HSM key in Key Vault or Managed HSM with soft delete and purge protection',
      'Monitor Active, In progress, or Failed status and audit operations before revoking or changing key access',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The source identifies RSA-family KEKs and envelope encryption but does not state the DEK algorithm, its mode, or the exact key-wrapping padding. No CBC conclusion is supported.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: ['Azure Key Vault with RSA or RSA-HSM key', 'Azure Key Vault Managed HSM with RSA-HSM key'],
      model: 'A customer KEK that remains in Key Vault or Managed HSM wraps a Microsoft-managed DEK. Fabric checks the versionless key daily and adopts the latest version; revocation blocks workspace reads and writes within 60 minutes.',
    },
    plaintextBoundary: 'The customer key controls DEK unwrapping and service availability, but authorized Fabric services still decrypt and process workspace content. This is server-side envelope encryption, not field-level or provider-blind encryption.',
    considerations: [
      'Supported items are Lakehouse, Warehouse, Notebook, Environment, Spark Job Definition, API for GraphQL, ML model, Experiment, Pipeline, Dataflow, Copy job, Industry solutions, SQL Database, Mirrored Database, Graph, and Eventhouse in preview',
      'CMK cannot be enabled if unsupported items are present, and only supported items can be created after enablement',
      'Attached or Spark-session libraries, Pipeline and Copy job metadata, ML model and experiment metadata, and Warehouse Object Explorer queries and backend cache are excluded',
      'Mirrored Dataverse and Mirrored Azure Databricks Catalog are unsupported in CMK-enabled workspaces',
      'All F SKUs are supported; trial capacities are not. Eventhouse support and coexistence in a Power BI BYOK capacity are explicitly marked preview, while the page does not mark workspace CMK as a whole preview',
      'Revocation blocks reads and writes within 60 minutes; SQL Database requires manual CMK revalidation after access is restored',
      'Workspace CMK can be disabled while the tenant setting permits changes; turning off the tenant setting blocks enable/disable operations but does not remove existing workspace key dependencies',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'Workspace CMK materially changes key custody and revocation control, but its supported-item and exclusion boundary is narrower than default Fabric at-rest encryption.',
      nextStep: 'Inventory workspace item types and excluded metadata or caches, select a supported key topology, test rotation and recovery, and isolate unsupported items in a different workspace.',
    },
    evidence: [
      {
        label: 'Fabric workspace CMK: model, setup, items, keys, revocation, and limitations',
        url: 'https://learn.microsoft.com/en-us/fabric/security/workspace-customer-managed-keys',
        claims: [
          {
            fields: ['scope', 'defaultConfiguration', 'plaintextBoundary'],
            statement: 'Workspace CMK uses envelope encryption: a customer KEK protects a Microsoft-managed DEK, and authorized Fabric services continue to use the DEK to encrypt and decrypt workspace content.',
          },
          {
            fields: ['algorithms', 'keys', 'preferred', 'required'],
            statement: 'Fabric accepts versionless RSA or RSA-HSM keys of 2048, 3072, or 4096 bits in Key Vault or Managed HSM, requires soft delete and purge protection, checks for a new version daily, and excludes 4096-bit keys for Fabric SQL Database.',
          },
          {
            fields: ['controls', 'required'],
            statement: 'The documented setup enables a tenant setting, creates the Fabric Platform CMK service principal, grants get/wrapKey/unwrapKey access, and enables the setting in workspace Encryption.',
          },
          {
            fields: ['considerations'],
            statement: 'The page enumerates supported items, unsupported mirrored sources, metadata/library/cache exclusions, all-F-SKU support, trial exclusion, preview-qualified Eventhouse and BYOK-capacity coexistence, and SQL Database revalidation behavior.',
          },
          {
            fields: ['keys', 'considerations'],
            statement: 'Key revocation causes workspace read and write calls to fail within 60 minutes; the prior version should remain enabled for 24 hours after rotation discovery.',
          },
        ],
      },
      {
        label: 'Fabric encryption tenant setting',
        url: 'https://learn.microsoft.com/en-us/fabric/admin/service-admin-portal-encryption',
        claims: [
          {
            fields: ['controls', 'defaultConfiguration', 'required', 'considerations'],
            statement: 'The tenant Apply customer-managed keys setting is off by default and must be enabled before workspace administrators can enable or disable CMK; turning it off does not disable existing workspace CMK.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'The documentation does not state the DEK algorithm, mode, key-wrapping padding, or per-item DEK topology.',
        'The page does not apply an explicit GA label to workspace CMK as a whole; only Eventhouse item support and coexistence with BYOK capacities are explicitly marked preview.',
        'No workspace, rotation, revocation, recovery, SQL Database revalidation, or Managed HSM integration was exercised.',
      ],
    },
  },
  'power-bi-service-https': {
    summary: 'Power BI requires incoming HTTP traffic to use TLS 1.2 or later; browser sessions and subsequent service communication use HTTPS. The reviewed Power BI sources do not publish a service-specific cipher-suite list.',
    scope: 'Browser and client HTTPS access to the Power BI cloud service front end and back-end gateway. On-premises and VNet data gateways, DirectQuery source connections, embedding hosts, and connector-specific transport are outside this service-ingress surface.',
    protocols: ['HTTPS', 'TLS 1.2 or later'],
    algorithms: ['Service cipher-suite list not established by the reviewed documentation'],
    preferred: 'Catalogue guidance: use supported clients and proxies capable of TLS 1.2 or later and preserve certificate validation. No tenant-configurable cipher preference is documented for this SaaS endpoint.',
    required: 'Power BI rejects incoming HTTP requests using TLS 1.1 or lower. Browser connection and subsequent browser-to-service communication use HTTPS.',
    defaultConfiguration: 'The Power BI cloud service enforces encrypted incoming HTTP traffic. Microsoft manages the public service endpoint protocol, certificate, and cipher configuration.',
    control: 'Provider-managed',
    controls: [
      'Maintain supported browser, desktop, embedded, and proxy TLS stacks',
      'Use Power BI or Fabric Private Link when private inbound network routing is required',
      'Assess gateway-to-source and DirectQuery connections separately from cloud-service HTTPS',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'TLS 1.2-or-later enforcement does not prove that CBC suites are absent, and the reviewed Power BI sources do not list supported or preferred cipher suites.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not applicable',
      stores: ['Microsoft-managed service certificates'],
      model: 'Power BI manages service certificates and TLS session establishment. Power BI BYOK protects imported semantic-model data at rest and does not transfer HTTPS key custody.',
    },
    plaintextBoundary: 'HTTPS protects the client-to-service connection until Power BI terminates TLS. The service processes authorized report and semantic-model plaintext; gateway and data-source hops have separate boundaries.',
    considerations: [
      'The documentation says TLS 1.2 or above but does not explicitly establish TLS 1.3 support for every Power BI endpoint',
      'Exact suites, suite ordering, certificate algorithms, embedded-host termination, and sovereign-cloud differences are unresolved',
      'On-premises data gateway and VNet gateway transit is deliberately outside this core service-ingress record',
      'No traffic was captured and no negotiated protocol or suite was observed',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'TLS 1.2 or later is enforced, but a cipher-mode conclusion needs endpoint-specific suite evidence.',
      nextStep: 'Verify client and inspection-proxy compatibility and separately assess gateway or data-source hops used by each solution.',
    },
    evidence: [
      {
        label: 'Power BI security white paper: data in transit and authentication sequence',
        url: 'https://learn.microsoft.com/en-us/power-bi/guidance/white-paper-powerbi-security',
        claims: [
          {
            fields: ['scope', 'protocols', 'required', 'defaultConfiguration'],
            statement: 'Power BI requires incoming HTTP traffic to use TLS 1.2 or above and rejects TLS 1.1 or lower; the browser authentication sequence uses TLS 1.2 and HTTPS and keeps subsequent browser communication on HTTPS.',
          },
          {
            fields: ['plaintextBoundary', 'considerations'],
            statement: 'The white paper distinguishes user-to-service traffic from connections to external data sources and gateways.',
          },
        ],
      },
      {
        label: 'Power BI security architecture and TLS client requirement',
        url: 'https://learn.microsoft.com/en-us/power-bi/enterprise/service-admin-power-bi-security',
        claims: [
          {
            fields: ['scope', 'controls', 'plaintextBoundary'],
            statement: 'Public requests enter through Power BI front-end and gateway roles, while data-source gateway communication is a separate path; Power BI Desktop requires TLS 1.2 or higher.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'Power BI service cipher suites, ordering, certificate key types, and uniform TLS 1.3 availability are not established.',
        'No browser, embedded endpoint, API, gateway, proxy, or sovereign-cloud traffic was tested.',
      ],
    },
  },
  'power-bi-persisted-data-at-rest': {
    summary: 'Power BI encrypts all persisted data by default with Microsoft-managed keys. Artifact data normally uses Azure Storage and metadata uses Azure SQL Database, while persistence depends on semantic-model connection mode.',
    scope: 'Power BI cloud-service persisted artifact and semantic-model data plus artifact metadata. This default service encryption record distinguishes imported data from DirectQuery or live data, temporary caches, processing memory, exports, and optional Premium BYOK.',
    protocols: [],
    algorithms: ['Azure Storage encryption (artifact data)', 'Azure SQL Transparent Data Encryption (metadata and customer data stored in SQL)'],
    preferred: 'Catalogue guidance: retain provider-managed encryption for all persisted data and add Power BI BYOK only where imported semantic-model scope and customer revocation control satisfy the requirement.',
    required: 'All data persisted by Power BI is encrypted by default with Microsoft-managed keys. Import mode persists source data; DirectQuery and Live Connect do not persist the source data as the semantic model, although Power BI can temporarily cache retrieved data.',
    defaultConfiguration: 'Microsoft-managed keys protect all persisted Power BI data by default. Azure Storage normally holds artifact data and Azure SQL Database holds artifact metadata. BYOK is optional and narrower than this default boundary.',
    control: 'Provider-managed',
    controls: [
      'Choose Import, DirectQuery, Live Connect, Composite, or streaming mode with its persistence and cache behavior understood',
      'Use Power BI BYOK separately for supported imported semantic models in Premium capacity when customer key control is required',
      'Protect exported PBIX, Excel, CSV, PDF, and other files at their destination; service at-rest encryption does not follow every export',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The Power BI source names underlying Azure Storage encryption and Azure SQL TDE but does not state their algorithms or modes in the Power BI consuming-service context. No CBC result is inferred from separate provider records.',
    },
    keys: {
      cmk: 'Provider-dependent',
      hsm: 'Provider-dependent',
      stores: ['Microsoft-managed keys', 'Azure Key Vault RSA or RSA-HSM 4096 key for optional Power BI BYOK'],
      model: 'Microsoft manages the default keys. Optional Premium BYOK wraps a Microsoft-managed DEK for imported semantic-model data; it does not replace default encryption for all metadata, caches, files, or external sources.',
    },
    plaintextBoundary: 'Power BI decrypts persisted content for authorized queries, refresh, rendering, and other processing; active data in service memory is not encrypted. Default storage encryption is transparent and not service-blind.',
    considerations: [
      'Import persists source data; DirectQuery and Live Connect do not persist that source copy, Composite persists when it includes Import, and streaming persists only when configured to do so',
      'Power BI can temporarily cache retrieved data regardless of connection mode',
      'Metadata is generally stored separately from artifact data, and BYOK is documented only for imported semantic-model data',
      'DirectQuery and Live Connect still expose plaintext to the service during authorized processing and can have service caches',
      'Sensitivity labels and export protection are separate from service at-rest encryption',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'Default encryption covers persisted service data broadly, while data persistence and optional customer key coverage vary by semantic-model mode and artifact type.',
      nextStep: 'Classify each workspace item by mode, persisted copy, cache, metadata, export, and external-source boundary before selecting BYOK or compensating controls.',
    },
    evidence: [
      {
        label: 'Power BI security white paper: storage, connection modes, caches, and memory',
        url: 'https://learn.microsoft.com/en-us/power-bi/guidance/white-paper-powerbi-security',
        claims: [
          {
            fields: ['scope', 'required', 'defaultConfiguration'],
            statement: 'All Power BI persisted data uses Microsoft-managed encryption by default; Azure Storage normally stores artifact data and Azure SQL Database stores metadata using their respective encryption services.',
          },
          {
            fields: ['scope', 'controls', 'considerations'],
            statement: 'The semantic-model mode table states that Import persists data, DirectQuery and Live Connect do not, Composite persists when Import is present, and streaming persists when configured; temporary caching can occur in every mode.',
          },
          {
            fields: ['plaintextBoundary'],
            statement: 'Power BI loads actively processed data into service workload memory in an unencrypted state.',
          },
          {
            fields: ['keys', 'considerations'],
            statement: 'The white paper limits optional Power BI Premium BYOK to data at rest imported into a semantic model.',
          },
        ],
      },
      {
        label: 'Power BI BYOK: optional semantic-model key types and scope',
        url: 'https://learn.microsoft.com/en-us/power-bi/enterprise/service-encryption-byok',
        claims: [
          {
            fields: ['keys', 'considerations'],
            statement: 'The optional imported-semantic-model BYOK path supports RSA or RSA-HSM 4096 keys in Key Vault; it is not universal customer-key coverage for all persisted Power BI data.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'Power BI does not specify the algorithms, modes, integrity construction, cache persistence duration, or detailed service key hierarchy in the reviewed page.',
        'Artifact-specific metadata, cache, export, and national-cloud differences require workload-level review.',
      ],
    },
  },
  'power-bi-semantic-model-byok': {
    summary: 'Power BI BYOK adds application-level envelope encryption for supported imported semantic-model data in Power BI Premium capacities. It does not cover every Power BI artifact, metadata store, cache, or external data source.',
    scope: 'Power BI Premium BYOK assigned per capacity for data at rest imported from Power BI Desktop into supported semantic models. It excludes Analysis Services Live Connection, unsupported push or streaming semantic models, Power BI metrics, directly uploaded CSV and Excel files, and external data that is not imported.',
    protocols: [],
    algorithms: ['Data-encryption cipher and mode not established by the reviewed documentation', 'RSA 4096 (CMK wrapping key)', 'RSA-HSM 4096 (CMK wrapping key)'],
    preferred: 'Catalogue guidance: use a dedicated supported 4096-bit key, enable soft delete, preserve key access during rotation, and validate every capacity and workspace encryption status before revocation or migration.',
    required: 'Power BI BYOK requires Power BI Premium, a 4096-bit RSA or RSA-HSM key in Azure Key Vault with wrap and unwrap permissions for the Microsoft.Azure.AnalysisServices service principal, tenant-level key registration, and per-capacity key assignment.',
    defaultConfiguration: 'BYOK is not the default: Microsoft-managed keys protect Power BI data. Adding a key without Activate or Default does not apply it to capacities until assigned; Activate applies it to existing capacities not already using BYOK, while Default makes it the irrevocable default for future capacities.',
    control: 'Customer-configurable',
    controls: [
      'Grant the Microsoft.Azure.AnalysisServices service principal wrapKey and unwrapKey access to the Azure Key Vault key',
      'Register the key with Add-PowerBIEncryptionKey and assign it per Premium capacity with Set-PowerBICapacityEncryptionKey',
      'Use Get-PowerBIWorkspaceEncryptionStatus to confirm semantic-model encryption status',
      'Rotate with Switch-PowerBIEncryptionKey while the current key remains enabled and plan revocation as an availability event',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The BYOK article describes a Microsoft-managed DEK wrapped by a 4096-bit RSA or RSA-HSM CMK but does not state the DEK cipher or mode or the RSA padding. No CBC conclusion is supported.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: ['Azure Key Vault RSA 4096 key', 'Azure Key Vault RSA-HSM 4096 key'],
      model: 'A Microsoft-managed DEK encrypts imported semantic-model data and is wrapped by the customer CMK. Power BI accesses the Key Vault key for wrap and unwrap; revoking access makes affected service data unreadable within 30 minutes.',
    },
    plaintextBoundary: 'BYOK is server-side application encryption. Power BI unwraps the DEK and processes authorized semantic-model plaintext; it does not provide field encryption or prevent all Microsoft service processing.',
    considerations: [
      'BYOK applies only to supported semantic models and imported data, not push semantic models, streaming semantic models, metrics, directly uploaded CSV files, or Excel files unless first imported through Power BI Desktop',
      'Analysis Services Live Connection is unsupported; DirectQuery and other external source data are outside the imported-at-rest BYOK boundary, while Power BI caches require separate consideration',
      'Encryption is assigned at capacity level but status is reported at semantic-model level for a workspace',
      'BYOK cannot be disabled after tenant enablement, and choosing Default removes the ability to create a future Premium capacity without BYOK',
      'Moving a BYOK workspace directly to shared capacity makes reports and semantic models inaccessible; move it first to a Premium capacity without BYOK',
      'RSA-HSM means an HSM-backed key in Azure Key Vault; the reviewed Power BI guide does not establish standalone Azure Managed HSM support',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'BYOK supplies customer revocation and wrapping-key custody, but its semantic-model and Premium-capacity scope is materially narrower than default Power BI at-rest encryption.',
      nextStep: 'Inventory imported semantic models and excluded artifacts, map workspaces to capacities, then test key rotation, status checks, recovery, and capacity-move procedures before production use.',
    },
    evidence: [
      {
        label: 'Power BI BYOK: scope, key requirements, setup, operation, and limitations',
        url: 'https://learn.microsoft.com/en-us/power-bi/enterprise/service-encryption-byok',
        claims: [
          {
            fields: ['scope', 'defaultConfiguration', 'plaintextBoundary'],
            statement: 'Power BI uses Microsoft-managed encryption by default; Premium BYOK adds application-level envelope encryption only for data at rest imported into supported semantic models, with a Microsoft-managed DEK wrapped by the CMK.',
          },
          {
            fields: ['algorithms', 'keys', 'required'],
            statement: 'The guide requires a 4096-bit RSA or RSA-HSM key in Azure Key Vault and wrap/unwrap access for the Microsoft.Azure.AnalysisServices service principal.',
          },
          {
            fields: ['scope', 'considerations'],
            statement: 'The guide excludes Analysis Services Live Connection, push and streaming semantic models, metrics, CSV uploads, and Excel files unless first imported through Power BI Desktop.',
          },
          {
            fields: ['controls', 'defaultConfiguration', 'considerations'],
            statement: 'BYOK keys are registered at tenant level, assigned per Premium capacity, and checked at semantic-model level; Activate and Default have different application behavior and Default cannot be undone.',
          },
          {
            fields: ['keys', 'controls', 'considerations'],
            statement: 'Power BI documents key rotation cmdlets, requires the current key to remain enabled during switching, and makes data unreadable within 30 minutes after key revocation.',
          },
          {
            fields: ['considerations'],
            statement: 'BYOK cannot be disabled after enablement, and moving a BYOK workspace directly to shared capacity makes its reports and semantic models inaccessible.',
          },
        ],
      },
      {
        label: 'Power BI security white paper: import, DirectQuery, caches, and processing',
        url: 'https://learn.microsoft.com/en-us/power-bi/guidance/white-paper-powerbi-security',
        claims: [
          {
            fields: ['scope', 'plaintextBoundary', 'considerations'],
            statement: 'Import mode persists source data, DirectQuery does not persist the source copy, Power BI can temporarily cache retrieved data in any mode, and active processing uses unencrypted service memory.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'The BYOK DEK algorithm and mode, RSA wrapping padding, cache coverage, metadata coverage, and detailed DEK hierarchy are not specified.',
        'The guide establishes RSA-HSM keys in Azure Key Vault but does not establish standalone Azure Managed HSM as a supported Power BI BYOK store.',
        'No tenant, Premium capacity, workspace move, key rotation, revocation, or recovery path was exercised.',
      ],
    },
  },
} satisfies Record<string, ResearchUpdate>
