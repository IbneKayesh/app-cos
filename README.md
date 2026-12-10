# Society Management System

Co-operative society management app for memberships, savings, DPS and double-entry
accounting. The schema comes from `docs and files/pg-tables` (16 PostgreSQL tables).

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
`financial-years`, `accounting-periods`, `parties`, `members`, `member-accounts`,
`products`, `savings-accounts`, `dps-accounts`, `dps-schedules`.

Other routes:

```
POST /api/login              { member_no, login_password }
POST /api/dashboard/summary  {}
POST /api/members/profile    { id }
POST /api/journals/list      { page, limit, q, from, to, ... }
POST /api/journals/get       { id }
POST /api/journals/create    { ..., lines: [{ account_id, party_id, debit, credit, ... }] }
POST /health
```

`/api/members/profile` returns the member plus their savings accounts, DPS
accounts and linked journals.

Login checks `c_members.member_no` + `login_password` directly and returns the
member record. There are no tokens, sessions or rate limiting.

Journal creation validates that each line has either a debit or a credit and that
the entry balances, then writes the entry and its lines in one transaction.

## Screens

Dashboard, Members, Member profile (`/members/:id`), printable Member statement
(`/members/:id/statement`), Savings, DPS, DPS Schedule,
Journals (list, detail and a create form with dynamic debit/credit lines), Chart of
Accounts, Branches, Products.

Every route is a complete page component in `app-front/src/pages/` (for example
`/members` → `pages/MemberPages.jsx`) that owns its list, form and actions. Shared
building blocks live in `components/`:

| Component | Purpose |
| --- | --- |
| `PageCard` (`PageCardHeader`, `PageCardBody`, `PageCardFooter`) | page container: header with title/subtitle + action buttons, body for any content, footer with left/right slots |
| `DataTable` | table with search (left), Export CSV of all matching rows (right), sortable headers, header + rows, and a footer with record count, page count and Prev/Next |
| `ConfirmDialog` | reusable confirmation dialog used before deletes (replaces `window.confirm`) |
| `Modal` | dialog; pass `onSubmit` to wrap the body/footer in a form |
| `Button`, `Input`, `Dropdown` | form controls |
| `FormFields` | renders a field config with Input/Dropdown |
| `Toast` (`useToast`) | success/error notifications after create, update and delete |

Each resource's columns, filters, defaults and validations live in
`src/models/*.json` (`branches`, `members`, `products`, `chart-of-accounts`,
`savings-accounts`, `dps-accounts`, `dps-schedules`). A model supports
`required`, `minLength`, `maxLength`, `pattern`/`patternMessage`, `min`, `max`,
select options, `optionsFrom` (with `labelKey` or `labelTemplate`) and the
`@today` default. `lib/useResourcePage.js` applies them and handles the CRUD
calls.
