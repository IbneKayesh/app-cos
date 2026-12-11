# Society Management System

Co-operative society management app for memberships, savings, DPS and double-entry
accounting. The schema comes from `docs and files/pg-tables`.

- `app-back` — Node.js + Express + PostgreSQL API
- `app-front` — React + Vite, raw CSS (no UI framework)

## Requirements

- Node.js 20+
- PostgreSQL 14+ (a Docker container is fine)

## Backend

```bash
cd app-back
cp .env.example .env      # then set DATABASE_URL
npm install
npm run db:migrate        # applies every file in docs and files/pg-tables
npm run db:seed           # demo society, members, accounts and one journal
npm run dev               # http://localhost:4000
```

`npm run db:reset` drops the app tables and rebuilds them from scratch.

`.env` keys:

| Key | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | API port (default 4000) |
| `CORS_ORIGIN` | Frontend origin allowed to call the API |
| `SYSTEM_USER_ID` | Value written to `created_by` / `updated_by` |
| `DEFAULT_SOCIETY_ID` | `society_id` used when a request omits it |

Demo login: `ADM-0001` / `admin123` (also `MEM-0001` / `member123`).

## Frontend

```bash
cd app-front
npm install
npm run dev               # http://localhost:5173 (proxies /api to :4000)
```

`npm run build` writes a production bundle to `app-front/dist`.

## API convention

Every route is **POST** — there is no GET, PUT, PATCH or DELETE. Each resource
exposes the same five actions:

```
POST /api/members/list     { page, limit, q, status, member_group, ... }
POST /api/members/get      { id }
POST /api/members/create   { ...fields }
POST /api/members/update   { id, ...fields }
POST /api/members/delete   { id }
```

Resources: `societies`, `branches`, `chart-of-accounts`, `branch-ledgers`,
`financial-years`, `accounting-periods`, `parties`, `expense-categories`, `members`,
`member-accounts`, `products`, `savings-accounts`, `dps-accounts`, `dps-schedules`,
`fdr-accounts`, `loans`, `loan-schedules`, `loan-penalties`, `member-groups`.

Other routes:

```
POST /api/login              { member_no, login_password }
POST /api/dashboard/summary  {}
POST /api/members/profile    { id }
POST /api/journals/list      { page, limit, q, from, to, ... }
POST /api/journals/get       { id }
POST /api/journals/create    { ..., lines: [{ account_id, party_id, debit, credit, ... }] }
POST /api/transactions/fdr    { account_id, transaction_type, amount, date, cash_account_id }
POST /api/transactions/transfer       { from_type, from_account_id, to_type, to_account_id, amount, date }
POST /api/transactions/member-transfer { from_savings_account_id, to_savings_account_id, amount, date }
POST /api/transactions/expense        { expense_category_id, branch_id, cash_account_id, amount, date }
POST /api/loans/approve       { id, approval_date }
POST /api/loans/disburse      { id, cash_account_id, date }
POST /api/loans/collect       { id, cash_account_id, amount, date }
POST /api/loans/penalty       { id, cash_account_id, amount, penalty_date, reason }
POST /api/reports/profit-loss { from, to, branch_id }
POST /api/reports/balances    { account_type: "ASSET"|"LIABILITY", from, to, branch_id }
POST /api/reports/ledger      { account_id, party_id?, from, to, branch_id }
POST /api/reports/sub-ledger  { account_id, party_id?, from, to, branch_id }
POST /api/reports/party-trial-balance { from, to, branch_id, account_id? }
POST /api/reports/member-groups { from, to, branch_id }
POST /api/audit-logs/list     { page, limit, q, table_name, action, branch_id, from, to }
POST /api/audit-logs/get      { id }
POST /api/member-groups/detail { id }
POST /api/member-groups/add-member    { group_id, member_id, joined_date? }
POST /api/member-groups/remove-member { group_id, member_id }
POST /api/member-groups/collect       { group_id, deposit_date? }
POST /api/member-groups/draw          { group_id, winner_member_id?, payout_date? }
POST /health
```

Each table has its own router file in `app-back/src/routes/` (for example
`societies.routes.js`, `chart-of-accounts.routes.js`) with explicit SQL handlers
and its own validation, so table-specific rules can be added directly to that
file. Required columns are validated on create and on update, and `/list`
supports `q` plus the table's filters. The generic `resources.js` registry and
`crud.js` factory have been removed.

`/api/members/profile` returns the member plus their savings, DPS and FDR
accounts, member groups and linked journals.

Parties are sub-ledgers: every row in `b_parties` points at one
chart-of-accounts ledger (`account_id`). Savings, DPS, FDR, loan and expense
category records carry a required `party_id`, and every journal line must carry
a `party_id`, so posting always lands on a sub-ledger.

Loan lifecycle: create an `Applied` loan, `approve` it, `disburse` it (posts the
receivable voucher and generates the installment schedule), then `collect`
payments (principal reduces the receivable, the rest is profit income) and post
`penalty` vouchers when needed.

Member groups (rotating savings): a group runs with a configurable number of
members (`member_limit`, for example 12) and one equal `share_value` for every
member. Add members until the group is full, then `/collect` takes the same
share from each member for the next month and `/draw` pays the whole month's
collection to one member who has not won yet (omit `winner_member_id` for a
random winner). Collect and draw alternate until every member has won once;
the group is then marked `Completed`. Share value and member count are locked
after the first collection.

