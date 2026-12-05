targetScope = 'resourceGroup'

param environmentName string
param location string
param name string
param containerRegistryEndpoint string
param environmentResourceId string
param identityId string
param imageName string

@minValue(0)
@maxValue(1)
param minReplicas int = 0

module web 'br/public:avm/res/app/container-app:0.23.0' = {
  name: 'web-revision'
  params: {
    name: name
    location: location
    environmentResourceId: environmentResourceId
    tags: {
      'azd-env-name': environmentName
      'azd-service-name': 'web'
      application: 'cipher-atlas'
    }
    enableTelemetry: false
    ingressExternal: true
    ingressAllowInsecure: false
    ingressTargetPort: 8080
    ingressTransport: 'auto'
    activeRevisionsMode: 'Single'
    maxInactiveRevisions: 3
    workloadProfileName: 'Consumption'
    managedIdentities: {
      userAssignedResourceIds: [identityId]
    }
    registries: [
      {
        server: containerRegistryEndpoint
        identity: identityId
      }
    ]
    containers: [
      {
        name: 'web'
        image: imageName
        resources: {
          cpu: json('0.25')
          memory: '0.5Gi'
        }
        probes: [
          {
            type: 'Startup'
            httpGet: { path: '/healthz', port: 8080 }
            periodSeconds: 2
            failureThreshold: 30
          }
          {
            type: 'Readiness'
            httpGet: { path: '/healthz', port: 8080 }
            periodSeconds: 10
            failureThreshold: 3
          }
          {
            type: 'Liveness'
            httpGet: { path: '/healthz', port: 8080 }
            periodSeconds: 30
            failureThreshold: 3
          }
        ]
      }
    ]
    scaleSettings: {
      minReplicas: minReplicas
      maxReplicas: 2
      rules: [
        {
          name: 'http'
          http: {
            metadata: {
              concurrentRequests: '20'
            }
          }
        }
      ]
    }
  }
}

output WEB_URL string = 'https://${web.outputs.fqdn}'
output SERVICE_WEB_ENDPOINT_URL string = 'https://${web.outputs.fqdn}'
