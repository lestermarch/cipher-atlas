targetScope = 'resourceGroup'

param name string
param suffix string
param location string
param tags object

module identity 'br/public:avm/res/managed-identity/user-assigned-identity:0.6.0' = {
  name: 'image-pull-identity'
  params: {
    name: 'id-${name}-${suffix}'
    location: location
    tags: tags
    enableTelemetry: false
  }
}

module registry 'br/public:avm/res/container-registry/registry:0.13.0' = {
  name: 'registry'
  params: {
    name: 'crcipheratlas${suffix}'
    location: location
    tags: tags
    acrSku: 'Basic'
    acrAdminUserEnabled: false
    anonymousPullEnabled: false
    roleAssignmentMode: 'LegacyRegistryPermissions'
    publicNetworkAccess: 'Enabled'
    // Basic does not support the AVM default deny network rule set.
    networkRuleSetDefaultAction: 'Allow'
    azureADAuthenticationAsArmPolicyStatus: 'enabled'
    retentionPolicyStatus: 'disabled'
    zoneRedundancy: 'Disabled'
    exportPolicyStatus: 'enabled'
    enableTelemetry: false
    roleAssignments: [
      {
        principalId: identity.outputs.principalId
        principalType: 'ServicePrincipal'
        roleDefinitionIdOrName: 'AcrPull'
      }
    ]
  }
}

module workspace 'br/public:avm/res/operational-insights/workspace:0.16.1' = {
  name: 'logs'
  params: {
    name: 'log-${name}-${suffix}'
    location: location
    tags: tags
    dataRetention: 30
    dailyQuotaGb: '0.1'
    forceCmkForQuery: false
    enableTelemetry: false
  }
}

module environment 'br/public:avm/res/app/managed-environment:0.16.0' = {
  name: 'container-environment'
  params: {
    name: 'cae-${name}-${suffix}'
    location: location
    tags: tags
    enableTelemetry: false
    publicNetworkAccess: 'Enabled'
    zoneRedundant: false
    peerTrafficEncryption: true
    workloadProfiles: [
      {
        name: 'Consumption'
        workloadProfileType: 'Consumption'
      }
    ]
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsWorkspaceResourceId: workspace.outputs.resourceId
    }
  }
}

output registryName string = registry.outputs.name
output registryEndpoint string = registry.outputs.loginServer
output environmentName string = environment.outputs.name
output environmentId string = environment.outputs.resourceId
output workspaceId string = workspace.outputs.resourceId
output identityId string = identity.outputs.resourceId