Audit trail: triggers on every business table write `b_audit_logs` rows with the
table, record, action (`INSERT`/`UPDATE`/`DELETE`), society, branch and both the
old and new row as JSONB. Every route change is captured without extra code.

Auto numbers: the server splits the numeric part of the existing numbers in the
same society, takes the highest and adds 1. Numbering is per society, so every
society starts at 1: member numbers (`MEM-001`), member account numbers
(`SAV-1001`, prefix from the product category), product codes (`SAV-001`), FDR
numbers (`FDR-2026-0001`), loan numbers (`LN-2026-0001`) and expense category
codes (`EXP-001`). Transaction (journal) numbers also carry the voucher date and
restart each day: `JV-11-12-26-0001`. Send the field empty (or omit it) and the
server assigns the next value. These fields are read-only in the forms — the number is
shown on edit and generated on create, and cannot be typed by the user.

Login checks `c_members.member_no` + `login_password` directly and returns the
member record. There are no tokens, sessions or rate limiting.

Journal creation validates that each line has either a debit or a credit and that
the entry balances, then writes the entry and its lines in one transaction.

## Screens

Dashboard, Society (`/society` — list plus a 12-column form grid), Members,
Member profile (`/members/:id` — savings, DPS and FDR accounts plus the groups
the member belongs to), Member Groups
(`/groups` — group settings, equal share value, members, monthly deposit matrix,
collect month and draw winner; detail at `/groups/:id`), printable Member statement
(`/members/:id/statement`), Savings, Savings Entries (`/savings/transactions`),
DPS (with each account's installments opened from the row's Schedules button),
DPS Entries (`/dps/transactions`), FDR, FDR Entries (`/fdr/transactions`),
Loans (application, approve, disburse, collect, penalty and installment
schedule dialogs), Transfers (`/transfers` — Savings/DPS/FDR/Loan), Member
Transfers (`/transfers/member`), Expenses (`/expenses`), Expense Categories,
Parties (sub-ledger maintenance), Journals (list, detail and a create form
with dynamic debit/credit lines), Reports (`/reports` — P&L, assets,
liabilities, ledger, sub-ledger, party trial balance, member-group collections
and winners), Audit Logs
(`/audit-logs` — filters, before/after diff), Chart of Accounts (parent/child tree),
Branch Ledgers, Financial Years, Accounting Periods, Branches, Products.

Every route is a complete page component in `app-front/src/pages/` (for example
`/members` → `pages/member/MemberPage.jsx`), with its state and API calls in a
matching `src/hooks/` hook. Imports
use the `@` alias for `src` (for example `@/components/Button.jsx`), configured in
`vite.config.js` and `jsconfig.json`. Shared building blocks live in `components/`:

| Component | Purpose |
| --- | --- |
| `PageCard` (`PageCardHeader`, `PageCardBody`, `PageCardFooter`) | page container: header with title/subtitle + action buttons, body for any content, footer with left/right slots |
| `DataTable` | table with search (left), Export CSV of all matching rows (right), sortable headers, header + rows, and a footer with record count, page count and Prev/Next |
| `ConfirmDialog` (`ConfirmProvider`, `useConfirm`) | one shared confirmation dialog mounted by `ConfirmProvider`; `useConfirm()` returns `confirm(options)`, a promise resolving to true/false, used before deletes (replaces `window.confirm`) |
| `Modal` | dialog; pass `onSubmit` to wrap the body/footer in a form |
| `FormGrid`, `FormColumn` | 12-column form layout; `<FormColumn span={4}>` maps to `col-span-4` |
| `Button`, `Dropdown` | controls; `Button` accepts `icon={<IconPlus />}`; `Dropdown` supports `optionValue`/`optionLabel`/`optionGrid` for raw rows |
| `InputText`, `InputNumber`, `InputTextArea`, `InputCalendar`, `InputPassword`, `InputCheckbox`, `InputOptions` | form inputs; `InputCalendar` supports `format`, `min`/`max` and `minDate`/`maxDate`; `InputOptions` is a radio group |
| `icons` (`IconPlus`, `IconEdit`, `IconTrash`, ...) | shared SVG icons in `src/icons/index.jsx` |
| `useAlert` (`AlertProvider` in `src/hooks/useAlert.jsx`) | global alert banner; hooks call `danger`/`success`/`info`/`warning`/`show`/`hide` and pages render no alert markup |
| `Toast` (`useToast`) | success/error notifications after create, update and delete |

Each resource's columns, filters, defaults and validations live in
`src/models/*.json` (`societies`, `branches`, `members`, `products`,
`chart-of-accounts`, `branches-coa`, `financial-years`, `accounting-periods`,
`savings-accounts`, `dps-accounts`, `dps-schedules`, `fdr-accounts`, `loans`,
`expense-categories`, `parties`, `member-groups`). A model supports
`required`, `minLength`, `maxLength`, `pattern`/`patternMessage`, `min`, `max`,
select options, `optionsFrom` (with `labelKey` or `labelTemplate`) and the
`@today` default. `lib/useResourcePage.js` applies them and handles the CRUD
calls.
