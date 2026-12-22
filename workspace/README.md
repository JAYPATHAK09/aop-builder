# AOP Studio • Founder workspace
## Shared company edition
Run `sh Start-AOP-Studio.command` from this folder for accounts, company access and versioned plans. See shared/README.md for PostgreSQL and team roles.

## Single-user edition
Requires Python 3.9 or newer. Extract the complete folder, open a terminal in it and run:

    python3 server/app.py

Open http://localhost:8765 in your browser. On Windows, use py -3 server/app.py. Your saved revisions are kept in ~/.aop-studio/plans.sqlite. Use --port or --db to choose another port or database. Stop the server with Ctrl+C.

The local server is a single-user application bound to loopback. Opening public/founder-plan.html directly uses IndexedDB for revision history in the current browser. Download JSON in Plan settings to move a plan between the two editions or back it up. Each Save revision is explicit. Reopen an earlier revision from Saved plans to inspect it or save it as a new revision.

## First session
1. Open Plan settings and enter the company, planning region, reporting currency, fiscal start and annual revenue target.
2. In Business units, choose the model for each unit and enter volume and price assumptions. All money inputs use the reporting currency in base units.
3. Enter the cost budget in Financial plan to calculate gross profit and EBITDA. Record planned capex separately.
4. Open Overview and move the volume slider to explore a temporary revenue scenario. Assign the decision owner and next action.
5. Enter monthly revenue in Monthly review. Variance currently uses even monthly phasing of the latest driver forecast.
6. Save a revision. Use Saved plans to reopen it. Concurrent edits produce a conflict notice and keep your working draft available to save separately.

Existing version-1 JSON files can be imported. Missing budget fields remain unknown until entered. Region controls number formatting, while currency and fiscal start are explicit. Changing the currency relabels all amounts after confirmation and performs no FX conversion.

Production identity, multi-company access, PostgreSQL, cloud deployment and capacity testing are specified in ARCHITECTURE.md. The link in Plan settings opens the existing hosted full-document generator independently.
