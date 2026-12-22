# Founder AOP workspace
## Product boundaries
A CEO sets the target and decides where to allocate capital. Business-unit heads own drivers and monthly variances. Finance owns historical actuals, units, assumptions and reconciliations. A facilitator can assign illustrative cases in a distinct workshop workspace. Publish only synthetic or explicitly cleared examples.

Use one planning schema. Region config supplies locale, fiscal calendar, base currency, display scale and applicable accounting assumptions. Sector config supplies operational drivers, KPI definitions, supported revenue recognition methods and review checks. Company overrides are versioned. A group can include several sectors. Consolidate using approved FX rates and intercompany eliminations. Capture country of incorporation, operating country, hosting region and currency separately. A region choice must never imply consent to cross-border processing. For India offer INR, lakh/crore and an April start as editable defaults. For Global ask for country, reporting currency, fiscal start and treatment of indirect taxes. Use ISO currencies, decimal money and explicit units. Do not ship a universal tax rule.

## Planning workflow
1. Create a company, region and one or more operating units. Choose founder or workshop context. Offer a source-cleared sample in each supported industry.
2. Record business purpose, SWOT and current position. Import historical actuals with source locations. Require a decision on ambiguous fiscal periods and units before incorporation.
3. Set targets and drivers by unit. Build the balanced scorecard across financial, customer, internal process and learning perspectives. Store formula, owner, baseline, target, source, frequency and justification.
4. Calculate revenue, P&L, working capital, capex, cash, hiring and scenarios. Show assumptions beside outputs. Distinguish management target, driver forecast, actual and missing input.
5. Reconcile quarterly and annual totals, profit to cash, financing to capex, capacity to sales and hiring to payroll. Ask the founder for evidence where a target depends on significant price, volume or utilisation changes. Exceptions carry severity, affected field, owner and next action.
6. Approve an immutable version. Generate the ten-part Word plan, short board deck and Excel tracker from the same version. Monthly review compares actuals against the approved plan and keeps the latest forecast separate.

## Deployment and domain
Keep the existing Next.js URL and routing during migration. Recover production commit e38e8cb into a separate private branch, run its regression suite, then compare rules, Word output and the existing reference case against production. GitHub main f09017e previously showed an older generator. Recheck both SHAs before release. The sample module can be copied into the Next app's public directory and opened at /founder-plan.html. Its link to the established complete annual builder opens a separate workflow. Transferring reviewed inputs should use a versioned adapter only after region, year, sector and unit semantics match.

Choose one initial provider. Keep GitHub Actions with workload identity, isolated cloud projects for staging and production, versioned OCI images, schema migrations with rollback-compatible releases and staged traffic promotion. Map a domain you own, for example plan.<your-domain>, via managed DNS to the edge. Verify domain ownership, issue managed TLS, route /api on the same origin and reserve a separate staging hostname. Keep production databases, storage and queues private. Google Cloud SDK and Azure CLI manage infrastructure. Runtime is a managed container service.

| Role | Google Cloud | Azure |
|---|---|---|
| Public routing and protection | External HTTPS Load Balancer, Cloud Armor, Cloud DNS | Front Door with WAF, Azure DNS |
| Frontend, stateless API and worker | Cloud Run services, Cloud Run Jobs for batch | Container Apps and Container Apps Jobs |
| Identity | Identity Platform or enterprise OIDC | Entra External ID or enterprise OIDC |
| Transactional store | Cloud SQL PostgreSQL with private connectivity | Azure Database for PostgreSQL Flexible Server with private networking |
| Documents and job dispatch | Private Cloud Storage, Cloud Tasks with authenticated push | Private Blob Storage, Service Bus and queue-triggered workers |
| Keys, telemetry and audit | Secret Manager, Cloud KMS, Cloud Logging and Monitoring | Key Vault, Azure Monitor and Application Insights |

## Data model and API
PostgreSQL tables: organizations, memberships, business_units, sector_pack_versions, fiscal_periods, plans, plan_versions, scenarios, driver_values, financial_lines, kpi_definitions, observations, actions, reviews, review_findings, source_documents, source_chunks, exports, jobs, outbox, audit_events. Scope each business row by organization. Composite foreign keys include organization_id to prevent cross-tenant references. Unique keys cover plan version + unit + period + metric + scenario. Money uses NUMERIC and currency code, explicit source unit and canonical base amount. Persist parameter versions, source page/slide, author, time, effective dates and approval state. Keep original uploads as private objects. SQL holds their metadata, checksums and lifecycle. Full-text retrieval first. Optional pgvector similarity runs inside the same tenant authorization boundary.

