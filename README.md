# Fieldwork — Freelancer Management System

![Fieldwork logo](logo.svg)

Fieldwork is a **local-only, sample-data freelancer studio dashboard** built with static HTML, CSS and native JavaScript modules. It is a GitHub Pages-friendly example project for learning workflows, relational data, browser persistence and basic financial arithmetic.

> **Demo only.** Use synthetic labels and descriptions. Do not enter real client information, confidential projects, actual billing records or payment details. No accounts, backend, payment processing, tax calculations or legally valid invoices are provided.

## Workflows

| View | Features |
| --- | --- |
| Overview | Active projects, deadline tracker, time totals and unbilled estimates |
| Clients | Create/edit/delete sample client labels with linked-project protection |
| Projects | Client association, due date, rate in integer USD cents, planning/active/completed/paused status |
| Milestones | Track deliverables, mark done/reopen, filter and search |
| Time log | Record minutes and dates, snapshot rates, edit or delete unbilled entries |
| Invoice drafts | Capture all unbilled entries for one project; maintain immutable line totals and prevent duplicate billing |
| Deadline planner | Rolling UTC horizon, overdue/due-today/next-seven-days counts and editable linked work |
| Work history | Bounded local activity records for successful creates, edits, deletes and status changes; not secured audit logs |
| Reports & export | Filtered project operational totals and downloadable CSV with integer-cent estimates |
| Data manager | Collection counts, local sample JSON snapshot download and confirmed sample reset |

Invoice draft amounts use integer cents and per-line rounding: minutes × hourly rate cents ÷ 60. Marking a draft "Ready" does not send it or create a real bill. Switch back to Draft to delete and release linked entries. Existing time entries keep their original rate when a project's hourly rate changes.

## Quick start

No runtime dependencies or build step needed. Use a local HTTP server for ES modules:

    python3 -m http.server 8000

Open http://localhost:8000 and explore the sample data. Browser localStorage is used only on this device and origin; the reset control restores the sample records. The app uses in-memory changes if browser storage is unavailable. No data is sent or shared across users or devices.

Run automated checks with Node.js 20+:

    npm test
    npm run check

## GitHub Pages

1. Fork this public repository and use the default main branch.
2. Open **Settings → Pages**, choose **Deploy from a branch**, select main and /(root), then save.
3. Wait for deployment and open the Pages URL. All paths are relative; hash navigation works without server-side routing.

## Feature guide

All ten workflows in the table above are working, navigable views. List views have search and context-appropriate filters; the overview links directly to deadline planner, work history, reports and data manager.

- To see the **deadline planner**, create a sample milestone with today's, a past or a future due date and return to the planner. Completed work is excluded from overdue counts. No alarms or outbound reminders are sent.
- **Work history** records successful browser-local changes with record kind, ID, timestamp and action. The newest 120 entries are retained; status changes show previous and current status. Free-text fields are not copied to the log. The log is mutable local demo state, not a production audit mechanism.
- **Reports & export** shows project time, milestone completion, unbilled estimates, draft and ready values. Its CSV reflects the selected project and search filter. Amount columns are integer USD cents; text is escaped and leading spreadsheet formula indicators are neutralized.
- **Data manager** shows counts, downloads a local sample JSON snapshot for inspection, and provides the same confirmed reset as the sidebar. Reset restores sample data and clears history. Import/restore from a file is not implemented.

**Not implemented:** file import, actual invoicing/payment, tax calculation, live notifications, user accounts, multi-device synchronization, secure auditing, backend storage or role management. These are considerations for a different production system; no inactive controls pretend to offer them.

## Architecture

- index.html / styles.css: responsive accessible workspace shell.
- model.js: sample seed, pure state operations, validation, persistence and integer-cent calculations.
- app.js: navigation, views and local CRUD dialogs; dynamic text is HTML-escaped.
- tests.test.js: Node domain tests (including deadlines, local event history, CSV and project totals) and ten-view app entrypoint rendering smoke.
- .github/workflows/tests.yml: CI tests.

This sample intentionally has no authentication, encryption, database server, actual invoices, tax engine, customer contact fields or production security assurances. Do not deploy it for actual business administration.

## Contribute

Feedback, feature ideas and questions are welcome through GitHub Discussions; report reproducible bugs in Issues. Use synthetic records only. Read [CONTRIBUTING.md](CONTRIBUTING.md) and keep pull requests focused.

Possible roadmap ideas (not claimed as open issues): date-range report filters, a print-friendly demo invoice, milestone reorder, keyboard accessibility regression automation, and a separately validated sample snapshot import.

MIT licensed. See [LICENSE](LICENSE).


## First-visit walkthrough and feature guide

The first visit opens an interactive step-by-step guide. Choose Next or Back, skip/close at any time, or open the feature described in the current step. The **Explore guide** button lets you reopen it. Completion stays in your browser; clearing browser storage may show it again. The guide does not edit or submit records.

### Welcome to Fieldwork
Explore a freelancer workspace with supplied sample clients, projects and billing drafts. No real client data, accounts, payments, or live invoices; changes stay in this browser.

### Organize clients and projects
Add a client label beginning with Demo Client, create a linked project with status/due date, and set a sample hourly rate in integer USD cents.

### Plan deliverables
Create milestones, update completion status and inspect rolling due-date buckets in Deadline planner. Completed work is not shown as overdue.

### Log sample work
Record a project, date and minutes in Time log. Existing entries retain their snapshotted rate; selection and search narrow the list.

### Review invoice drafts
Generate a sample draft from unbilled entries. View details, mark Ready or return it to Draft. Linked entries are locked, and nothing is sent or charged.

### Explore reports and data
Inspect local Work history, view filtered operational totals and download exact-cent CSV from Reports. Data manager downloads an inspection-only JSON snapshot and offers a confirmed reset.


## Welcome and live visual insights

The original local SVG hero represents the studio workspace. Project progress, logged time and milestone status visualizations derive from current sample records. Share ideas and feedback via [GitHub Discussions](https://github.com/Vikram-Pagadala/freelancer-management-system/discussions); report reproducible bugs in Issues.
