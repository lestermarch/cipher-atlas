import type { ResearchUpdate } from './types'

export const transportResearch = {
  'front-door-client-ingress': {
    summary: 'Front Door Standard/Premium documents TLSv1.2_2023 as its default custom-domain policy: four AES-GCM suites across TLS 1.2 and 1.3, without CBC.',
    scope: 'Client to Azure Front Door Standard/Premium custom domain using the named TLSv1.2_2023 policy. This is the documented policy definition, not an inspected domain or an origin-connection policy.',
    protocols: ['HTTPS', 'TLS 1.2', 'TLS 1.3'],
    algorithms: [
      'TLS_AES_256_GCM_SHA384',
      'TLS_AES_128_GCM_SHA256',
      'TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384',
      'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256',
    ],
    preferred: 'Documented negotiation preference: attempt TLS 1.3 before TLS 1.2, then choose a mutually supported suite in the policy priority order shown above. This does not establish a negotiated session.',
    required: 'TLSv1.2_2023 requires TLS 1.2 or later and at least one mutually supported policy suite. Custom-domain HTTPS needs a service-managed or customer-provided certificate. Client certificates are not required by this TLS policy.',
    defaultConfiguration: 'The current Standard/Premium TLS policy guide says TLSv1.2_2023 is selected by default. Its minimum is TLS 1.2 and TLS 1.3 is enabled. This is not proof that an existing domain uses it; HTTPS redirects and origin forwarding have separate route controls.',
    control: 'Policy selection',
    controls: [
      'Select the custom-domain predefined TLS policy; custom policies separately expose minimum version, suite selection and suite priority.',
      'Choose service-managed or customer-provided domain certificates and maintain certificate renewal.',
      'Configure accepted client protocols and HTTP-to-HTTPS redirect on the route separately from its origin forwarding protocol.',
    ],
    cbc: {
      status: 'Not used',
      rationale: 'The complete TLSv1.2_2023 table contains only the four GCM suites listed here, with no DHE or CBC suites. TLSv1.2_2022 and custom policies can allow ECDHE-RSA AES-CBC; the CBC-free statement is limited to TLSv1.2_2023.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not assessed',
      stores: ['Front Door-managed TLS certificate', 'Customer certificate in Azure Key Vault'],
      model: 'These are TLS endpoint identity certificates, not at-rest customer-managed encryption keys. The reviewed certificate documentation does not establish non-exportable HSM custody or session-key storage.',
    },
    plaintextBoundary: 'Front Door terminates and decrypts client TLS before routing and other edge processing. HTTPS forwarding creates a separate encrypted connection to the origin; it does not hide plaintext from Front Door.',
    considerations: [
      'TLS policy support is not an observed negotiation, and the client-facing policy does not define origin ciphers.',
      'The newer dedicated mTLS guide (2026-08-11) documents Premium-only preview support, disabled by default. This qualifies the older end-to-end TLS article (2026-07-31), which still says mTLS is unsupported; do not generalize support to Standard or classic.',
      'Premium mTLS has endpoint/domain association constraints and prohibits route caching when enabled; it is a separate authentication feature, not a property of TLSv1.2_2023.',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'The scoped policy provides a documented CBC-free ingress option. That capability is distinct from a recommendation to deploy it or evidence that a domain already uses it.',
      nextStep: 'Confirm the domain policy and client compatibility, retain appropriate certificate validation, and assess route forwarding and origin TLS independently.',
    },
    evidence: [
      {
        label: 'Front Door Standard/Premium TLS policy definition and negotiation',
        url: 'https://learn.microsoft.com/en-us/azure/frontdoor/tls-policy',
        claims: [
          { fields: ['scope', 'protocols', 'algorithms', 'cbc'], statement: 'TLSv1.2_2023 applies to Standard/Premium custom domains, enables TLS 1.2/1.3, and lists exactly two TLS 1.3 AES-GCM and two TLS 1.2 ECDHE-RSA AES-GCM suites; the CBC rows are marked No.' },
          { fields: ['defaultConfiguration', 'preferred', 'required'], statement: 'The guide identifies TLSv1.2_2023 as the default, describes TLS 1.3 before TLS 1.2 negotiation and listed suite priority, and requires client overlap with the supported suites.' },
          { fields: ['controls', 'considerations'], statement: 'Standard/Premium offer predefined or custom policies; custom policies expose minimum TLS version, cipher selection and priority, with TLS 1.3 always enabled.' },
        ],
      },
      {
        label: 'Front Door TLS termination and certificate management',
        url: 'https://learn.microsoft.com/en-us/azure/frontdoor/end-to-end-tls',
        claims: [
          { fields: ['plaintextBoundary', 'scope'], statement: 'Front Door decrypts at the edge, applies routing, and starts a new TLS connection for HTTPS origin forwarding.' },
          { fields: ['keys', 'controls', 'required'], statement: 'Custom-domain HTTPS uses a Front Door-managed or customer certificate; customer certificate rotation can use the latest Key Vault secret version. This documents TLS certificate management, not at-rest CMK or non-exportable HSM operations.' },
          { fields: ['considerations'], statement: 'The article dated 2026-07-31 retains a no-mTLS statement; the newer dedicated Premium preview mTLS article is the more specific source for that feature.' },
        ],
      },
      {
        label: 'Front Door route protocol controls',
        url: 'https://learn.microsoft.com/en-us/azure/frontdoor/how-to-configure-endpoints',
        claims: [
          { fields: ['controls', 'defaultConfiguration'], statement: 'Accepted client protocols, HTTPS redirect and origin forwarding protocol are separate route fields. Forwarding offers HTTP only, HTTPS only or match incoming request.' },
        ],
      },
      {
        label: 'Front Door Premium mutual TLS preview and limitations',
        url: 'https://learn.microsoft.com/en-us/azure/frontdoor/mutual-tls',
        claims: [
          { fields: ['considerations', 'required'], statement: 'The dedicated 2026-08-11 guide scopes mTLS to Premium in preview, with Disable mTLS as the default; enabling it introduces endpoint/domain constraints and disallows caching on routes or caching overrides.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'No deployed domain, selected policy, certificate or negotiated connection was inspected.',
        'Cloud-specific availability and actual rollout of the Premium mTLS preview were not established; the older general article remains inconsistent.',
        'Certificate private-key HSM custody and TLS session-key storage were not established.',
      ],
    },
  },
  'front-door-origin-connection': {
    summary: 'Front Door re-encrypts traffic on a separate TLS 1.2/1.3 origin connection when HTTPS forwarding is selected; ingress TLS policy alone does not secure this hop.',
    scope: 'Azure Front Door Standard/Premium edge to the configured origin endpoint. Route forwarding, origin certificate validation and origin negotiation are separate from client-to-edge TLS.',
    protocols: ['HTTPS when selected for forwarding', 'TLS 1.2', 'TLS 1.3'],
    algorithms: ['Origin-hop cipher-suite list and negotiated algorithm not established by this review'],
    preferred: 'Documented behavior: Front Door attempts the best TLS version the origin can reliably and consistently accept. Microsoft recommends HTTPS forwarding and retaining certificate subject-name validation; no exact origin cipher preference was established.',
    required: 'For HTTPS forwarding the origin needs a compatible TLS 1.2/1.3 configuration, a complete certificate chain trusted by Microsoft, and a subject name matching the origin hostname unless that name check is explicitly disabled. Disabling name checks does not remove trusted-chain validation.',
    defaultConfiguration: 'A universal forwarding-protocol default was not established. Routes expose HTTP only, HTTPS only and match incoming request; inspect each route. The documented origin identity behavior checks the certificate name, with a separate option to disable that check.',
    control: 'Customer-configurable',
    controls: [
      'Set route forwarding to HTTPS only rather than inferring origin protection from accepted client HTTPS.',
      'Keep origin certificate subject-name validation enabled and supply a complete trusted chain.',
      'Configure compatible TLS and certificate identity on the origin; a custom-domain Front Door policy is not an origin cipher allow-list.',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The reviewed pages explicitly establish origin TLS versions but do not unambiguously assign a complete cipher-suite list to the origin hop. Their general supported-cipher section is not treated as a verified origin allow-list or as proof that CBC is absent.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not assessed',
      stores: ['Origin TLS certificate; underlying key store not established'],
      model: 'The origin presents its server certificate for this transport connection. This is not an at-rest CMK control. Origin private-key custody, HSM integration and session-key handling require an origin-specific review.',
    },
    plaintextBoundary: 'Front Door sees decrypted requests before forwarding. With HTTPS forwarding, the origin receives and decrypts a new TLS connection; this is hop-by-hop encryption rather than secrecy from the edge.',
    considerations: [
      'HTTP-only forwarding is unencrypted even if the client used HTTPS; match incoming request follows the client protocol.',
      'Disabling the origin subject-name check is documented as a testing workaround and is discouraged for security; a trusted certificate chain remains required.',
      'The newer Premium mTLS preview concerns client authentication at Front Door, including certificate forwarding. It is not evidence of Front Door presenting a TLS client certificate to the origin.',
    ],
    guidance: {
      posture: 'Needs assessment',
      rationale: 'Supported TLS versions and certificate checks are documented, but the forwarding setting and origin cipher behavior remain configuration-specific.',
      nextStep: 'Require HTTPS forwarding where appropriate, preserve origin identity validation, and document the origin-specific TLS policy and successful connections without inheriting the ingress policy.',
    },
    evidence: [
      {
        label: 'Front Door origin TLS, validation and termination boundary',
        url: 'https://learn.microsoft.com/en-us/azure/frontdoor/end-to-end-tls',
        claims: [
          { fields: ['scope', 'plaintextBoundary'], statement: 'The edge decrypts requests and starts a separate TLS connection when forwarding to an HTTPS origin.' },
          { fields: ['protocols', 'preferred'], statement: 'The supported origin TLS versions are 1.2 and 1.3; Front Door attempts the best version the origin can reliably accept, and HTTPS forwarding is recommended.' },
          { fields: ['required', 'defaultConfiguration', 'controls', 'keys', 'considerations'], statement: 'HTTPS origins must present a complete trusted certificate chain and matching subject name. Standard/Premium expose a subject-name-check override, which Microsoft discourages; the trusted-chain requirement remains even with that override.' },
          { fields: ['algorithms', 'cbc'], statement: 'The origin section specifies versions and certificate validation but does not provide a clearly origin-scoped complete cipher table; this review leaves origin suite eligibility and CBC unresolved.' },
        ],
      },
      {
        label: 'Front Door route forwarding protocol selection',
        url: 'https://learn.microsoft.com/en-us/azure/frontdoor/how-to-configure-endpoints',
        claims: [
          { fields: ['scope', 'controls', 'defaultConfiguration', 'considerations'], statement: 'The route has separate accepted-client-protocol and forwarding-protocol settings; forwarding can be HTTP only, HTTPS only or match incoming request. The listed choices do not establish a universal deployed default.' },
        ],
      },
      {
        label: 'Front Door Premium client mTLS preview scope',
        url: 'https://learn.microsoft.com/en-us/azure/frontdoor/mutual-tls',
        claims: [
          { fields: ['considerations'], statement: 'This Premium preview guide describes validating client certificates at Front Door and passing certificate information to origins, rather than establishing a general origin-hop TLS client-certificate capability.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'Complete origin-hop cipher eligibility, suite priority and CBC support were not unambiguously established.',
        'No route forwarding setting, origin certificate, certificate-validation override or negotiated session was inspected.',
        'Origin-specific key storage, HSM support and origin-hop client-certificate authentication were not established.',
      ],
    },
  },
  'application-gateway-listener': {
    summary: 'The v2 AppGwSslPolicy20220101S listener policy permits TLS 1.2/1.3 with six AES-GCM suites and no CBC; the unsuffixed default policy is different.',
    scope: 'Client to an Application Gateway Standard_v2 or WAF_v2 HTTPS listener using AppGwSslPolicy20220101S. This named policy is not the entire service cipher catalogue or the backend TLS policy.',
    protocols: ['HTTPS', 'TLS 1.2', 'TLS 1.3'],
    algorithms: [
      'TLS_AES_256_GCM_SHA384',
      'TLS_AES_128_GCM_SHA256',
      'TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384',
      'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256',
      'TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384',
      'TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256',
    ],
    preferred: 'Policy suite membership is documented, but the exact predefined priority order must be obtained from policy details in the portal or management API/tooling. TLS 1.2 suite usability also depends on the listener certificate type; no single negotiated or universally preferred suite is asserted.',
    required: 'AppGwSslPolicy20220101S requires a v2 SKU, TLS 1.2 or later, a compatible client and a listener certificate with its private key and certificate chain. The policy permits TLS 1.3 but does not require every connection to use it.',
    defaultConfiguration: '20220101S is an explicit policy choice, not the default. For resource creation with API version 2023-02-01 or later, the documented default is AppGwSslPolicy20220101, which also includes CBC. Older API versions are documented with the historical 20150501 default; that table is not evidence that retired TLS 1.0/1.1 remain usable.',
    control: 'Policy selection',
    controls: [
      'Select AppGwSslPolicy20220101S and inspect any listener-specific SSL profile as well as gateway policy.',
      'Use the v2-only 2022 predefined or CustomV2 policy family consistently; older and newer policy families cannot coexist on one gateway.',
      'Inspect defaultPredefinedSslPolicy rather than relying on the legacy DefaultPolicy value in available-options command output.',
      'Supply and renew the HTTPS listener certificate; configure backend HTTPS independently.',
    ],
    cbc: {
      status: 'Not used',
      rationale: 'The 20220101S column enables exactly the six listed GCM suites and excludes all CBC and DHE rows. The unsuffixed 20220101 policy permits ECDHE AES-CBC, and v2 does not use the DHE suites listed in the broader service catalogue.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not assessed',
      stores: ['Application Gateway listener certificate (PFX with private key and chain)'],
      model: 'The certificate enables TLS termination, not at-rest CMK encryption. This pass establishes the PFX listener-certificate route, not Key Vault/HSM integration or non-exportable certificate-key custody.',
    },
    plaintextBoundary: 'Application Gateway decrypts incoming requests for layer-7 processing. Backend HTTPS creates another TLS connection and does not prevent the gateway from accessing plaintext.',
    considerations: [
      'Microsoft documents TLS 1.0/1.1 retirement on August 31, 2025; historical policy definitions and old available-protocol output must not be mistaken for current acceptance.',
      'For v2, the listener TLS policy applies to the frontend, not the backend. Backend protocol and cipher customization are not provided by this listener policy.',
      'CustomV2 automatically includes the two TLS 1.3 AES-GCM suites; their absence from non-portal Get Details output is not evidence that TLS 1.3 is unavailable.',
    ],
    guidance: {
      posture: 'Modern option',
      rationale: 'The exact 20220101S policy is a documented CBC-free ingress option. Do not apply that assessment to the default unsuffixed policy or to backend traffic.',
      nextStep: 'Record SKU, explicit policy, listener SSL profile and effective certificate type; assess compatibility and backend encryption separately.',
    },
    evidence: [
      {
        label: 'Application Gateway named policy cipher table and SKU restrictions',
        url: 'https://learn.microsoft.com/en-us/azure/application-gateway/application-gateway-ssl-policy-overview',
        claims: [
          { fields: ['scope', 'protocols', 'algorithms', 'cbc', 'required'], statement: '20220101S is a v2-only 2022 policy with minimum TLS 1.2, enabled TLS 1.2/1.3 and six GCM suites: two TLS 1.3, two ECDHE-RSA and two ECDHE-ECDSA. Its CBC and DHE entries are disabled.' },
          { fields: ['defaultConfiguration', 'preferred', 'controls'], statement: 'API versions from 2023-02-01 default to unsuffixed 20220101, whose table includes CBC; exact predefined suite order is obtained from policy details, and listener certificate type affects suite use.' },
          { fields: ['controls', 'considerations'], statement: 'Old and new policy families cannot coexist; v2 does not support the listed DHE suites; TLS 1.0/1.1 retirement is documented, and backend TLS parameters cannot be customized.' },
        ],
      },
      {
        label: 'Application Gateway policy configuration and legacy output caveats',
        url: 'https://learn.microsoft.com/en-us/azure/application-gateway/application-gateway-configure-ssl-policy-powershell',
        claims: [
          { fields: ['defaultConfiguration', 'controls', 'considerations'], statement: 'The guide warns that available-options DefaultPolicy output still reports 20150501; defaultPredefinedSslPolicy is the resource property to inspect. It also documents mandatory implicit TLS 1.3 AES-GCM suites in CustomV2 and their omission from non-portal Get Details output.' },
        ],
      },
      {
        label: 'Application Gateway TLS termination and listener certificates',
        url: 'https://learn.microsoft.com/en-us/azure/application-gateway/ssl-overview',
        claims: [
          { fields: ['keys', 'required', 'plaintextBoundary', 'controls'], statement: 'TLS termination requires a listener certificate with private key in PFX format and the full chain; the gateway decrypts requests and can create a new TLS connection for HTTPS backends.' },
          { fields: ['scope', 'considerations'], statement: 'For the v2 SKU, TLS policy applies only to frontend traffic; backend HTTPS is a separately configured connection.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'No gateway SKU, API creation version, listener SSL profile, certificate or negotiated connection was inspected.',
        'The exact priority order of the six predefined suites was not retrieved from policy-detail output; the algorithm list records membership only.',
        'Key Vault/HSM certificate integration and private-key custody were not assessed.',
        'Historical default-policy text coexists with retirement guidance; legacy-resource migration and enforcement state were not established.',
      ],
    },
  },
  'app-service-https': {
    summary: 'App Service supports inbound TLS 1.3 and defaults new apps to a TLS 1.2 minimum; HTTPS-only redirect and minimum cipher-suite controls are separate settings.',
    scope: 'Client to the App Service application HTTPS frontend. The SCM endpoint, front-end-to-worker connection, App Service Environment custom ordering and outbound application TLS are separate configurations.',
    protocols: ['HTTPS', 'TLS 1.2', 'TLS 1.3', 'TLS 1.0/1.1 remain configurable in the reviewed guide; not recommended'],
    algorithms: [
      'TLS_AES_256_GCM_SHA384 (fixed TLS 1.3 suite)',
      'TLS_AES_128_GCM_SHA256 (fixed TLS 1.3 suite)',
      'Complete TLS 1.2 suite list, modes and effective threshold not established',
    ],
    preferred: 'The documented frontend behavior chooses the most secure mutually supported suite; that can still be weak if the client supports only weak suites. This is not evidence of any particular negotiated version or suite.',
    required: 'HTTPS clients must meet the configured minimum TLS version and applicable minimum cipher threshold. Requiring TLS 1.3 is an explicit minimum-version choice, not the default. A custom domain needs a certificate binding; the default azurewebsites.net domain is secured automatically.',
    defaultConfiguration: 'New application and SCM endpoints have a documented TLS 1.2 minimum, with TLS 1.3 supported. The reviewed sources do not establish a universal HTTPS-only default or minimum-cipher default; neither is inferred from TLS support.',
    control: 'Customer-configurable',
    controls: [
      'Enable HTTPS Only to redirect HTTP to HTTPS; select Minimum Inbound TLS Version independently.',
      'On multitenant Basic or higher SKUs, select a minimum cipher from the fixed priority list; this blocks lower-priority suites, not arbitrary individual suites.',
      'Configure SCM minimum TLS separately and bind certificates for custom application domains.',
      'Do not combine an ASE FrontEndSSLCipherSuiteOrder override with the per-app minimum cipher setting without resolving their documented conflict.',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The two documented TLS 1.3 suites use GCM, but the reviewed overview does not enumerate the full TLS 1.2 list. With TLS 1.2 allowed by default, this record cannot establish an all-GCM endpoint or its CBC eligibility.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not assessed',
      stores: ['App Service-managed certificate', 'App Service Certificate stored in Key Vault', 'Customer-uploaded PFX certificate'],
      model: 'These options manage TLS endpoint identity and renewal, not application-data at-rest CMKs. Managed-certificate non-exportability does not itself establish HSM protection; hardware custody and session-key storage were not assessed.',
    },
    plaintextBoundary: 'Incoming HTTPS terminates at the App Service frontend. The TLS overview says frontend-to-worker traffic is unencrypted without the separate E2E TLS feature; even with it enabled, the frontend and application remain plaintext-processing endpoints.',
    considerations: [
      'Minimum TLS Cipher Suite is documented for multitenant Basic and higher SKUs; a protocol floor is not a customer-defined cipher allow-list.',
      'The overview documents a separate frontend-to-worker E2E TLS feature for Premium and legacy Standard plans. Availability and enablement for a particular app were not established.',
      'TLS 1.3 has two fixed GCM suites that cannot be customized; ASE cluster cipher ordering is a distinct mechanism.',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'TLS 1.3 provides a documented GCM-only protocol option, but new-app minimum TLS 1.2 and unknown cipher settings do not imply the entire endpoint is CBC-free.',
      nextStep: 'Choose HTTPS-only and a compatible minimum protocol, inspect the supported cipher threshold for the plan, and assess SCM and frontend-to-worker encryption independently.',
    },
    evidence: [
      {
        label: 'App Service TLS versions, cipher controls and certificate options',
        url: 'https://learn.microsoft.com/en-us/azure/app-service/overview-tls',
        claims: [
          { fields: ['scope', 'protocols', 'defaultConfiguration', 'required'], statement: 'TLS 1.3 is supported; new web apps and SCM sites default to a TLS 1.2 minimum. TLS 1.3 can be required explicitly, and the overview still describes legacy TLS 1.0/1.1 configuration.' },
          { fields: ['algorithms', 'cbc'], statement: 'TLS 1.3 has fixed TLS_AES_256_GCM_SHA384 and TLS_AES_128_GCM_SHA256 suites. The overview does not give a complete TLS 1.2 suite list, so it does not establish CBC-free behavior when TLS 1.2 is allowed.' },
          { fields: ['controls', 'preferred', 'considerations'], statement: 'Multitenant Basic and higher SKUs expose a minimum cipher threshold on a fixed ordered list, not arbitrary selection/reordering. The frontend chooses the most secure mutually supported suite; ASE cluster ordering can conflict with the per-app threshold.' },
          { fields: ['keys', 'required'], statement: 'Default azurewebsites.net domains have automatic certificates; custom domains require bindings. The guide describes managed certificates, paid App Service Certificates in Key Vault and uploaded PFX certificates.' },
          { fields: ['plaintextBoundary', 'considerations'], statement: 'The guide describes frontend-to-worker traffic as unencrypted without the separate E2E TLS feature, available on Premium and legacy Standard plans.' },
        ],
      },
      {
        label: 'App Service general configuration controls',
        url: 'https://learn.microsoft.com/en-us/azure/app-service/configure-common',
        claims: [
          { fields: ['controls', 'defaultConfiguration'], statement: 'General settings separately expose HTTPS Only, which redirects HTTP traffic, and Minimum TLS version. The reviewed section does not state a universal HTTPS Only default.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'The complete TLS 1.2 cipher list, CBC eligibility, default cipher threshold and any deployed negotiated suite were not established.',
        'No app/SCM settings, hosting plan, HTTPS-only flag, ASE override or frontend-to-worker E2E TLS setting was inspected.',
        'Plan/region/OS restrictions beyond those stated in the overview and certificate HSM custody were not established.',
      ],
    },
  },
  'windows-schannel-tls': {
    summary: 'Schannel TLS support and default cipher order vary by Windows release and application. The Server 2022 reference includes both AES-GCM and AES-CBC; TLS 1.2 alone is not a CBC exclusion.',
    scope: 'Windows applications using the Schannel SSP in client or server roles. No OS build or application is selected; Windows Server 2022 cipher examples below are explicitly not a universal Windows baseline.',
    protocols: ['TLS 1.2 (OS/application dependent)', 'TLS 1.3 (Windows 11 / Windows Server 2022 onward)', 'Legacy TLS versions depend on OS and effective policy'],
    algorithms: [
      'AES-128/256-GCM and AES-128/256-CBC (documented Server 2022 suite families)',
      'TLS_AES_256_GCM_SHA384 and TLS_AES_128_GCM_SHA256 (Server 2022 TLS 1.3 defaults)',
      'TLS_CHACHA20_POLY1305_SHA256 (Server 2022 supported, not enabled by default)',
      'Additional legacy, DHE and application-requested suites are OS/build/policy dependent; not an exhaustive list',
    ],
    preferred: 'The Server 2022 reference says the highest supported TLS version is preferred and documents an ordered suite list headed by the two TLS 1.3 AES-GCM suites. This is a scoped default preference, not guidance to retain every lower-priority default suite.',
    required: 'A Schannel application and its peer need compatible OS-supported protocols and enabled suites. TLS 1.3 is supported starting with Windows 11 and Server 2022; enabling it on earlier Windows releases is explicitly not a safe configuration. No universal TLS 1.3 or AEAD-only requirement is established.',
    defaultConfiguration: 'No cross-version default exists. The Server 2022 reference lists TLS 1.3 GCM suites first and also enables TLS 1.2 AES-CBC suites; ChaCha20-Poly1305 is supported but not enabled by default. Its build-specific note removes DHE-RSA GCM and 3DES from defaults in the stated 23H2-and-later scope.',
    control: 'Customer-configurable',
    controls: [
      'Inventory the OS build, application TLS provider and client/server role before choosing supported settings.',
      'Configure an ordered cipher list through Group Policy, MDM, TLS PowerShell cmdlets or supported CNG functions.',
      'Restart after cipher-order policy changes; the Group Policy string is comma-delimited and limited to 1,023 characters.',
      'Manage ECC curve order independently on Windows 10 / Server 2016 and later; inspect application strong-crypto behavior.',
    ],
    cbc: {
      status: 'Optional / policy-dependent',
      rationale: 'Server 2022 documentation explicitly lists AES-CBC suites for TLS 1.2 and allows them with SCH_USE_STRONG_CRYPTO. A configured priority list excludes omitted suites; neither TLS 1.2 nor that application flag alone proves CBC is disabled.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not assessed',
      stores: ['Application-selected certificate/key provider; exact storage not established'],
      model: 'This record concerns TLS transport, not an at-rest CMK model. Schannel documents certificate-based authentication, but the reviewed pages do not establish the application certificate store, private-key provider, HSM support or session-key custody.',
    },
    plaintextBoundary: 'Schannel protects messages between authenticated application peers. This transport boundary does not provide secrecy from the sending/receiving application; application plaintext memory and subsequent processing are outside this TLS policy.',
    considerations: [
      'Schannel is one Windows security provider, not proof that all applications use it; other TLS implementations need their own assessment.',
      'The protocol table separates OS versions and client/server roles. Do not generalize an Insider Preview TLS 1.0/1.1 deprecation note to every in-market Windows build.',
      'The Server 2022 cipher page distinguishes supported, enabled-by-default and explicitly application-requested suites; its strong-crypto flag still permits AES-CBC.',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'A supported OS and an explicit compatible AEAD policy can provide a modern configuration, but OS defaults and application choices cannot be inferred from the Schannel name.',
      nextStep: 'Pin the Windows build and application role, review its documented default and effective suite order, and assess whether CBC or legacy compatibility is actually needed.',
    },
    evidence: [
      {
        label: 'Schannel SSP scope and certificate-based application transport',
        url: 'https://learn.microsoft.com/en-us/windows-server/security/tls/tls-ssl-schannel-ssp-overview',
        claims: [
          { fields: ['scope', 'keys', 'plaintextBoundary', 'considerations'], statement: 'Schannel is an SSP exposed through SSPI and implements client/server TLS authentication and message encryption between applications. This scope establishes application-to-application transport, not at-rest key custody or control of unrelated TLS providers.' },
        ],
      },
      {
        label: 'Windows version-specific Schannel protocol support',
        url: 'https://learn.microsoft.com/en-us/windows/win32/secauthn/protocols-in-tls-ssl--schannel-ssp-',
        claims: [
          { fields: ['protocols', 'required', 'defaultConfiguration', 'considerations'], statement: 'The support matrix separates Windows versions and client/server roles. TLS 1.3 starts with Windows 11 and Server 2022, and enabling it earlier is not a safe configuration; the legacy-protocol deprecation note explicitly distinguishes Insider builds from in-market OS versions.' },
        ],
      },
      {
        label: 'Windows Server 2022 cipher defaults and application filtering',
        url: 'https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-cipher-suites-in-windows-server-2022',
        claims: [
          { fields: ['algorithms', 'preferred', 'defaultConfiguration'], statement: 'The Server 2022 table prefers the highest supported TLS version and lists two TLS 1.3 AES-GCM suites first. It also lists AES-CBC defaults, supported-but-not-default ChaCha20-Poly1305, and a build-specific 23H2-and-later default exclusion for DHE-RSA GCM and 3DES.' },
          { fields: ['cbc', 'controls', 'considerations'], statement: 'AES-CBC suites are allowed with SCH_USE_STRONG_CRYPTO. A configured priority list replaces the default, and suites absent from it are not used; supported, default and explicitly application-requested suites are separate categories.' },
        ],
      },
      {
        label: 'Windows TLS cipher-order management and restart requirements',
        url: 'https://learn.microsoft.com/en-us/windows-server/security/tls/manage-tls',
        claims: [
          { fields: ['controls', 'considerations'], statement: 'Windows supports Group Policy, MDM, TLS cmdlets and CNG cipher configuration; order changes take effect after reboot. Group Policy lists are comma-delimited and limited to 1,023 characters; ECC ordering is independent from Windows 10 / Server 2016 onward.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'No OS build, application TLS provider, effective group policy, protocol-role configuration or negotiated session was inspected.',
        'The complete cipher/default matrix for every Windows release and servicing update was not assessed; Server 2022 examples must remain version-scoped.',
        'The Server 2022 cipher page uses a 23H2-and-later release label; its mapping to a specific deployed Windows Server build needs confirmation before applying the changed-default note.',
        'Application certificate stores, HSM/key-provider integration and runtime plaintext/session-key handling were not established.',
      ],
    },
  },
  'service-bus-transport': {
    summary: 'Service Bus documents TLS 1.3 as the public-endpoint default with TLS 1.2 compatibility; the namespace minimum defaults to 1.2 and is enforced on requests, not solely at handshake.',
    scope: 'Producer or consumer to an Azure Service Bus namespace using AMQP 1.0 or AMQP over WebSockets. The public-endpoint default is explicitly scoped; private-endpoint and client-stack specifics are not inferred.',
    protocols: ['AMQP 1.0 over TLS', 'AMQP over WebSockets on TCP 443', 'TLS 1.2', 'TLS 1.3'],
    algorithms: ['TLS cipher-suite names, modes, key lengths and server priority not established by the reviewed Service Bus sources'],
    preferred: 'Microsoft recommends allowing the client runtime to select its most recent available TLS version rather than pinning an older version. The public-endpoint TLS 1.3 default does not establish the version negotiated by a particular SDK or host.',
    required: 'Current documentation permits TLS 1.2 and later; requests must meet the namespace minimum, configurable to 1.2 or 1.3. Minimum-version enforcement occurs after the TLS connection is established, so a successful handshake alone does not establish request eligibility.',
    defaultConfiguration: 'The enforcement guide states TLS 1.3 is used by default on public endpoints with TLS 1.2 compatibility. Separately, the ARM configuration guide defaults MinimumTlsVersion to 1.2. API versions before 2022-01-01-preview retain a historical 1.0 property value; that is not proof of current TLS 1.0 acceptance.',
    control: 'Customer-configurable',
    controls: [
      'Set namespace MinimumTlsVersion through the portal or supported resource API; the feature requires API version 2022-01-01-preview or later.',
      'Review the SDK transport selection; AMQP-over-WebSockets uses TCP 443 and additional handshake overhead.',
      'Validate a send/receive request rather than treating a protocol-only endpoint scan as evidence of namespace minimum enforcement.',
      'Use current supported AMQP SDKs and assess the documented SBMP retirement before September 30, 2026.',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The Service Bus sources reviewed establish protocol versions and enforcement, not a complete cipher table. TLS 1.2 support and a minimum TLS setting do not establish CBC inclusion or exclusion.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not assessed',
      stores: ['Service TLS endpoint; certificate and session-key storage not established'],
      model: 'Namespace minimum TLS controls the client/service transport, not an at-rest CMK or producer-to-consumer content key. The reviewed pages do not document TLS private-key HSM custody.',
    },
    plaintextBoundary: 'TLS protects the client-to-Service Bus connection. Service Bus is the broker endpoint of that connection; this is not producer-to-consumer message-body encryption or a claim of secrecy from the broker.',
    considerations: [
      'A namespace minimum TLS failure can follow a successful TLS handshake and returns a documented 401 response; protocol scans can still report both TLS 1.2 and 1.3.',
      'The enforcement guide notes a legacy SBMP exception for unspecified/1.0 MinimumTlsVersion. SBMP support is scheduled to end September 30, 2026; do not generalize AMQP behavior to that legacy path.',
      'Minimum TLS configuration is a protocol floor, not a documented customer cipher allow-list. Client runtime, proxies and private endpoints need their own assessment.',
    ],
    guidance: {
      posture: 'Context-dependent',
      rationale: 'TLS 1.3 support and minimum-version controls are documented, but cipher mode and per-client behavior remain unknown. Handshake success is insufficient evidence of request-level policy compliance.',
      nextStep: 'Inventory namespace minimums and SDK/host capabilities, complete AMQP migration where needed, and assess representative messaging requests before raising the minimum to TLS 1.3.',
    },
    evidence: [
      {
        label: 'Service Bus minimum TLS configuration and application-layer enforcement',
        url: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/transport-layer-security-configure-minimum-version',
        claims: [
          { fields: ['protocols', 'required', 'defaultConfiguration', 'controls'], statement: 'MinimumTlsVersion supports 1.2 and 1.3, defaults to 1.2 in ARM deployments, and requires API version 2022-01-01-preview or later; older API versions retain the historical 1.0 value.' },
          { fields: ['preferred', 'considerations'], statement: 'The guide recommends runtime selection of the most recent host-supported TLS version and documents a 401 when requests do not meet the namespace minimum; enforcement is at the application layer.' },
          { fields: ['algorithms', 'cbc', 'keys'], statement: 'This guide configures TLS protocol minimums and request enforcement; it does not supply cipher-suite/mode, TLS key-storage or HSM details, which remain unestablished in this review.' },
        ],
      },
      {
        label: 'Service Bus public TLS default and legacy transport caveat',
        url: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/transport-layer-security-enforce-minimum-version',
        claims: [
          { fields: ['scope', 'defaultConfiguration', 'protocols'], statement: 'The service uses TLS 1.3 by default on public endpoints and supports TLS 1.2 for compatibility; TLS encrypts client-to-namespace communication.' },
          { fields: ['required', 'controls', 'considerations'], statement: 'Minimum TLS is checked after connection establishment, so scans may show TLS 1.2/1.3 despite a stricter namespace floor. The guide records the legacy SBMP unspecified/1.0 exception and September 30, 2026 retirement.' },
        ],
      },
      {
        label: 'Service Bus AMQP client/broker transport and WebSockets',
        url: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-amqp-overview',
        claims: [
          { fields: ['scope', 'protocols', 'controls', 'plaintextBoundary'], statement: 'Service Bus is a queuing/publish-subscribe broker using AMQP 1.0; current Azure SDK client libraries use AMQP. The WebSockets option uses TCP 443 with extra handshake overhead. These are client/broker transports, not a documented producer-to-consumer payload encryption feature.' },
          { fields: ['considerations'], statement: 'The page announces retirement of older SDK support and the SBMP protocol on September 30, 2026, recommending current AMQP Azure SDK libraries.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'Service TLS cipher eligibility, ordering, CBC mode and TLS certificate/HSM/session-key storage were not established.',
        'No namespace configuration or SDK/OS transport negotiation was inspected; private-endpoint defaults and tier/cloud-specific differences were not established.',
        'The behavior of any deployed legacy SBMP client and migration readiness were not assessed.',
      ],
    },
  },
  'api-management-gateway-tls': {
    summary: 'API Management documents client-side TLS 1.2 by default and TLS 1.3 enabled in most instances, with a certificate-renegotiation exception and tier-dependent cipher controls.',
    scope: 'API consumer to the managed API Management gateway HTTPS endpoint. Client-side settings are distinct from backend, developer portal and management endpoints; self-hosted gateway behavior is not inferred from managed-service defaults.',
    protocols: ['HTTPS', 'TLS 1.2', 'TLS 1.3'],
    algorithms: ['Complete managed-gateway cipher-suite list, priority, modes and tier-specific defaults not established by this documentation pass'],
    preferred: 'Microsoft recommends TLS 1.2 or later and describes TLS 1.3 security/performance benefits. No exact server cipher preference was established; TLS 1.3 support/default enablement is not evidence of its negotiation for a given request.',
    required: 'Follow the documented transition to TLS 1.2 or later and meet the instance client-side settings. TLS 1.3 does not support certificate renegotiation; enabling it can break clients that depend on renegotiation. A custom gateway domain needs a matching TLS certificate.',
    defaultConfiguration: 'TLS 1.2 is enabled by default. TLS 1.3 is permanently enabled for client connections in most instances across service tiers; instances detected as reliant on client certificate renegotiation are excepted and can opt in. Backend TLS 1.3 enablement is separate and optional. The complete default cipher list was not established.',
    control: 'Customer-configurable',
    controls: [
      'Inspect client-side Protocols + ciphers settings and the selected service tier before proposing changes.',
      'Cipher-default changes are not supported in Consumption, Basic v2, Standard v2 or Premium v2; workspace managed gateways do not support default protocol/cipher changes.',
      'Review recent client certificate renegotiations before opting an excepted instance into TLS 1.3.',
      'Use the custom-domain certificate configuration for gateway identity; self-hosted gateways require their own security configuration review.',
    ],
    cbc: {
      status: 'Not assessed',
      rationale: 'The current protocol/cipher management guide does not enumerate the complete allowed suites or tier-specific modes. Do not infer CBC eligibility or CBC-free status from TLS 1.2/1.3 support or from the existence of cipher toggles.',
    },
    keys: {
      cmk: 'Not applicable',
      hsm: 'Not assessed',
      stores: ['Uploaded custom TLS certificate', 'Azure Key Vault certificate', 'API Management-managed domain certificate where supported'],
      model: 'Gateway certificate options establish TLS identity, not at-rest customer-managed encryption. PFX import or Key Vault certificate retrieval does not establish non-exportable HSM signing or hardware custody of traffic keys.',
    },
    plaintextBoundary: 'The gateway accepts API calls, validates credentials, can transform requests/responses and cache responses, then forwards to backends. TLS to the gateway therefore does not make API content secret from gateway processing.',
    considerations: [
      'Managed gateway, workspace and self-hosted configurations are different scopes; provider-managed defaults cannot be presented as universally customer-configurable.',
      'The default gateway domain remains available after adding a custom gateway domain; assess both rather than assuming the new certificate replaces every endpoint.',
      'The certificate guide specifies triple-DES encryption for an imported PFX container. That is a certificate-file import requirement, not evidence of a negotiated 3DES or CBC traffic suite.',
      'Protocol/cipher changes can take 15-45 minutes or longer, with downtime documented for Developer tier. Backend TLS configuration remains independent.',
    ],
    guidance: {
      posture: 'Needs assessment',
      rationale: 'Current TLS 1.3 defaults and tier restrictions are documented, but the effective cipher set and any renegotiation dependency are not established for an instance.',
      nextStep: 'Record managed/workspace/self-hosted scope, tier, client TLS settings and renegotiation dependencies, then assess cipher eligibility and backend transport separately.',
    },
    evidence: [
      {
        label: 'API Management client/backend protocols, defaults and restrictions',
        url: 'https://learn.microsoft.com/en-us/azure/api-management/api-management-howto-manage-protocols-ciphers',
        claims: [
          { fields: ['scope', 'protocols', 'defaultConfiguration'], statement: 'The guide separates client and backend TLS, documents TLS 1.2 enabled by default and TLS 1.3 enabled for most client-side instances, with exceptions for detected certificate-renegotiation dependencies; backend TLS 1.3 is optional.' },
          { fields: ['required', 'controls', 'considerations'], statement: 'TLS 1.3 cannot renegotiate certificates. Cipher changes are unavailable in Consumption and all listed v2 tiers; workspace managed gateways cannot change protocol/cipher defaults, and self-hosted security is separately documented.' },
          { fields: ['preferred', 'algorithms', 'cbc'], statement: 'The guide describes TLS 1.3 security/performance improvements but does not provide a complete cipher list or server suite order; exact algorithms and CBC eligibility are left unresolved.' },
          { fields: ['controls', 'considerations'], statement: 'Protocol/cipher changes can take 15-45 minutes or longer and incur Developer-tier downtime.' },
        ],
      },
      {
        label: 'API Management legacy TLS retirement guidance',
        url: 'https://learn.microsoft.com/en-us/azure/api-management/breaking-changes/tls-versions-retirement-oct-2025',
        claims: [
          { fields: ['preferred', 'required'], statement: 'The API Management retirement notice directs clients to TLS 1.2 or later to avoid disruption during the Azure legacy-TLS transition; this is documented service guidance, not an observed endpoint handshake.' },
        ],
      },
      {
        label: 'API Management custom-domain certificates and endpoint scope',
        url: 'https://learn.microsoft.com/en-us/azure/api-management/configure-custom-domain',
        claims: [
          { fields: ['keys', 'required', 'controls'], statement: 'The guide describes custom PFX, Key Vault and managed certificate options and requires custom-domain certificate subject/SAN matching. These are endpoint certificates rather than documented at-rest CMKs or HSM guarantees.' },
          { fields: ['considerations'], statement: 'The default gateway domain remains available after a custom domain is added. The triple-DES requirement in this page concerns PFX file encryption, not the TLS traffic cipher.' },
        ],
      },
      {
        label: 'API Management gateway request processing boundary',
        url: 'https://learn.microsoft.com/en-us/azure/api-management/api-management-key-concepts',
        claims: [
          { fields: ['scope', 'plaintextBoundary', 'considerations'], statement: 'The gateway accepts client calls, verifies credentials, optionally transforms requests/responses, caches responses and emits logs before/while forwarding to backends; management plane and developer portal are separate components.' },
        ],
      },
    ],
    research: {
      method: 'First-party documentation review',
      gaps: [
        'The complete cipher-suite list, mode/key-length details, default priority and CBC eligibility for each managed gateway tier were not established.',
        'No instance tier, TLS configuration, client certificate renegotiation dependency, certificate or live connection was inspected.',
        'Self-hosted gateway OS/library policy, cloud-specific rollout and certificate private-key HSM custody were not assessed.',
      ],
    },
  },
} satisfies Record<string, ResearchUpdate>
