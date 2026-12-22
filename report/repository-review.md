# AOP Builder release review

22 December 2026 • GitHub repository review and release decisions

The existing FY 2026–27 generator, original template and rules are the baseline. The founder workspace adds a source-linked financial due diligence workpaper for historical figures, monthly drill-down, filtered variance review and CSV export. Recorded source references are user assertions; the app does not authenticate documents or independently verify financial statements. Previous plans remain valid. No historic customer figures were inferred from examples.

## Reference decisions

Each entry records the repository reviewed and the resulting decision. Product patterns informed native components. Reviewing a repository does not imply installing its dependencies or reproducing its interface.

| # | Repository | Decision |
|---:|---|---|
| 1 | [vercel/nextjs-portfolio-starter](https://github.com/vercel/nextjs-portfolio-starter) | Keep the generator as the main entry point and link directly to each founder tool. |
| 2 | [withastro/astro](https://github.com/withastro/astro) | Borrow selective interactivity. The personal workspace runs in the browser without a framework migration. |
| 3 | [withastro/starlight](https://github.com/withastro/starlight) | Give each major view a stable fragment and support direct links into diligence. |
| 4 | [Shopify/dawn](https://github.com/Shopify/dawn) | Use variant-style what-if selection in the existing volume scenario without changing baseline inputs. |
| 5 | [vercel/commerce](https://github.com/vercel/commerce) | Keep a consistent selection-to-summary journey across unit inputs and the consolidated forecast. |
| 6 | [calcom/cal.diy](https://github.com/calcom/cal.diy) | Selecting a month in the performance chart opens that month's review and actual input. |
| 7 | [midday-ai/midday](https://github.com/midday-ai/midday) | Adopt overview-to-detail navigation in the monthly performance chart. |
| 8 | [plausible/analytics](https://github.com/plausible/analytics) | Pair period comparison with below-forecast and missing-actual filters and a full-year CSV. |
| 9 | [discourse/discourse](https://github.com/discourse/discourse) | Preserve discussion context through saved revisions and owner notes. A forum adds little to a confidential plan. |
| 10 | [openstatusHQ/openstatus](https://github.com/openstatusHQ/openstatus) | Represent missing evidence and unresolved discrepancies explicitly. An uptime feed is outside the product. |
| 11 | [WordPress/block-development-examples](https://github.com/WordPress/block-development-examples) | Keep each enhancement scoped to a section and preserve existing data bindings. No WordPress runtime. |
| 12 | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | Use consistent cards, fieldsets, spacing and action hierarchy in the existing design. |
| 13 | [radix-ui/primitives](https://github.com/radix-ui/primitives) | Retain the native saved-plan dialog and keyboard interaction. No additional dialog dependency. |
| 14 | [adobe/react-spectrum](https://github.com/adobe/react-spectrum) | Label amount/reference pairs explicitly and make chart values available to keyboard users. |
| 15 | [vuetifyjs/vuetify](https://github.com/vuetifyjs/vuetify) | Vue-specific implementation is incompatible with the current React and HTML UIs. |
| 16 | [huntabyte/bits-ui](https://github.com/huntabyte/bits-ui) | Svelte components would duplicate the existing stack. Use semantic native controls. |
| 17 | [bigskysoftware/htmx](https://github.com/bigskysoftware/htmx) | Keep incremental monthly updates and reuse the existing server-backed team workflow. |
| 18 | [alpinejs/alpine](https://github.com/alpinejs/alpine) | Use small local state updates for workpapers and monthly filters without a second reactive framework. |
| 19 | [react-hook-form/react-hook-form](https://github.com/react-hook-form/react-hook-form) | Keep optional fields distinct from a known zero and validate signed historical inputs on import. |
| 20 | [davidjerleke/embla-carousel](https://github.com/davidjerleke/embla-carousel) | A carousel would hide evidence. Keep years, periods and figures directly accessible. |
| 21 | [motiondivision/motion](https://github.com/motiondivision/motion) | Chart updates use immediate state changes. Avoid animation in financial review. |
| 22 | [Leaflet/Leaflet](https://github.com/Leaflet/Leaflet) | No location-dependent decision needs a map in this release. |
| 23 | [TanStack/table](https://github.com/TanStack/table) | Add reusable monthly row filters while preserving the underlying twelve-month dataset. |
| 24 | [TanStack/query](https://github.com/TanStack/query) | Keep revision conflicts explicit and reopen the authoritative revision before retrying a stale edit. |
| 25 | [TanStack/virtual](https://github.com/TanStack/virtual) | A twelve-row monthly table does not need virtualization. Retain native table semantics. |
| 26 | [chartjs/Chart.js](https://github.com/chartjs/Chart.js) | Borrow paired forecast/actual bars with month drill-down and an equivalent text table. Use native rendering. |
| 27 | [microsoft/playwright](https://github.com/microsoft/playwright) | Exercise the evidence register, calculations, filters, saved revisions and responsive interface through the browser. |
| 28 | [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | Run automated accessibility checks on the new review view and repair actionable violations. |
| 29 | [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse) | Keep the new financial views local and dependency-light. Lighthouse is a future performance baseline. |
| 30 | [vercel/next.js](https://github.com/vercel/next.js) | Retain the live Next.js routing, calculation endpoints, generator and Word/PDF controls. |
| 31 | [django/django](https://github.com/django/django) | Include the existing authenticated company workspace, role checks and version history. |
| 32 | [actualbudget/actual](https://github.com/actualbudget/actual) | Keep actuals, assumptions and adjustments distinct and support revisioned financial workpapers. |
| 33 | [recharts/recharts](https://github.com/recharts/recharts) | Use linked chart selection and detail state with the existing render layer instead of a second chart library. |
| 34 | [exceljs/exceljs](https://github.com/exceljs/exceljs) | Export evidence and monthly review as spreadsheet-compatible CSV. Native formatted XLSX remains future scope. |
| 35 | [pgvector/pgvector](https://github.com/pgvector/pgvector) | Defer vector indexing; the workspace currently needs exact evidence references and deterministic calculations. |
| 36 | [modelcontextprotocol/typescript-sdk](https://github.com/modelcontextprotocol/typescript-sdk) | Defer a hosted MCP service until tool authorization and audit controls are ready. |
| 37 | [grafana/k6](https://github.com/grafana/k6) | Separate performance exercises from release smoke tests. Prior local load results are not production capacity evidence. |

## Verification scope

The browser smoke test covered historical earnings adjustments, negative net debt, unexplained revenue differences, evidence references, revision reopening, CSV export, monthly chart navigation, zero actuals and mobile overflow. An automated axe check on the mobile due diligence view found no WCAG 2/2.1 A/AA violations in the tested state. PostgreSQL regression tests covered company isolation, revisions, roles, session checks and stale writes. This is not a financial audit, a complete accessibility certification or a production load test.

## Source continuity

The original production deployment used Git commit e38e8cb, unavailable from the current GitHub repository. A Vercel preview successfully rebuilt the generator using its existing content-addressed source files. Release tools in this repository reproduce that composition with the changed layout and new workspace. The original reusable Vercel source dependencies remain a recovery dependency until the historical Git source is restored. No private classroom documents or client workpapers are committed. Shared company data uses a dedicated database, aop_studio, in the existing Neon AOP Builder project.

