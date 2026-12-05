import type { Surface } from './types'
import { documentationBySurface } from './documentation.ts'
import { pqcBySurface } from './researched-pqc.ts'
import { analyticsResearch } from './researched-analytics.ts'
import { businessAppResearch } from './researched-business-apps.ts'
import { platformResearch } from './researched-platform.ts'
import { storageResearch } from './researched-storage.ts'
import { transportResearch } from './researched-transport.ts'

const research = { ...platformResearch, ...storageResearch, ...transportResearch, ...businessAppResearch, ...analyticsResearch }

type Identity = Pick<Surface, 'product' | 'name' | 'category' | 'layer' | 'granularity'>
  & { id: keyof typeof research }

const identities = [
  {
    id: 'front-door-client-ingress', product: 'Azure Front Door',
    name: 'Client HTTPS / TLSv1.2_2023', category: 'Networking',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'front-door-origin-connection', product: 'Azure Front Door',
    name: 'Edge-to-origin HTTPS', category: 'Networking',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'application-gateway-listener', product: 'Azure Application Gateway',
    name: 'HTTPS listener / AppGwSslPolicy20220101S', category: 'Networking',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'app-service-https', product: 'Azure App Service',
    name: 'Application HTTPS ingress', category: 'Compute',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'blob-https', product: 'Azure Blob Storage',
    name: 'Blob HTTPS data endpoint', category: 'Storage',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'blob-server-side-at-rest', product: 'Azure Blob Storage',
    name: 'Server-side blob encryption', category: 'Storage',
    layer: 'At rest', granularity: 'Object / blob',
  },
  {
    id: 'blob-client-side-v2', product: 'Azure Blob Storage',
    name: 'Client-side encryption v2', category: 'Storage',
    layer: 'Client-side', granularity: 'Object / blob',
  },
  {
    id: 'azure-files-smb', product: 'Azure Files',
    name: 'SMB session encryption', category: 'Storage',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'azure-files-at-rest', product: 'Azure Files',
    name: 'File-share server-side encryption', category: 'Storage',
    layer: 'At rest', granularity: 'Volume / file system',
  },
  {
    id: 'netapp-volume-cmk', product: 'Azure NetApp Files',
    name: 'Volume encryption with CMK', category: 'Storage',
    layer: 'At rest', granularity: 'Volume / file system',
  },
  {
    id: 'azure-sql-tde', product: 'Azure SQL Database',
    name: 'Transparent Data Encryption', category: 'Databases',
    layer: 'At rest', granularity: 'Database',
  },
  {
    id: 'azure-sql-always-encrypted', product: 'Azure SQL Database',
    name: 'Always Encrypted columns', category: 'Databases',
    layer: 'Client-side', granularity: 'Field / property',
  },
  {
    id: 'cosmos-client-always-encrypted', product: 'Azure Cosmos DB',
    name: 'Client-side Always Encrypted properties', category: 'Databases',
    layer: 'Client-side', granularity: 'Field / property',
  },
  {
    id: 'cosmos-server-side-at-rest', product: 'Azure Cosmos DB',
    name: 'Account server-side encryption', category: 'Databases',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'microsoft-365-https', product: 'Microsoft 365',
    name: 'User HTTPS service access', category: 'Microsoft 365',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'purview-document-encryption', product: 'Microsoft Purview',
    name: 'Sensitivity-label document encryption', category: 'Microsoft 365',
    layer: 'Client-side', granularity: 'Document',
  },
  {
    id: 'windows-schannel-tls', product: 'Windows Schannel',
    name: 'Schannel application TLS sessions', category: 'Platform',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'managed-hsm-key-wrapping', product: 'Azure Managed HSM',
    name: 'HSM-protected wrapping keys', category: 'Platform',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'managed-disks-server-encryption', product: 'Azure Managed Disks',
    name: 'Disk server-side encryption', category: 'Compute',
    layer: 'At rest', granularity: 'Volume / file system',
  },
  {
    id: 'service-bus-transport', product: 'Azure Service Bus',
    name: 'Client-to-broker secure transport', category: 'Platform',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'backup-vaulted-data-at-rest', product: 'Azure Backup',
    name: 'Vaulted backup at-rest encryption', category: 'Storage',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'api-management-gateway-tls', product: 'Azure API Management',
    name: 'Gateway inbound HTTPS', category: 'Networking',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'power-platform-dataverse-https', product: 'Power Platform',
    name: 'Dataverse service TLS connections', category: 'Business applications',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'power-platform-dataverse-at-rest', product: 'Power Platform',
    name: 'Dataverse environment encryption', category: 'Business applications',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'dynamics-365-dataverse-apps-at-rest', product: 'Dynamics 365',
    name: 'Dataverse-based application data at rest', category: 'Business applications',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'dynamics-365-finops-at-rest', product: 'Dynamics 365',
    name: 'Finance and Operations environment encryption', category: 'Business applications',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'dynamics-365-finops-https', product: 'Dynamics 365',
    name: 'Finance and Operations public HTTPS', category: 'Business applications',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'fabric-service-https', product: 'Microsoft Fabric',
    name: 'Service HTTPS ingress', category: 'Analytics',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'fabric-onelake-at-rest', product: 'Microsoft Fabric',
    name: 'OneLake default at-rest encryption', category: 'Analytics',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'fabric-workspace-cmk', product: 'Microsoft Fabric',
    name: 'Workspace customer-managed keys', category: 'Analytics',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'power-bi-service-https', product: 'Power BI',
    name: 'Cloud service HTTPS ingress', category: 'Analytics',
    layer: 'In transit', granularity: 'Connection',
  },
  {
    id: 'power-bi-persisted-data-at-rest', product: 'Power BI',
    name: 'Persisted service data encryption', category: 'Analytics',
    layer: 'At rest', granularity: 'Account / service',
  },
  {
    id: 'power-bi-semantic-model-byok', product: 'Power BI',
    name: 'Imported semantic-model BYOK', category: 'Analytics',
    layer: 'At rest', granularity: 'Account / service',
  },
] satisfies Identity[]

export const surfaces: Surface[] = identities.map((identity) => ({
  ...identity,
  ...research[identity.id],
  documentation: documentationBySurface[identity.id],
  pqc: pqcBySurface[identity.id],
  verification: {
    status: 'Source-reviewed',
    reviewedOn: '2026-09-09',
    nextReview: '2026-12-08',
    owner: 'AI-assisted documentation review; human sign-off pending',
  },
}))
