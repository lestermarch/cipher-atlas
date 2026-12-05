# Cipher Atlas

A local-first encryption catalogue for Azure and Microsoft services. Explore encryption **surfaces**, not a single algorithm attributed to an entire service.

**Phase 2: first-party documentation research, not independent verification.** Catalogue surfaces have AI-assisted source reviews with claim-specific citations and explicit open questions. `Source-reviewed` is distinct from `Verified`; no human sign-off, customer configuration inspection or traffic measurement is implied. Do not use the catalogue alone as a security assessment, compliance decision or product commitment.

## Run locally

Requires Node.js 22.18+ or 24 LTS and npm. Run these commands from the repository root:

```powershell
npm ci
npm run dev
```

Open http://127.0.0.1:5173. The development server binds to loopback only and fails if that port is occupied rather than silently switching ports.

```powershell
npm run build
npm test
npm run lint
npm run preview
```

Production preview runs at http://127.0.0.1:4173. No Azure account, backend, database, secrets or environment variables are required. The site has no tenant access, scans, analytics, remote fonts or runtime data fetches. External documentation links open only when followed.

## Experience

- Search products, surfaces, algorithms, protocols and key stores; `/` focuses catalogue search.
- Combine product category, protection layer, control owner and capability filters.
- Switch card/table views and sort by product, protection layer or control.
- Inspect scope, preferred/default/required cryptography, CBC construction, key custody, plaintext boundary, limitations and evidence.
- Check each surface's post-quantum cryptography (PQC) status and who controls it. The Cryptography tab labels PQC and hybrid PQC algorithms and explains what to verify before relying on them.
- Read field-mapped source claims and unresolved research questions in the Evidence section; compare gaps side by side.
- Open Microsoft Learn documentation and surface-specific configuration guides directly from cards, tables, details and comparisons.
- Compare two to four surfaces, optionally showing only differences.
- Export filtered, full-fidelity JSON with provenance and the prototype disclaimer.
- Share or reload the current URL to retain filters, selections, view and open surface.
- Read the methodology, searchable encryption glossary and evidence queue.
- Use light/dark themes, responsive layouts and keyboard-accessible dialogs.

## Data and research provenance

`src\data\types.ts` defines the typed surface schema. `src\data\surfaces.ts` assembles stable surface identities with the researched transport, storage, platform, business-app and analytics modules. `src\data\documentation.ts` assembles curated reference and configuration links, review dates and scope notes. Filtering and provenance logic live in `src\lib\catalogue.ts`. Export schema `1.3.0` adds the `pqc` assessment to each record without changing the existing `algorithms` array.

`src\data\researched-pqc.ts` records the separate PQC review for every surface, dated **2026-12-05**. **Supported** means the sources document a PQC capability within the stated scope; **Not supported** means the documented options rule it out for that scope; **Not documented** means the available evidence does not establish support. None is a compliance decision. Check each connection, certificate and key hierarchy against the applicable mandate; TLS 1.3, AES-256 and HSM-backed custody do not establish overall PQC support.

Documentation link review is deliberately separate from capability verification. A populated `checkedOn` means the destination and relevant topic were reviewed on that date; it does not verify all product claims or reflect a deployed resource. `null` means link review is still pending. Some references also contain configuration instructions, so the two links may point to different sections of one page. Provider-managed Microsoft 365 HTTPS does not receive a misleading tenant cipher-configuration link.

Each record separates:

1. Boundary, direction, scope and encryption granularity.
2. Protocols and exact cryptographic constructions.
3. Preferred, default and required behaviour; observed traffic is not collected.
4. Configuration ownership and available controls.
5. CMK and HSM support, specific stores/providers and the wrapping relationship.
6. Plaintext access, implementation constraints and contextual guidance.
7. Sources, reviewer, last verification date and next review.

The initial documentation review is dated **2026-09-09**, with a **2026-12-08** maintenance review target (90 days). These dates describe catalogue research, not product availability or retirement. The owner explicitly identifies AI-assisted review and pending human sign-off. `evidence[].claims[]` contains a source-supported summary and the fields it substantiates; `research.gaps` records what the cited sources or review did not establish. Recommendations in `preferred` and `guidance` must not be mistaken for service defaults.

Before changing a record to `Verified`, a qualified human reviewer must establish the exact feature/SKU/cloud/client scope, validate **each** claim against current first-party documentation, resolve material gaps, and record their identity and dates (`YYYY-MM-DD`). A source URL alone is insufficient. Source-reviewed records require claim mappings and review metadata; the UI separately marks incomplete or overdue reviews. No roadmap or traffic measurement is inferred.

