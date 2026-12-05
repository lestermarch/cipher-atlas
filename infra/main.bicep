targetScope = 'subscription'

@description('Unique deployment environment name.')
@minLength(1)
@maxLength(20)
param environmentName string

@description('Primary Azure region.')
param location string

var suffix = take(uniqueString(subscription().id, environmentName, location), 8)
var tags = {
  'azd-env-name': environmentName
  application: 'cipher-atlas'
  purpose: 'public-research-preview'
}

resource rg 'Microsoft.Resources/resourceGroups@2025-04-01' = {
  name: 'rg-${environmentName}-${suffix}'
  location: location
  tags: tags
}

module shared './modules/shared.bicep' = {
  name: 'cipher-atlas-shared'
  scope: rg
  params: {
    name: environmentName
    suffix: suffix
    location: location
    tags: tags
  }
}

output AZURE_RESOURCE_GROUP string = rg.name
output AZURE_CONTAINER_REGISTRY_NAME string = shared.outputs.registryName
output AZURE_CONTAINER_REGISTRY_ENDPOINT string = shared.outputs.registryEndpoint
output AZURE_CONTAINER_ENVIRONMENT_NAME string = shared.outputs.environmentName
output AZURE_CONTAINER_ENVIRONMENT_ID string = shared.outputs.environmentId
output AZURE_LOG_ANALYTICS_WORKSPACE_ID string = shared.outputs.workspaceId
output SERVICE_WEB_IDENTITY_ID string = shared.outputs.identityId
output SERVICE_WEB_NAME string = 'ca-${environmentName}-${suffix}'
