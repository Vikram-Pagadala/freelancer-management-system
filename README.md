# Fieldwork — Freelancer Management System

![Fieldwork logo](logo.svg)

Fieldwork is a **freelancer studio dashboard** built with static HTML, CSS and native JavaScript modules. It is a GitHub Pages-friendly open-source workspace for project operations, appointments and reports.

> **Sample records & browser-local access.** Use synthetic labels and descriptions. Do not enter real client information, confidential projects, actual billing records or payment details. The public sample sign-in is not secure authentication. No backend, payment processing, live appointments, tax calculations or legally valid invoices are provided.

## Workflows

| View | Features |
| --- | --- |
| Overview | Active projects, deadline tracker, time totals and unbilled estimates |
| Clients | Create/edit/delete sample client labels with linked-project protection |
| Projects | Client association, due date, rate in integer INR paise, planning/active/completed/paused status |
| Appointments | Schedule local online or physical meetings linked to projects; validate date, time, duration and overlaps |
| Locations | Illustrated studio map and location list, including online meetings; no external tracking or real directions |
| Milestones | Track deliverables, mark done/reopen, filter and search |
| Time log | Record minutes and dates, snapshot rates, edit or delete unbilled entries |
| Invoice drafts | Capture all unbilled entries for one project; maintain immutable line totals and prevent duplicate billing |
| Deadline planner | Rolling UTC horizon, overdue/due-today/next-seven-days counts and editable linked work |
| Work history | Bounded local activity records for successful creates, edits, deletes and status changes; not secured audit logs |
| Reports & export | Filtered project operational totals and downloadable CSV with integer-paise estimates |
| Data manager | Collection counts, local sample JSON snapshot download and confirmed sample reset |

Invoice draft amounts use integer paise and per-line rounding: minutes × hourly rate paise ÷ 60. Marking a draft "Ready" does not send it or create a real bill. Switch back to Draft to delete and release linked entries. Existing time entries keep their original rate when a project's hourly rate changes.

## Quick start

No runtime dependencies or build step needed. Use a local HTTP server for ES modules:

    python3 -m http.server 8000

Open http://localhost:8000 and sign in with the public sample credentials: email `admin@fieldwork.com`, password `Admin#9999`. On the entrance screen, select **Fill account details** in the Shared sample account card, then select **Open sample workspace →**. You can also type the shown credentials yourself. Sign out clears the tab session. The login screen is a browser-local navigation experience and not actual authentication. Use the same credentials on [GitHub Pages](https://vikram-pagadala.github.io/freelancer-management-system/). Browser localStorage is used only on this device and origin; the reset control restores the sample records. The app uses in-memory changes if browser storage is unavailable. No data is sent or shared across users or devices.

Run automated checks with Node.js 20+:

    npm test
    npm run check

## GitHub Pages

1. Fork this public repository and use the default main branch.
2. Open **Settings → Pages**, choose **Deploy from a branch**, select main and /(root), then save.
3. Wait for deployment and open the Pages URL. All paths are relative; hash navigation works without server-side routing.

## Feature guide

All twelve workflows in the table above are working, navigable views. List views have search and context-appropriate filters; the overview links directly to deadline planner, work history, reports and data manager.

- To see the **deadline planner**, create a sample milestone with today's, a past or a future due date and return to the planner. Completed work is excluded from overdue counts. No alarms or outbound reminders are sent.
- **Work history** records successful browser-local changes with record kind, ID, timestamp and action. The newest 120 entries are retained; status changes show previous and current status. Free-text fields are not copied to the log. The log is mutable local sample state, not a production audit mechanism.
- **Reports & export** shows project time, milestone completion, unbilled estimates, draft and ready values. Its new report selector also offers dated time entries and invoice drafts, with matching date/status/group/search filters and print-only reporting. New CSV amount headings explicitly say INR paise; programmatic CSV and JSON retain legacy `Cents` field names for compatibility but values represent paise. No FX conversion is applied; text is escaped and leading spreadsheet formula indicators are neutralized.
- **Data manager** shows counts, downloads a local sample JSON snapshot for inspection, and provides the same confirmed reset as the sidebar. Reset restores sample data and clears history. Import/restore from a file is not implemented.

**Not implemented:** file import, actual invoicing/payment, tax calculation, live notifications, user accounts, multi-device synchronization, secure auditing, backend storage or role management. These are considerations for a different production system; no inactive controls pretend to offer them.

## Architecture

- index.html / styles.css: responsive accessible workspace shell.
- model.js: sample seed, pure state operations, validation, persistence and integer-paise calculations.
- app.js: navigation, views and local CRUD dialogs; dynamic text is HTML-escaped.
- tests.test.js: Node domain tests (including deadlines, local event history, CSV and project totals) and twelve-view app entrypoint rendering smoke.
- .github/workflows/tests.yml: CI tests.