`Not assessed`, `Provider-dependent` and `Not applicable` are deliberately distinct. A positive HSM filter excludes provider-dependent/unknown cases; a field-level filter uses granularity, not CMK availability. CBC is classified for the specific construction, not ranked as a universal vulnerability.

The first pass deliberately leaves undocumented cipher modes, provider-internal behavior and untested client/SKU combinations unresolved. A precise source assertion can coexist with these gaps; `Source-reviewed` is not a claim that everything about a product is known.

This prototype is deliberately not a live configuration checker, tenant inventory, policy engine or official Microsoft publication. Product-owner review, source-change monitoring and customer-specific assessment remain necessary before assurance conclusions.

### Business applications and analytics

The new **Business applications** and **Analytics** categories add 11 source-reviewed surfaces, bringing the catalogue to 33 surfaces across 20 products. Coverage focuses on core cloud boundaries rather than every application, workload, connector or client:

| Family | Core coverage |
| --- | --- |
| Power Platform | Dataverse service TLS connections and environment data protection |
| Dynamics 365 | Dataverse-based application data, Finance & Operations data and cloud transport |
| Microsoft Fabric | Service transport, OneLake data and the applicable workspace key-management boundary |
| Power BI | Cloud service transport, default persisted data/metadata encryption and imported semantic-model BYOK |

Shared infrastructure does not establish identical encryption controls. Dataverse-based Dynamics applications and Finance & Operations need separate scopes; Fabric workspace key controls and Power BI BYOK are not interchangeable guarantees. Column security, row-level security and CMK custody must not be mistaken for field-level encryption. Exports, external sources, shortcuts and connector hops remain outside a record unless explicitly included.

The Dataverse and Finance & Operations transport sources both list GCM and CBC suites; Dataverse also documents TLS 1.3, whereas Finance & Operations documents only TLS 1.2. Fabric documents inbound TLS 1.3 negotiation but not a complete suite list. Unpublished storage cipher modes remain `Not assessed`, even when CMK or HSM-backed wrapping keys are supported. Default OneLake and Power BI storage cards mark optional customer-key coverage as `Provider-dependent`; positive HSM filtering uses the separately scoped workspace-CMK and imported-model BYOK cards.

Each added record retains the same documentation, configuration-guide, evidence, comparison and JSON-export experience. Absence of a configuration link on a provider-managed transport record means no applicable customer setting was established, not missing encryption.

## Deploy a research preview on Azure

The repository includes Bicep templates and an Azure Developer CLI (`azd`) project for Azure Container Apps. The templates use non-root NGINX on port 8080, HTTPS-only ingress, and a health endpoint at `/healthz`. The build runs in Azure Container Registry (ACR), so you do not need a local Docker engine.

You need the Azure CLI, `azd`, and an identity that can deploy resources, assign the registry role, and run ACR builds. Sign in to the appropriate Azure directory, then use your own environment name, subscription ID, and region:

```powershell
azd auth login
azd env new '<environment-name>'
azd env set AZURE_SUBSCRIPTION_ID '<subscription-id>'
azd env set AZURE_LOCATION '<azure-region>'
azd provision --preview
```

Review the provisioning preview before you create resources. Run `azd provision`, then confirm the image-pull identity has `AcrPull` scoped to the registry. Keep registry admin credentials disabled. After the role assignment takes effect, deploy the app:

```powershell
azd deploy web
azd show
```

For later content updates, select the same environment, run the local build and checks, and run `azd deploy web` again. Keep environment and authentication state out of Git and the container build context.

### Operations and boundaries

NGINX sends a restrictive CSP, HSTS and other browser security headers. Scripts, styles and fonts are local; inline styles are allowed for React/Radix presentation, but inline scripts are not. Hashed assets cache for one year; HTML and theme bootstrap revalidate. Unknown paths return 404; application navigation uses query parameters. `frame-ancestors 'none'` intentionally prevents embedding the hosted site in an iframe.

There are no browser analytics or tenant/API integrations. Azure operational logging still exists. NGINX access logs contain method, path, status and response size, but omit client IP, query string and referrer; `/healthz` requests are not access-logged. Platform logs and Azure access controls remain separate.

Inspect revisions and logs through the app in the Azure portal. The templates allow the app to scale to zero, which can cause a cold start. ACR can incur charges while the app is idle. A Log Analytics ingestion cap does not limit total Azure spending. The templates do not configure zone redundancy or a second region.

**Cleanup is destructive.** Before using `azd down`, confirm the selected subscription, environment, and resource group. The command removes resources rather than pausing them.

## Implementation

React 19, TypeScript, Vite, Radix Dialog and Lucide icons. Styling uses local Clawpilot light/dark theme tokens and native system fonts. Unit tests use Node's built-in runner; no test-framework service is required. Build output is in `dist`.
