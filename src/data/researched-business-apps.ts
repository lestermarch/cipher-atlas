import type { ResearchUpdate } from './types'

export const businessAppResearch = {
  'power-platform-dataverse-https': {
    summary: 'Dataverse service connections support TLS 1.3 and TLS 1.2 with a documented set of AES-GCM and AES-CBC suites. Protocol and cipher are negotiated from the mutually available options.',
    scope: 'HTTPS/TLS connections to Microsoft Dataverse services in Power Platform, including supported local clients, Exchange server synchronization, and outbound plug-in integration. This does not cover connector destinations, exported data, desktop products, or every Power Platform subservice.',
    protocols: ['HTTPS', 'TLS 1.3', 'TLS 1.2'],
    algorithms: [
      'TLS_AES_256_GCM_SHA384',
      'TLS_AES_128_GCM_SHA256',
      'TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256',
      'TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384',
      'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256',
      'TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384',
      'TLS_ECDHE_ECDSA_WITH_AES_128_CBC_SHA256',
      'TLS_ECDHE_ECDSA_WITH_AES_256_CBC_SHA384',
      'TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA256',
      'TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA384',
    ],
    preferred: 'Catalogue guidance: use a supported client that can negotiate TLS 1.3 AES-GCM or a documented TLS 1.2 AES-GCM suite, while retaining compatibility only where the workload requires it.',
    required: 'The connecting server must be TLS 1.3/1.2 capable and offer at least one documented suite. TLS 1.0, TLS 1.1, and TLS_RSA suites are deprecated for this Dataverse integration scope.',
    defaultConfiguration: 'Microsoft manages the Dataverse service TLS policy. The protocol and suite are negotiated according to availability on both client and server; the source does not establish one universal negotiated default.',
    control: 'Provider-managed',
    controls: [
      'Maintain a client or integration host that supports TLS 1.3 or TLS 1.2 and at least one documented suite',
      'Maintain the appropriate documented root certificates for the relevant commercial, US Government, or China cloud',
      'Assess TLS inspection and each non-Dataverse destination as separate connection surfaces',
    ],
    cbc: {
      status: 'Optional / policy-dependent',
      rationale: 'The documented TLS 1.2 service list contains both AES-GCM and AES-CBC suites. Support does not prove which suite a particular client connection negotiates.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not applicable',
      stores: [],
      model: 'No customer-managed TLS certificate or session-key control is documented for this provider-managed endpoint. Dataverse environment customer-managed keys protect stored data and do not control the service cipher policy.',
    },
    plaintextBoundary: 'TLS protects data to the Dataverse TLS termination point. Authorized Dataverse services can process plaintext, and any connector, export, proxy, or downstream integration creates another protection boundary.',
    considerations: [
      'Do not generalize this Dataverse cipher list to every Power Platform service or third-party connector',
      'TLS 1.3 is explicitly documented for Dataverse in this scope, while Finance and Operations documents a different TLS 1.2-only surface',
      'A supported CBC suite is not evidence that CBC was negotiated on a specific connection',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'Modern AES-GCM options are documented, but AES-CBC remains in the supported TLS 1.2 set and customers do not receive a tenant cipher allow-list control.',
      nextStep: 'Catalogue guidance: inventory actual Dataverse hostnames and client stacks, then verify negotiated protocol and suite without assuming coverage for downstream hops.',
    },
    evidence: [
      {
        label: 'Dataverse server cipher suites and TLS requirements',
        url: 'https://learn.microsoft.com/en-us/power-platform/admin/server-cipher-tls-requirements',
        claims: [
          {
            fields: ['scope', 'protocols', 'required', 'controls'],
            statement: 'Microsoft documents TLS 1.3 and TLS 1.2 requirements for local clients, outbound plug-ins, and Exchange synchronization with Dataverse, and deprecates TLS 1.0, TLS 1.1, and TLS_RSA suites.',
          },
          {
            fields: ['algorithms', 'defaultConfiguration', 'cbc', 'preferred'],
            statement: 'The service documents two TLS 1.3 AES-GCM suites and eight TLS 1.2 ECDHE suites, split between AES-GCM and AES-CBC, with negotiation based on mutual client and server availability.',
          },
          {
            fields: ['keys', 'considerations'],
            statement: 'The article publishes cloud-specific root certificate requirements and describes a provider-hosted SaaS TLS endpoint rather than a tenant cipher-policy setting.',
          },
        ],
      },
      {
        label: 'Power Platform data encryption overview',
        url: 'https://learn.microsoft.com/en-us/power-platform/admin/about-encryption',
        claims: [
          {
            fields: ['scope', 'plaintextBoundary', 'considerations'],
            statement: 'Power Platform describes TLS between user devices and Microsoft datacenters and distinguishes in-transit protection from its separate at-rest key-management controls.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'No tenant-configurable Dataverse cipher-suite allow-list or per-suite server preference is documented.',
        'The exact TLS termination topology, session-key handling, and suite negotiated by each regional endpoint were not measured.',
        'Other Power Platform subservices, connectors, exports, and integration destinations require separate transport review.',
      ],
    },
  },
  'power-platform-dataverse-at-rest': {
    summary: 'Power Platform encrypts customer data at rest with Microsoft-managed keys by default. Eligible managed Dataverse environments can use an enterprise policy that references a customer RSA key in Key Vault or Managed HSM.',
    scope: 'Customer data stored by supported services in a managed Microsoft Dataverse environment, across its heterogeneous storage services. It excludes unlisted services, connector connection settings, environment settings, selected Power Apps metadata, solution-checker output, external destinations, and exported copies.',
    protocols: [],
    algorithms: [
      'Stored-data cipher and mode not established by the reviewed documentation',
      'RSA 2048 or 3072 (Key Vault customer-managed key)',
      'RSA-HSM 2048 or 3072 (Managed HSM customer-managed key)',
    ],
    preferred: 'Catalogue guidance: retain Microsoft-managed encryption unless customer key custody is required; for CMK, use a supported RSA key, separation of duties, purge protection, expiry monitoring, and tested recovery procedures.',
    required: 'CMK enforcement requires an eligible managed environment, licensing for users in the environment, an enterprise policy in the same region, and an accessible supported key. Trial and Teams environment types cannot be added.',
    defaultConfiguration: 'All Power Platform customer data is encrypted at rest with Microsoft-managed keys by default. CMK is an explicit environment assignment to a Power Platform enterprise policy.',
    control: 'Customer-configurable',
    controls: [
      'Create or import a supported RSA key in Azure Key Vault, or create a supported RSA-HSM key in Azure Key Vault Managed HSM',
      'Enable soft delete and purge protection and grant the enterprise policy Get, Wrap Key, and Unwrap Key access',
      'Assign only eligible same-region managed environments and monitor encryption status until all storage services have applied the key',
      'Rotate with a new key version and keep the previous version available for at least 28 days',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The cited Power Platform sources do not identify the stored-data cipher mode. RSA key type, HSM custody, and at-rest encryption do not establish that CBC is used or absent.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: [
        'Azure Key Vault software RSA key',
        'Azure Key Vault Premium HSM-backed key imported through BYOK',
        'Azure Key Vault Managed HSM RSA-HSM key',
      ],
      model: 'The enterprise policy references the customer key and requires Get, Wrap Key, and Unwrap Key operations. Microsoft describes rotation as changing protection of the root encryption key while storage data remains encrypted; the detailed DEK hierarchy and wrapping padding are not published in the cited sources.',
    },
    plaintextBoundary: 'This is service-side encryption at rest. While key access is available, authorized Power Platform services process customer data in plaintext. CMK does not provide provider-blind or general field-level encryption.',
    considerations: [
      'CMK is enforced only for managed environments and requires the documented user licensing; Trial and Teams environments are excluded',
      'The enterprise policy and environment must be in the same region, and copy or restore targets must use the same CMK',
      'Revoking, deleting, disabling, expiring, or networking-blocking the key can immediately disable environments and can cause data loss',
      'Rotation is asynchronous for up to 24 hours, and the prior key version must remain available for at least 28 days for restoration',
      'A Failed or Warning status can mean some storage services still use Microsoft-managed encryption',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'CMK adds root-key custody and revocation control, but brings licensing, regional, availability, and recovery dependencies and does not remove service plaintext access.',
      nextStep: 'Catalogue guidance: confirm the service is on the current support list, validate managed-environment licensing and regional policy placement, then rehearse rotation, restore, and accidental-revocation recovery.',
    },
    evidence: [
      {
        label: 'Power Platform at-rest encryption and storage overview',
        url: 'https://learn.microsoft.com/en-us/power-platform/admin/about-encryption',
        claims: [
          {
            fields: ['scope', 'defaultConfiguration', 'plaintextBoundary'],
            statement: 'Dataverse distributes data across SQL, Blob Storage, Search, Cosmos DB, and Data Lake; Microsoft-managed encryption is the default and CMK is an optional environment control rather than client-side encryption.',
          },
        ],
      },
      {
        label: 'Power Platform customer-managed encryption key',
        url: 'https://learn.microsoft.com/en-us/power-platform/admin/customer-managed-key',
        claims: [
          {
            fields: ['scope', 'required', 'defaultConfiguration', 'considerations'],
            statement: 'The current support list and exclusions are explicit; CMK applies through same-region enterprise policies to eligible managed environments, with licensing and environment-type restrictions.',
          },
          {
            fields: ['algorithms', 'keys', 'controls', 'cbc'],
            statement: 'The guide documents RSA 2048/3072 Key Vault keys, imported HSM-protected Key Vault keys, and RSA-HSM 2048/3072 Managed HSM keys, plus Get, Wrap Key, and Unwrap Key permissions; it does not name a stored-data cipher mode or wrapping padding.',
          },
          {
            fields: ['preferred', 'plaintextBoundary', 'considerations'],
            statement: 'The guide requires soft delete and purge protection, warns that inaccessible keys disable environments, and documents 24-hour background rotation with the prior version retained for at least 28 days.',
          },
        ],
      },
      {
        label: 'Lock and unlock Dataverse environments through key access',
        url: 'https://learn.microsoft.com/en-us/power-platform/admin/cmk-lock-unlock',
        claims: [
          {
            fields: ['controls', 'plaintextBoundary', 'considerations'],
            statement: 'Revoking key access takes associated environments offline immediately; locked environments cannot be accessed, restored, or copied and are deleted after documented sandbox or production retention periods if access is not restored.',
          },
        ],
      },
      {
        label: 'Import HSM-protected keys to Key Vault',
        url: 'https://learn.microsoft.com/en-us/azure/key-vault/keys/hsm-protected-keys-byok',
        claims: [
          {
            fields: ['keys', 'controls', 'considerations'],
            statement: 'Microsoft distinguishes Key Vault Premium HSM-backed keys from Managed HSM and documents that BYOK transfers keep target key material inside FIPS-validated HSM boundaries.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'The data-encryption primitive and mode used by each Dataverse storage service are not identified in the cited Power Platform pages.',
        'The exact DEK hierarchy, RSA wrapping padding, and frequency of storage-key rotation are not published.',
        'The HSM topology differs between Premium Key Vault imported HSM-backed keys and standalone Managed HSM; no other HSM integration is inferred.',
        'Support for unlisted services and metadata remains outside this record.',
      ],
    },
  },
  'dynamics-365-dataverse-apps-at-rest': {
    summary: 'Supported Dataverse-based Dynamics 365 apps inherit environment at-rest encryption. In commercial cloud, the current CMK list explicitly includes Sales, Customer Service, and Field Service customer data, subject to Power Platform exclusions.',
    scope: 'Customer data stored in the associated Dataverse environment for Dynamics 365 Sales, Dynamics 365 Customer Service, and Dynamics 365 Field Service in commercial cloud. This record does not extend CMK to unlisted app services, connector settings, environment settings, external integrations, exports, or Finance and Operations resources.',
    protocols: [],
    algorithms: [
      'Stored-data cipher and mode not established by the reviewed documentation',
      'RSA 2048 or 3072 (Key Vault customer-managed key)',
      'RSA-HSM 2048 or 3072 (Managed HSM customer-managed key)',
    ],
    preferred: 'Catalogue guidance: treat the Dataverse environment policy as the inherited at-rest control, and verify every app-owned service or integration against the current CMK support list before claiming complete application coverage.',
    required: 'The Dynamics 365 customer data must reside in an eligible managed Dataverse environment assigned to a same-region enterprise policy, and users must meet the Power Platform CMK licensing requirements.',
    defaultConfiguration: 'Microsoft-managed at-rest keys are the Power Platform default. Supported Dynamics 365 app data inherits CMK only after the associated managed Dataverse environment is assigned to the enterprise policy.',
    control: 'Customer-configurable',
    controls: [
      'Apply the Power Platform enterprise policy to the managed Dataverse environment that hosts the supported Dynamics 365 app',
      'Validate that each app-specific service and metadata store is included rather than assuming the app label guarantees full coverage',
      'Maintain the referenced Key Vault or Managed HSM key, prior key versions, permissions, and recovery safeguards',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'Neither the Dynamics app support list nor the Power Platform CMK guide identifies the stored-data cipher mode. The separate default-column encryption feature also does not name its underlying symmetric mode.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: [
        'Azure Key Vault software RSA key',
        'Azure Key Vault Premium HSM-backed key imported through BYOK',
        'Azure Key Vault Managed HSM RSA-HSM key',
      ],
      model: 'The Dynamics 365 apps inherit the Dataverse enterprise-policy key model. The customer RSA key protects the environment root encryption key through documented wrap and unwrap permissions; detailed per-app DEK handling is not published.',
    },
    plaintextBoundary: 'Environment CMK is server-side at-rest protection. Dynamics 365 and Dataverse services can process authorized plaintext while key access is available; the control is not general customer-defined field encryption.',
    considerations: [
      'The commercial-cloud list explicitly names Sales, Customer Service, and Field Service; sovereign-cloud support lists differ',
      'The separate SQL Server cell-level encryption feature covers only a set of default sensitive columns in named customer engagement apps and cannot be generalized to arbitrary Dataverse columns',
      'Column security and access permissions are authorization controls, not evidence of cryptographic field-level protection',
      'Application add-ins, connectors, exported data, and destination services retain their own encryption boundaries',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'The shared Dataverse CMK control is reusable across supported apps, but app branding does not prove that every app-owned service or data path is covered.',
      nextStep: 'Catalogue guidance: map app data stores to the Dataverse environment, compare each service with the current CMK list, and record all exclusions and external destinations separately.',
    },
    evidence: [
      {
        label: 'Power Platform CMK support for Dynamics 365 applications',
        url: 'https://learn.microsoft.com/en-us/power-platform/admin/customer-managed-key',
        claims: [
          {
            fields: ['scope', 'required', 'defaultConfiguration', 'controls'],
            statement: 'The commercial-cloud support list explicitly includes Dynamics 365 Sales, Customer Service, and Field Service, while the enterprise-policy prerequisites and exclusions remain those of the hosting Dataverse environment.',
          },
          {
            fields: ['algorithms', 'keys', 'cbc', 'plaintextBoundary'],
            statement: 'The inherited Power Platform configuration supports software RSA, imported HSM-backed Key Vault, and Managed HSM RSA-HSM keys with wrap and unwrap permissions, but does not document the app storage cipher mode or make the service provider-blind.',
          },
          {
            fields: ['preferred', 'considerations'],
            statement: 'The page distinguishes listed supported customer data from excluded settings, metadata, and unlisted services, so application-wide coverage must not be inferred from environment CMK.',
          },
        ],
      },
      {
        label: 'Dynamics 365 customer engagement default-column encryption',
        url: 'https://learn.microsoft.com/en-us/power-platform/admin/data-encryption',
        claims: [
          {
            fields: ['scope', 'controls', 'considerations'],
            statement: 'Microsoft documents SQL Server cell-level encryption only for a set of default sensitive columns in named customer engagement apps, with an organization passphrase setting; it is not documented as arbitrary customer-defined Dataverse column encryption.',
          },
        ],
      },
      {
        label: 'Import HSM-protected keys to Key Vault',
        url: 'https://learn.microsoft.com/en-us/azure/key-vault/keys/hsm-protected-keys-byok',
        claims: [
          {
            fields: ['keys', 'considerations'],
            statement: 'Key Vault Premium and Managed HSM are separate HSM destinations for supported imported key material; the shared Dataverse CMK workflow must not collapse them into one topology.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'The per-storage-service cipher mode and per-app DEK hierarchy are not documented.',
        'The complete set of app-owned stores and regional or sovereign-cloud differences requires app-by-app validation.',
        'The default sensitive-column feature does not publish its cipher, mode, key derivation, or a supported arbitrary-column extension model.',
        'No field-level record is created because the reviewed evidence does not establish general customer-selected Dataverse field encryption.',
      ],
    },
  },
  'dynamics-365-finops-at-rest': {
    summary: 'Finance and Operations encrypts SQL data with TDE and Azure Storage data with service-managed encryption by default. Power Platform-integrated environments can apply CMK to documented environment-specific resources, subject to app and add-in exclusions.',
    scope: 'Environment-specific SQL databases and Azure storage accounts for eligible Dynamics 365 Finance and Operations environments integrated with Power Platform. The documented support table covers Finance, Supply Chain Management, Finance and Operations-provisioned Human Resources, and Commerce with stated exclusions; it excludes cloud-hosted environments, Lifecycle Services metadata, and unsupported or cross-geo components.',
    protocols: [],
    algorithms: [
      'Stored-data cipher and mode not established by the reviewed documentation',
      'RSA 2048 or 3072 (Key Vault customer-managed key)',
      'RSA-HSM 2048 or 3072 (Managed HSM customer-managed key)',
    ],
    preferred: 'Catalogue guidance: use the default service-managed encryption unless customer key custody is required, then enable Power Platform integration and validate every app, add-in, storage resource, and geo against the current CMK support table.',
    required: 'CMK requires Power Platform integration, regional feature availability, an eligible managed environment and licensing, and assignment to a Power Platform enterprise policy with an accessible supported key. Finance and Operations environments without integration remain on Microsoft-managed keys.',
    defaultConfiguration: 'All Finance and Operations instances use SQL Server TDE and Azure Storage encryption with service-managed keys. CMK is optional and is applied through a Power Platform enterprise policy.',
    control: 'Customer-configurable',
    controls: [
      'Enable Power Platform integration before applying the CMK enterprise policy',
      'Use the Power Platform enterprise-policy workflow with a supported Key Vault or Managed HSM RSA key',
      'Validate the Finance and Operations app, add-in, geo, and every environment-specific resource against the current support table',
      'Preserve key access and prior key versions and test the downtime, restore, and revocation procedures',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The Finance and Operations source names TDE and Azure Storage encryption but not their cipher modes in this product scope. RSA/HSM CMK support does not establish CBC use or absence.',
    },
    keys: {
      cmk: 'Supported',
      hsm: 'Supported',
      stores: [
        'Azure Key Vault software RSA key',
        'Azure Key Vault Premium HSM-backed key imported through BYOK',
        'Azure Key Vault Managed HSM RSA-HSM key',
      ],
      model: 'Finance and Operations CMK delegates to the Power Platform enterprise-policy model. The customer RSA key supplies root/wrapping-key control for environment-specific resources; the exact SQL and storage DEK hierarchy and wrapping padding are not specified in the Finance and Operations page.',
    },
    plaintextBoundary: 'TDE, Azure Storage encryption, and CMK are transparent service-side at-rest controls. Authorized Finance and Operations services process plaintext, and external add-ins, exports, and destinations need their own protection.',
    considerations: [
      'The feature is gradually rolled out by region and applies only to Power Platform-integrated environments',
      'Cloud-hosted environments in customer-managed subscriptions are outside this CMK enforcement path',
      'Commerce excludes e-commerce CMS and recommendations and has cross-geo component limitations; Lifecycle Services metadata is excluded',
      'The source lists stand-alone Human Resources, selected RCS-backed resources, and Demand planning as unsupported or partially supported',
      'Integrating an existing Power Platform environment that already has CMK enabled is documented as unsupported in the setup sequence',
      'The separate X++ Global::editEncryptedField and Global::editEncryptedStringField APIs use an environment-specific certificate; this CMK record does not establish their algorithm or HSM-backed field-encryption support',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'CMK can cover core environment-specific SQL and storage resources, but support is neither universal across Finance and Operations apps nor a field-level or provider-blind control.',
      nextStep: 'Catalogue guidance: verify Power Platform integration, region, licensing, app and add-in eligibility, then document excluded Lifecycle Services, Commerce, RCS, cross-geo, and external data paths.',
    },
    evidence: [
      {
        label: 'Finance and Operations encryption at rest',
        url: 'https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/encryption',
        claims: [
          {
            fields: ['scope', 'defaultConfiguration', 'plaintextBoundary', 'cbc'],
            statement: 'All instances use SQL Server TDE and Azure Storage encryption with service-managed keys for transparent encryption at rest; the article does not identify the stored-data cipher modes.',
          },
        ],
      },
      {
        label: 'Finance and Operations customer-managed keys',
        url: 'https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/customer-managed-keys',
        claims: [
          {
            fields: ['scope', 'required', 'controls', 'considerations'],
            statement: 'CMK applies through Power Platform integration to environment-specific SQL and storage resources, with documented regional rollout, app, add-in, Commerce, Human Resources, Lifecycle Services, RCS, Demand planning, and cloud-hosted-environment limitations.',
          },
          {
            fields: ['defaultConfiguration', 'preferred'],
            statement: 'Environments without Power Platform integration continue using Microsoft-managed keys, while eligible integrated environments follow the Power Platform enterprise-policy workflow.',
          },
        ],
      },
      {
        label: 'Power Platform enterprise-policy key requirements',
        url: 'https://learn.microsoft.com/en-us/power-platform/admin/customer-managed-key',
        claims: [
          {
            fields: ['algorithms', 'keys', 'controls', 'plaintextBoundary'],
            statement: 'The delegated CMK workflow supports RSA 2048/3072 Key Vault keys, imported HSM-protected keys, and RSA-HSM 2048/3072 Managed HSM keys with Get, Wrap Key, and Unwrap Key access; it remains service-side encryption.',
          },
          {
            fields: ['required', 'considerations'],
            statement: 'The Power Platform policy adds managed-environment licensing, regional placement, key availability, rotation, and recovery constraints.',
          },
        ],
      },
      {
        label: 'Import HSM-protected keys to Key Vault',
        url: 'https://learn.microsoft.com/en-us/azure/key-vault/keys/hsm-protected-keys-byok',
        claims: [
          {
            fields: ['keys', 'considerations'],
            statement: 'The Key Vault guidance distinguishes Premium-vault HSM-backed keys from the standalone Managed HSM service and documents the protected BYOK transfer boundary.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'The SQL TDE and Azure Storage data cipher modes are not stated in the Finance and Operations product page.',
        'The Finance and Operations-specific DEK hierarchy, RSA wrapping padding, and rotation propagation are not published.',
        'Some support-table text still refers to expected future dates; current availability of formerly excluded RCS and Commerce components requires service confirmation.',
        'No deployed environment, region, add-in, or cross-geo Commerce topology was tested.',
      ],
    },
  },
  'dynamics-365-finops-https': {
    summary: 'Finance and Operations public endpoints support only TLS 1.2 and publish eight ECDHE AES suites: four AES-GCM and four AES-CBC.',
    scope: 'Connections between customer devices and public Microsoft datacenter endpoints for Dynamics 365 Finance and Operations apps. Internal service hops, Dataverse endpoints, add-ins, cloud-hosted development environments, exports, and third-party destinations are separate surfaces.',
    protocols: ['HTTPS', 'TLS 1.2'],
    algorithms: [
      'TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384',
      'TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256',
      'TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384',
      'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256',
      'TLS_ECDHE_ECDSA_WITH_AES_256_CBC_SHA384',
      'TLS_ECDHE_ECDSA_WITH_AES_128_CBC_SHA256',
      'TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA384',
      'TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA256',
    ],
    preferred: 'Catalogue guidance: use a compatible client that can negotiate one of the documented ECDHE AES-GCM suites, while recognizing that the provider-published suite set also includes AES-CBC.',
    required: 'Finance and Operations public endpoints support TLS 1.2 only; TLS 1.0 and TLS 1.1 are not supported. A client must negotiate one of the eight documented suites.',
    defaultConfiguration: 'Microsoft manages the public endpoint TLS policy. The source publishes supported protocols and suites but does not state one universal default or preference order.',
    control: 'Provider-managed',
    controls: [
      'Maintain clients, proxies, and integration hosts that support TLS 1.2 and at least one documented ECDHE suite',
      'Validate any TLS inspection endpoint and each downstream integration separately',
      'Do not apply the Dataverse TLS 1.3 statement to this Finance and Operations endpoint surface',
    ],
    cbc: {
      status: 'Optional / policy-dependent',
      rationale: 'Four AES-CBC suites and four AES-GCM suites are explicitly supported. The source does not establish which suite is negotiated for an individual connection.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not applicable',
      stores: [],
      model: 'No customer-managed TLS certificate or session-key control is documented for this provider-managed endpoint. Finance and Operations at-rest CMK does not control HTTPS cipher suites or session keys.',
    },
    plaintextBoundary: 'TLS protects the customer-to-Microsoft connection until service termination. Authorized services process plaintext, and any export, add-in, proxy, or third-party destination creates another encryption boundary.',
    considerations: [
      'The product page explicitly says only TLS 1.2, so a common TLS 1.3 claim across Dynamics 365 would be unsafe',
      'Supported AES-CBC does not prove that a particular connection negotiated CBC',
      'At-rest CMK and the X++ encryption API are separate from this transport policy',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'The service supports forward-secret ECDHE AES-GCM options but also publishes AES-CBC options and offers no documented tenant cipher allow-list.',
      nextStep: 'Catalogue guidance: inventory Finance and Operations endpoints and client stacks, prefer compatible GCM negotiation, and assess every non-Microsoft destination as a separate hop.',
    },
    evidence: [
      {
        label: 'Finance and Operations encryption in transit',
        url: 'https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/encryption',
        claims: [
          {
            fields: ['scope', 'protocols', 'required', 'controls'],
            statement: 'Microsoft states that customer-to-datacenter public endpoints use TLS 1.2 only and that TLS 1.0 and TLS 1.1 are unsupported.',
          },
          {
            fields: ['algorithms', 'cbc', 'defaultConfiguration', 'preferred'],
            statement: 'The product page publishes four ECDHE AES-GCM and four ECDHE AES-CBC suites without a universal default or preference order.',
          },
          {
            fields: ['keys', 'plaintextBoundary', 'considerations'],
            statement: 'The page separates public-endpoint TLS from TDE, Azure Storage encryption, and the optional application encryption API.',
          },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'No server preference order, per-region endpoint variation, or tenant cipher-suite control is documented.',
        'The exact service TLS termination topology and negotiated suites were not measured.',
        'Internal service hops, Dataverse integration, add-ins, proxies, and third-party destinations remain outside this record.',
      ],
    },
  },
} satisfies Record<string, ResearchUpdate>