| Endpoint | Behaviour |
|---|---|
| POST /v1/plans | Enforce membership, validate sector and region, create draft |
| PATCH /v1/plans/{id}/drivers | Require expected version through If-Match, return 409 on stale edit |
| POST /v1/imports | Issue short-lived tenant-scoped upload grant and validate file type and size |
| POST /v1/plans/{id}/runs | Submit generation, review or export with Idempotency-Key and immutable version; return 202 plus job URL |
| GET /v1/jobs/{id} | Return authorized status, progress or retry guidance |
| POST /v1/plans/{id}/approvals | Require approver role, expected version and reconciled blocking errors |
| PUT /v1/units/{id}/actuals/{period} | Upsert reviewed actuals with audit history |
| GET /v1/exports/{id} | Check membership each time and issue short-lived download grant |

In one transaction write a run, its input version and an outbox event. Dispatch with retries. Workers acquire leases, checkpoint progress, deduplicate results, retry transient failures and dead-letter exhausted jobs. Store status and immutable output before acknowledging. A client retry reuses the same job ID. Per-tenant fair queues and quotas prevent one bulk import consuming available model capacity. Deterministic calculations own money. AI returns schema-validated commentary and linked findings. Keep AI opt-in for each workspace, including document-sharing settings.

## MCP
Expose narrow tools for approved integrations such as list_plans, get_kpi_variance and explain_assumption. Use an OAuth-protected MCP endpoint backed by the application service. Validate audience and scopes, bind the selected organization on the server, enforce plan permissions and log tool access. Any future write tool creates a draft change for review. MCP clients receive scoped plan data. Database credentials and unbounded SQL tools stay inside the service.

## Capacity and acceptance
Design separately for 1,000 in-flight interactive requests and a burst of 1,000 generation submissions. Concurrency is not requests per second. Illustrative starting envelope: 40 in-flight lightweight requests per API replica across 25 warm replicas gives 1,000 nominal slots. Reserve headroom, e.g. 32 replicas for the peak, then tune from CPU, memory and p95 evidence. Sustained 1,000 RPS at 0.5 s average service time implies about 500 in flight before queueing. Derive worker count from observed job duration, tokens/minute, provider reservations and the business completion deadline. For example 1,000 jobs taking 30 s each need about 50 active slots to drain in 10 minutes before overhead. Budget and quota approval come before choosing this as an SLO.
Use a transaction pooler or managed pooling, set a total connection budget including workers and failover, and size max replicas against that limit. Keep exports and model calls out of request threads. Serve immutable public assets through CDN. Tenant-private reports use authenticated storage. Consider dashboards cached by tenant and plan version.
In staging run mixed authenticated reads, edits and a synchronized submission burst, then soak for 30 minutes. Proposed gates: p95 ordinary reads below 500 ms, p95 enqueue below 1 s, <1% failed requests, zero lost/duplicated jobs, zero cross-tenant reads. Measure queue age, worker p95 completion, provider throttling, DB pool saturation and total cost per completed plan. Repeat after worker termination, model throttling and DB failover. No benchmark of live production was performed.

## Customer assurance
Use federation, MFA for privileged roles, least privilege, tenant checks at every API and storage boundary, PostgreSQL row-level policies with a non-owner application role, tenant-scoped retrieval and auditable exports. For uploads, quarantine and scan, apply size and expansion limits and parse in an isolated worker. Render imported text as data. Exclude prompts, documents, bearer tokens and planning figures from routine telemetry. Encrypt transport and managed storage, rotate secrets through workload identity and grant operational access just in time. Route backups, processing and model calls within agreed regions. Document exceptions and subprocessors.
Provide a customer-facing data-flow diagram, subprocessor and retention schedules, AI opt-in terms, export/deletion workflows and evidence of restore exercises. Record who approved a plan and who downloaded it. Test two tenants against every data path, including search, cached dashboards, exports and queued work. Set a recovery target with customers and demonstrate it through restores. Describe verified controls on the trust page. Obtain independent audit or legal review before making certification or jurisdiction-specific compliance claims.

## Reference implementations
- Financial workspace design: https://github.com/midday-ai/midday
- Accessible form controls: https://github.com/shadcn-ui/ui
- KPI tables: https://github.com/TanStack/table
- Workbook I/O: https://github.com/exceljs/exceljs
- Tenant-filtered semantic retrieval if needed: https://github.com/pgvector/pgvector
- MCP transport: https://github.com/modelcontextprotocol/typescript-sdk
- End-to-end journeys: https://github.com/microsoft/playwright
- Capacity verification: https://github.com/grafana/k6

## Release sequence
1. Reconcile the authoritative production source. Freeze a golden sample from the no-key workflow. Verify DOCX/PDF before interface migration.
2. Ship the regional setup and sector module to staging. Test a single hotel and a multi-unit operator with a CEO and finance lead. Measure successful unassisted plan creation and source correction.
3. Implement authenticated tenant storage, provenance, run jobs and workbook mapping. Exercise cross-tenant isolation, deletion and restore tests.
4. Prove concurrent load, queue drain and recovery in the chosen cloud. Add board exports, optional AI and scoped MCP after financial outputs reconcile.
