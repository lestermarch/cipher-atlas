import type { DocumentationLink, SurfaceDocumentation } from './types'

const reviewed = (title: string, url: string): DocumentationLink => ({
  title,
  url,
  checkedOn: '2026-09-09',
})

export const businessAppDocumentation = {
  'power-platform-dataverse-https': {
    reference: reviewed('Dataverse server cipher suites and TLS requirements', 'https://learn.microsoft.com/en-us/power-platform/admin/server-cipher-tls-requirements'),
    configurationNote: 'Provider-managed Dataverse TLS policy. The page specifies client compatibility and root certificates, not a tenant cipher-suite allow-list.',
  },
  'power-platform-dataverse-at-rest': {
    reference: reviewed('Power Platform data encryption overview', 'https://learn.microsoft.com/en-us/power-platform/admin/about-encryption'),
    configuration: reviewed('Manage a Power Platform customer-managed encryption key', 'https://learn.microsoft.com/en-us/power-platform/admin/customer-managed-key'),
    configurationNote: 'The enterprise-policy workflow is a real customer setting for eligible same-region managed environments. It distinguishes Key Vault software keys, imported HSM-backed Key Vault keys, and standalone Managed HSM keys.',
  },
  'dynamics-365-dataverse-apps-at-rest': {
    reference: reviewed('Power Platform CMK support for Dynamics 365 apps', 'https://learn.microsoft.com/en-us/power-platform/admin/customer-managed-key'),
    configuration: reviewed('Manage a Power Platform customer-managed encryption key', 'https://learn.microsoft.com/en-us/power-platform/admin/customer-managed-key'),
    configurationNote: 'Apply the policy to the managed Dataverse environment only after verifying that the Dynamics 365 app and every app-owned service appear in the current support scope.',
  },
  'dynamics-365-finops-at-rest': {
    reference: reviewed('Encryption in Finance and Operations apps', 'https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/encryption'),
    configuration: reviewed('Use customer-managed keys for Finance and Operations data at rest', 'https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/customer-managed-keys'),
    configurationNote: 'CMK requires Power Platform integration and then uses the Power Platform enterprise-policy workflow. Review the app, add-in, geo, cloud-hosted, Lifecycle Services, and Commerce exclusions before assignment.',
  },
  'dynamics-365-finops-https': {
    reference: reviewed('Finance and Operations TLS versions and cipher suites', 'https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/encryption'),
    configurationNote: 'Provider-managed public endpoint TLS policy. The page publishes a TLS 1.2-only supported suite set but no tenant cipher-suite control or preference order.',
  },
} satisfies Record<string, SurfaceDocumentation>