This workspace intentionally has no secure authentication, encryption, database server, actual invoices, tax engine, customer contact fields or production security assurances. Do not deploy it for actual business administration.

## Contribute

Feedback, feature ideas and questions are welcome through GitHub Discussions; report reproducible bugs in Issues. Use synthetic records only. Read [CONTRIBUTING.md](CONTRIBUTING.md) and keep pull requests focused.

Possible roadmap ideas (not claimed as open issues): a print-friendly sample invoice, milestone reorder, keyboard accessibility regression automation, and a separately validated sample snapshot import.

MIT licensed. See [LICENSE](LICENSE).


## First-visit walkthrough and feature guide

After opening the sample workspace for the first time, an interactive step-by-step guide appears. Choose Next or Back, skip/close at any time, or open the feature described in the current step. The **Explore guide** button lets you reopen it. Completion stays in your browser; clearing browser storage may show it again. The guide does not edit or submit records.

### Welcome to Fieldwork
Explore a freelancer workspace with supplied sample clients, projects and billing drafts. Only use sample records. No real client data, payments or live invoices; changes stay in this browser.

### Organize clients and projects
Add a client label beginning with Demo Client, create a linked project with status/due date, and set a sample hourly rate in integer INR paise.

### Plan appointments
Create a project-linked meeting at a fixed local date/time and choose online or one of the illustrated meeting locations. Overlapping scheduled times are rejected. Nothing is sent or reserved externally.

### Plan deliverables
Create milestones, update completion status and inspect rolling due-date buckets in Deadline planner. Completed work is not shown as overdue.

### Log sample work
Record a project, date and minutes in Time log. Existing entries retain their snapshotted rate; selection and search narrow the list.

### Review invoice drafts
Generate a sample draft from unbilled entries. View details, mark Ready or return it to Draft. Linked entries are locked, and nothing is sent or charged.

### Explore reports and data
Inspect local Work history, view filtered operational totals and download exact-paise CSV from Reports. Data manager downloads an inspection-only JSON snapshot and offers a confirmed reset.


## Welcome and live visual insights

The original local SVG hero represents the studio workspace. Project progress, logged time and milestone status visualizations derive from current sample records. Share ideas and feedback via [GitHub Discussions](https://github.com/Vikram-Pagadala/freelancer-management-system/discussions); report reproducible bugs in Issues.

## Communication drafts / WhatsApp

Choose **WhatsApp drafts** near the top of the local workspace. The page suggests a generic message purpose based on the current workflow. Select a template, review, then choose **Open WhatsApp** to open the unedited template in WhatsApp and select a recipient yourself. Edit and copy a draft locally; edited drafts never enter the WhatsApp URL. No recipient is preset. Messages are not sent automatically, no API or webhook is used, and no record is accessed by the draft feature. Never enter personal, medical, employee, student, financial, account, or other sensitive information. The chosen fixed template is handed to WhatsApp only on your explicit click.

## Staff & payroll

Open the sample workspace and choose **Staff & payroll** near the top of the workspace.

1. **Employees:** add or edit sample staff labels, roles, and hourly rates (integer paise).
2. **Leave:** request inclusive dates, then approve or decline. Resolve conflicting shifts before approval.
3. **Shifts:** select an employee, date and same-day start/end; overlapping shifts and approved leave are rejected.
4. **Payroll:** choose a date range and calculate illustrative gross pay from scheduled minutes and the current sample hourly rate, rounded per employee. This is not attendance verification, statutory payroll, a payslip, a shared HR database, or an actual payment.

The workforce area is browser-local and separate from other record models, including existing staff or payroll records. Use fictional labels and amounts; do not enter real employee information. Reset only workforce sample records from the staff workspace. For a dedicated payroll workflow, explore [PayLedger](https://vikram-pagadala.github.io/payroll-management-system/). Send feature ideas through this project's GitHub Discussions.


## Interaction and accessibility

Short press feedback, disclosure transitions and success/error feedback use one motion language in light and dark mode. Successful record changes use a small check reveal; informational and failed actions remain distinct. Reduced-motion preferences disable these effects. Native scrolling and keyboard workflows are preserved. No new library or backend is required.

### Reports & exports
Choose **Reports & export** in navigation. Select Project snapshot (due date), Time log (logged work date), or Invoice drafts (creation date). Set optional inclusive dates, status, group or search; select **Apply filters**. **Download CSV** and **Print / Save as PDF** export matching rows only; **Reset filters** restores all records. Project snapshot totals are lifetime totals for projects selected by due date, while time and invoice reports use actual dated transactions. Currency columns in CSV are integer INR paise; on screen display is ₹. No accounting/payment function is implied.
