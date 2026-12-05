import type { DocumentationLink, SurfaceDocumentation } from './types'

const reviewed = (title: string, url: string): DocumentationLink => ({
  title,
  url,
  checkedOn: '2026-09-09',
})

export const analyticsDocumentation = {
  'fabric-service-https': {
    reference: reviewed('Microsoft Fabric security fundamentals', 'https://learn.microsoft.com/en-us/fabric/security/security-fundamentals'),
    configurationNote: 'Fabric service TLS is provider-managed. The source documents required protocol versions but no tenant cipher-suite selector; assess external data-source and gateway hops separately.',
  },
  'fabric-onelake-at-rest': {
    reference: reviewed('Data security in OneLake', 'https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security'),
    configurationNote: 'Default Microsoft-managed encryption is automatic. Workspace CMK is a separate optional envelope-encryption control with narrower item and capacity boundaries.',
  },
  'fabric-workspace-cmk': {
    reference: reviewed('Customer-managed keys for Fabric workspaces', 'https://learn.microsoft.com/en-us/fabric/security/workspace-customer-managed-keys'),
    configuration: reviewed('Configure customer-managed keys for a Fabric workspace', 'https://learn.microsoft.com/en-us/fabric/security/workspace-customer-managed-keys#configure-encryption-with-customer-managed-keys-for-your-workspace'),
    configurationNote: 'Review supported items, metadata and cache exclusions, F-SKU and trial restrictions, key-size exceptions, preview-qualified cases, identity permissions, and rotation or revocation effects before enabling the workspace setting.',
  },
  'power-bi-service-https': {
    reference: reviewed('Power BI security white paper', 'https://learn.microsoft.com/en-us/power-bi/guidance/white-paper-powerbi-security'),
    configurationNote: 'Power BI cloud HTTPS is provider-managed. TLS 1.2-or-later enforcement does not document a tenant cipher control or prove CBC absence; gateways and data-source connections are separate hops.',
  },
  'power-bi-persisted-data-at-rest': {
    reference: reviewed('Power BI security white paper: data handling', 'https://learn.microsoft.com/en-us/power-bi/guidance/white-paper-powerbi-security#data-handling'),
    configurationNote: 'Default encryption covers persisted service data, but Import, DirectQuery, Live Connect, Composite, streaming, temporary caches, processing memory, metadata, and exports have different boundaries.',
  },
  'power-bi-semantic-model-byok': {
    reference: reviewed('Bring your own encryption keys for Power BI', 'https://learn.microsoft.com/en-us/power-bi/enterprise/service-encryption-byok'),
    configuration: reviewed('Configure Azure Key Vault and enable Power BI BYOK', 'https://learn.microsoft.com/en-us/power-bi/enterprise/service-encryption-byok#configure-azure-key-vault'),
    configurationNote: 'Power BI Premium BYOK applies to supported imported semantic-model data, not every artifact or source. Validate RSA or RSA-HSM 4096 requirements, service-principal access, capacity assignment, unsupported models, rotation, revocation, and workspace moves.',
  },
} satisfies Record<string, SurfaceDocumentation>
