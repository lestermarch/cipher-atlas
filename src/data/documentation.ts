import type { DocumentationLink, SurfaceDocumentation } from './types'
import { analyticsDocumentation } from './documentation-analytics.ts'
import { businessAppDocumentation } from './documentation-business-apps.ts'

const reviewed = (title: string, url: string): DocumentationLink => ({
  title,
  url,
  checkedOn: '2026-09-09',
})

export const documentationBySurface = {
  ...analyticsDocumentation,
  ...businessAppDocumentation,
  'blob-https': {
    reference: reviewed('Storage minimum TLS requirements and controls', 'https://learn.microsoft.com/en-us/azure/storage/common/transport-layer-security-configure-minimum-version'),
    configuration: reviewed('Configure the minimum TLS version for a storage account', 'https://learn.microsoft.com/en-us/azure/storage/common/transport-layer-security-configure-minimum-version'),
    configurationNote: 'Minimum TLS version and secure transfer are separate controls. A minimum TLS setting is not a custom cipher-suite allow-list.',
  },
  'blob-server-side-at-rest': {
    reference: reviewed('Azure Storage encryption for data at rest', 'https://learn.microsoft.com/en-us/azure/storage/common/storage-service-encryption'),
    configuration: reviewed('Configure customer-managed keys for an existing storage account', 'https://learn.microsoft.com/en-us/azure/storage/common/customer-managed-keys-configure-existing-account?tabs=azure-portal'),
    configurationNote: 'This workflow uses an existing account and a same-tenant Key Vault. It links to separate new-account and Managed HSM guidance. Account encryption is not client-side or field-level protection.',
  },
  'blob-client-side-v2': {
    reference: reviewed('Blob client-side encryption versions and migration', 'https://learn.microsoft.com/en-us/azure/storage/blobs/client-side-encryption'),
    configuration: reviewed('Encrypt and decrypt blobs using Azure Key Vault', 'https://learn.microsoft.com/en-us/azure/storage/blobs/storage-encrypt-decrypt-blobs-key-vault'),
    configurationNote: 'The setup tutorial is .NET-focused. Confirm the SDK version and v2 format; older v1 CBC content requires a migration assessment.',
  },
  'azure-files-smb': {
    reference: reviewed('Secure Azure Files: transport and storage boundaries', 'https://learn.microsoft.com/en-us/azure/storage/files/secure-files'),
    configuration: reviewed('Configure SMB protocol and encryption settings', 'https://learn.microsoft.com/en-us/azure/storage/files/files-smb-protocol#smb-protocol-settings'),
    configurationNote: 'SMB encryption, authentication and Kerberos ticket settings are distinct. Restricting supported options can exclude older clients.',
  },
  'azure-files-at-rest': {
    reference: reviewed('Storage account customer-managed encryption keys', 'https://learn.microsoft.com/en-us/azure/storage/common/customer-managed-keys-overview'),
    configuration: reviewed('Configure customer-managed keys for Azure Files', 'https://learn.microsoft.com/en-us/azure/storage/files/customer-managed-keys'),
    configurationNote: 'This guide targets classic shares on Microsoft.Storage, not the separate Microsoft.FileShares resource provider. At-rest CMKs do not change SMB session ciphers.',
  },
  'netapp-volume-cmk': {
    reference: reviewed('NetApp Files customer-managed volume-encryption keys', 'https://learn.microsoft.com/en-us/azure/azure-netapp-files/configure-customer-managed-keys'),
    configuration: reviewed('Configure customer-managed keys for NetApp Files', 'https://learn.microsoft.com/en-us/azure/azure-netapp-files/configure-customer-managed-keys'),
    configurationNote: 'Review key-vault, identity and private-endpoint prerequisites and recovery restrictions. Volume key management does not select the SMB or NFS transport cipher.',
  },
  'azure-sql-tde': {
    reference: reviewed('Azure SQL customer-managed TDE overview', 'https://learn.microsoft.com/en-us/azure/azure-sql/database/transparent-data-encryption-byok-overview?view=azuresql'),
    configuration: reviewed('Enable TDE with a customer-managed key', 'https://learn.microsoft.com/en-us/azure/azure-sql/database/transparent-data-encryption-byok-configure?view=azuresql'),
    configurationNote: 'The guide covers protector setup and key permissions. Azure SQL Database supports symmetric AES keys in Key Vault Premium or Managed HSM; Azure SQL Managed Instance requires RSA. Check recovery and rotation before changing key types.',
  },
  'azure-sql-always-encrypted': {
    reference: reviewed('Always Encrypted key management', 'https://learn.microsoft.com/en-us/sql/relational-databases/security/encryption/overview-of-key-management-for-always-encrypted?view=sql-server-ver17'),
    configuration: reviewed('Configure column encryption with the Always Encrypted wizard', 'https://learn.microsoft.com/en-us/sql/relational-databases/security/encryption/always-encrypted-wizard?view=sql-server-ver17'),
    configurationNote: 'Confirm the database, driver, key-store provider and enclave mode. Column encryption is separate from TDE and can limit query operations.',
  },
  'cosmos-client-always-encrypted': {
    reference: reviewed('Cosmos DB client-side Always Encrypted', 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-always-encrypted'),
    configuration: reviewed('Configure client-side encryption and encrypted properties', 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-always-encrypted'),
    configurationNote: 'This is the NoSQL client-side property-encryption feature. Its SDK, property-path and query restrictions differ from account-level CMK encryption.',
  },
  'cosmos-server-side-at-rest': {
    reference: reviewed('Cosmos DB customer-managed encryption keys', 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-setup-customer-managed-keys'),
    configuration: reviewed('Configure Cosmos DB customer-managed keys', 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-setup-customer-managed-keys'),
    configurationNote: 'Follow the account and API-specific prerequisites. Existing-account enablement has separate instructions; account CMKs do not hide document plaintext from the database service.',
  },
  'backup-vaulted-data-at-rest': {
    reference: reviewed('Azure Backup encryption using customer-managed keys', 'https://learn.microsoft.com/en-us/azure/backup/encryption-at-rest-with-cmk'),
    configuration: reviewed('Configure Recovery Services vault customer-managed keys', 'https://learn.microsoft.com/en-us/azure/backup/encryption-at-rest-with-cmk'),
    configurationNote: 'Recovery Services vault workflow only. Check protection-state and workload restrictions before enabling CMK; do not apply this guide to every Backup vault type.',
  },
  'front-door-client-ingress': {
    reference: reviewed('Front Door TLS policies and supported cipher suites', 'https://learn.microsoft.com/en-us/azure/frontdoor/tls-policy'),
    configuration: reviewed('Configure a Front Door TLS policy in the Azure portal', 'https://learn.microsoft.com/en-us/azure/frontdoor/tls-policy#configure-a-tls-policy'),
    configurationNote: 'Standard/Premium custom-domain policies. The guide covers predefined and custom TLS policies; origin TLS is a separate surface.',
  },
  'front-door-origin-connection': {
    reference: reviewed('End-to-end TLS and origin certificate validation', 'https://learn.microsoft.com/en-us/azure/frontdoor/end-to-end-tls'),
    configuration: reviewed('Configure a route and its HTTPS forwarding protocol', 'https://learn.microsoft.com/en-us/azure/frontdoor/standard-premium/how-to-configure-route#add-a-route'),
    configurationNote: 'Use the route forwarding-protocol setting for the origin hop. Do not infer origin protection from the client-facing TLS policy.',
  },
  'application-gateway-listener': {
    reference: reviewed('Application Gateway TLS policy overview', 'https://learn.microsoft.com/en-us/azure/application-gateway/application-gateway-ssl-policy-overview'),
    configuration: reviewed('Configure TLS versions and cipher suites with PowerShell', 'https://learn.microsoft.com/en-us/azure/application-gateway/application-gateway-configure-ssl-policy-powershell'),
    configurationNote: 'Check gateway SKU, listener profile and policy generation. The PowerShell guide covers predefined and custom policies and their prerequisites.',
  },
  'app-service-https': {
    reference: reviewed('App Service TLS versions and minimum cipher-suite controls', 'https://learn.microsoft.com/en-us/azure/app-service/overview-tls'),
    configuration: reviewed('Configure HTTPS-only and minimum TLS in general settings', 'https://learn.microsoft.com/en-us/azure/app-service/configure-common#configure-general-settings'),
    configurationNote: 'The configuration guide covers HTTPS-only and minimum TLS. The reference explains minimum cipher-suite controls and tier restrictions; SCM settings require separate attention.',
  },
  'microsoft-365-https': {
    reference: reviewed('Microsoft 365 encryption standards and TLS cipher suites', 'https://learn.microsoft.com/en-us/purview/technical-reference-details-about-encryption'),
    configurationNote: 'Provider-managed HTTPS cipher policy: no tenant-wide cipher configuration guide is offered here. Content-encryption setup is a different surface.',
  },
  'purview-document-encryption': {
    reference: reviewed('Sensitivity-label encryption and its access-control model', 'https://learn.microsoft.com/en-us/purview/encryption-sensitivity-labels'),
    configuration: reviewed('Configure a sensitivity label to apply encryption', 'https://learn.microsoft.com/en-us/purview/encryption-sensitivity-labels#how-to-configure-a-label-for-encryption'),
    configurationNote: 'Check Rights Management activation, label scope, licensing and supported applications. Label encryption is not Microsoft 365 at-rest Customer Key.',
  },
  'windows-schannel-tls': {
    reference: reviewed('Manage TLS and Schannel cipher-suite policy', 'https://learn.microsoft.com/en-us/windows-server/security/tls/manage-tls'),
    configuration: reviewed('Configure the TLS cipher-suite order with Group Policy', 'https://learn.microsoft.com/en-us/windows-server/security/tls/manage-tls#configure-tls-cipher-suite-order-by-using-group-policy'),
    configurationNote: 'Applies to applications using Schannel, not every TLS library installed on Windows. Cipher-suite policy depends on OS support; the guide explains restart requirements and list limits.',
  },
  'managed-hsm-key-wrapping': {
    reference: reviewed('Managed HSM key types, algorithms and operations', 'https://learn.microsoft.com/en-us/azure/key-vault/managed-hsm/about-keys-details'),
    configuration: reviewed('Create an HSM key and select permitted operations', 'https://learn.microsoft.com/en-us/azure/key-vault/managed-hsm/key-management#create-an-hsm-key'),
    configurationNote: 'This configures HSM keys, not encryption for a consuming service. Service integration, permitted key operations and DEK handling remain separate requirements.',
  },
  'service-bus-transport': {
    reference: reviewed('Service Bus minimum TLS requirements and client behaviour', 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/transport-layer-security-configure-minimum-version'),
    configuration: reviewed('Set the namespace minimum TLS version in the Azure portal', 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/transport-layer-security-configure-minimum-version#specify-the-minimum-tls-version-in-the-azure-portal'),
    configurationNote: 'Minimum protocol version is a namespace control, not a custom cipher allow-list. Assess the SDK transport and client stack separately.',
  },
  'api-management-gateway-tls': {
    reference: reviewed('API Management protocols, ciphers and tier restrictions', 'https://learn.microsoft.com/en-us/azure/api-management/api-management-howto-manage-protocols-ciphers'),
    configuration: reviewed('Manage TLS protocols and cipher suites', 'https://learn.microsoft.com/en-us/azure/api-management/api-management-howto-manage-protocols-ciphers#how-to-manage-tls-protocols-and-cipher-suites'),
    configurationNote: 'Cipher configuration is unavailable in some tiers and workspace gateways. The guide distinguishes client-side and backend TLS and links to self-hosted gateway guidance.',
  },
  'managed-disks-server-encryption': {
    reference: reviewed('Managed disk server-side encryption and key management', 'https://learn.microsoft.com/en-us/azure/virtual-machines/disk-encryption'),
    configuration: reviewed('Enable disk customer-managed keys in the Azure portal', 'https://learn.microsoft.com/en-us/azure/virtual-machines/disks-enable-customer-managed-keys-portal'),
    configurationNote: 'The portal guide covers Key Vault and disk encryption sets, including key-store permissions, purge protection and region restrictions. Review Managed HSM integration separately.',
  },
} satisfies Record<string, SurfaceDocumentation>
