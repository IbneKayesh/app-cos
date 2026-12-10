# Features — Multi-Society Cooperative Management System

A complete management package for multiple co-operative societies (COS), each with multiple branches: members and their savings, DPS, FDR and loan accounts, field collections, double-entry accounting, employees and payroll, expenses, profit distribution, documents, approvals and reporting.

Derived from the two schema folders:

- `pre-tables/` — 103 column-level table specs (the source of truth).
- `db-tables/` — 103 PostgreSQL `CREATE TABLE` files generated from the specs, plus `98_views.sql` and `99_constraints.sql`.

**Schema scale:** 19 modules · 103 tables · 331 foreign keys · 1 derived view. The two folders reconcile 1:1 — 103 spec files ↔ 103 SQL table files, with identical column sets and no drift.

## Build status (1 December 2026)

All 19 modules now have a working screen in the COS frontend under `/cos/`. A checked item is implemented and reachable through the tenant-scoped API and/or its module screen; unchecked items are not built yet or only have database groundwork. Checked items cover the implemented core — optional fields inside a broad checked bullet may still be pending.

| Module | Screen |
|---|---|
| Society & branches | `/society` |
| Users & security | `/users` |
| Employees & payroll | `/payroll` |
| Members & shares | `/members` |
| Products & accounts | `/products`, `/accounts` |
| Savings | `/savings` |
| DPS | `/dps` |
| FDR | `/fdr` |
| Loans | `/loans` |
| Collections & receipts | `/collections` |
| Transactions & ledger | `/transactions` |
| Accounting & treasury | `/accounting` |
| Expenses & income | `/expenses` |
| Profit & reserves | `/profit` |
| Reporting & closing | `/reports` |
| Documents | `/documents` |
| Approval workflows | `/approvals` |
| Notifications | `/notifications` |
| Numbering | `/numbering` |

---

## 1. Society & Branch Management (4 tables)

- [ ] **Society onboarding** — register a society with a unique code, English/Bangla names, government registration number and date, logo, official email/phone, English/Bangla addresses, country, currency (default BDT), timezone (default Asia/Dhaka) and financial-year start month.
- [ ] **Society lifecycle** — active / suspended / closed status per society.
- [ ] **Branch management** — multiple branches per society with a branch code unique within the society, English/Bangla names, branch manager (linked employee), phone, email, addresses, opening date and status.
- [ ] **Society-level settings** — configurable key/value settings with description and last-updated-by audit.
- [ ] **Branch-level settings** — branch-specific overrides of society settings, scoped by both society and branch.
- [ ] **Tenant isolation** — every business record carries `society_id`, and `branch_id` where branch-specific; data never crosses societies.

Tables: `societies`, `branches`, `society_settings`, `branch_settings`.

## 2. Users, Roles & Security (9 tables)

- [ ] **User accounts** — name, email (globally unique), phone, hashed password, profile photo, preferred language (English/Bangla), active flag, last login and password-change timestamps.
- [ ] **Society membership** — link a user to one or more societies with an owner flag, membership status and join date.
- [ ] **Branch assignment** — assign users to one or more branches, marking one as primary.
- [ ] **Role-based access control** — per-society roles (system or custom), permission catalog by module + action, per-role granted/denied permissions, and user-role assignment scoped to society and branch.
- [ ] **Owner / manager / staff separation** — role and branch scope drive which records and actions a user can access.
- [ ] **Session management** — refresh-token hashes, IP address, user agent, expiry and revocation for secure login, refresh rotation and logout.
- [ ] **Audit trail** — log action, module, table, record, old and new values (JSONB), actor, IP, society and branch for every sensitive change.
- [ ] **Access control enforcement** — permissions checked on every API route and reflected in menus, buttons and reports.

Tables: `users`, `society_users`, `user_branch_assignments`, `roles`, `permissions`, `role_permissions`, `user_roles`, `user_sessions`, `audit_logs`.

## 3. Employees & Payroll (12 tables)

- [ ] **Departments** — English/Bangla department names, description and status per society.
- [ ] **Designations** — job titles with English/Bangla names per society.
- [ ] **Employee master** — unique employee code, English/Bangla names, parents' names, gender, date of birth, NID, phone, email, address, department, designation, joining date, employment type, basic salary, status and optional login-user link.
- [ ] **Employee documents** — document type, file name/path and upload date per employee.
- [ ] **Salary components** — earning or deduction components with fixed/percentage calculation, default amount, taxable flag and active flag.
- [ ] **Salary structures** — per-employee component amounts with effective-from/effective-to dates (versioned salary).
- [ ] **Salary periods** — named payroll periods per branch with start date, end date, payment date and status.
- [ ] **Salary slips** — generated per employee/period with basic salary, total earnings, total deductions, net salary, payment status, linked journal entry and paid timestamp.
- [ ] **Salary slip items** — snapshot of each component's name, type and amount on the slip.
- [ ] **Attendance** — daily check-in/check-out and attendance status per employee.
- [ ] **Salary payments** — payment date, amount, payment method, bank account, cash/bank transaction, journal entry, payer and reference number.
- [ ] **Employee advances** — advance date, amount, recovered amount, outstanding balance, linked journal entry and status.

Tables: `departments`, `designations`, `employees`, `employee_documents`, `salary_components`, `employee_salary_structures`, `salary_periods`, `salary_slips`, `salary_slip_items`, `employee_attendance`, `salary_payments`, `employee_advances`.

## 4. Membership & Shares (5 tables)

- [ ] **Member registration** — unique member number per society, English/Bangla names, father/mother/spouse names, gender, date of birth, NID, birth-certificate number, phone, email, occupation, present and permanent addresses, photo, joining date and share count.
- [ ] **Member lifecycle** — active / inactive / suspended / closed status.
- [ ] **KYC documents** — document type, number, file, expiry date and upload date per member.
- [ ] **Nominees** — English/Bangla name, relationship, NID, phone, address, percentage share and supporting document per member.
- [ ] **Share transactions** — share certificate number, issue/redeem transaction type, quantity, unit price, total amount, transaction date and status.
- [ ] **Member status history** — old/new status, reason, changed-by and timestamp.
- [ ] **Member profile (360°)** — one view of member details, accounts, shares, nominees, documents and status history.

Tables: `members`, `member_documents`, `member_nominees`, `member_shares`, `member_status_history`.

## 5. Products & Member Accounts (4 tables)

- [ ] **Product catalog** — product code, English/Bangla names, product category (savings, DPS, FDR, loan), description and active flag.
- [ ] **Product rules** — versioned rules per product: rule name, calculation method, rate, frequency, minimum/maximum amount, minimum/maximum duration, grace-period days, effective dates, JSON configuration and status.
- [ ] **Member account master** — the umbrella account linking a member to a product with a unique account number, account name, opening/closing dates, status and linked ledger account.
- [ ] **Account status history** — old/new status, reason, changed-by and timestamp.
- [ ] **Account lifecycle** — open → active → dormant/closed, with savings/DPS/FDR/loan sub-accounts hanging off the master account.

Tables: `product_types`, `product_rules`, `member_accounts`, `account_status_history`.

## 6. Savings Accounts (2 tables)

- [ ] **Savings account setup** — minimum balance, opening deposit, profit rate, profit calculation method, withdrawal limit and last profit-calculation date on top of the member account.
- [ ] **Savings profit calculation** — period start/end, eligible balance, applicable rate, calculated vs approved profit, linked journal entry and status.
- [ ] **Profit posting** — approved profit is posted to the member ledger through a journal entry.
- [ ] **Withdrawals and deposits** — posted through the unified transaction/ledger flow, respecting the withdrawal limit and minimum balance.

Tables: `savings_accounts`, `savings_profit_calculations`.

## 7. DPS (Deposit Pension Scheme) (3 tables)

- [ ] **DPS account setup** — installment amount, frequency, start date, maturity date, duration and unit, total installments, profit rate, calculation method and expected maturity amount.
- [ ] **Installment schedule generation** — one row per installment with due date, due amount, paid amount, paid date and status.
- [ ] **Due and overdue tracking** — outstanding installments per account, based on schedule status and dates.
- [ ] **Installment collection** — payments update paid amount/date on the schedule and post through transactions and receipts.
- [ ] **Maturity calculation** — principal, calculated profit, deductions, maturity amount, calculated-by/at, approver and status.

Tables: `dps_accounts`, `dps_schedules`, `dps_maturity_calculations`.

## 8. FDR (Fixed Deposit Receipt) (4 tables)

- [ ] **FDR account setup** — principal, profit rate, start/maturity dates, duration and unit, calculation method, compounding frequency, payout frequency, expected maturity amount and auto-renew flag.
- [ ] **Profit schedule** — per-period principal, profit amount, payment date and status.
- [ ] **Renewal** — previous maturity amount, renewed principal, new rate, new maturity date, linked new account and approver.
- [ ] **Auto-renewal** — maturity processing uses the account's auto-renew flag and renewal record.
- [ ] **Withdrawal / encashment** — principal + profit − penalty = total, with journal entry, approver and status.

Tables: `fdr_accounts`, `fdr_profit_schedules`, `fdr_renewals`, `fdr_withdrawals`.

## 9. Loans (11 tables)

- [ ] **Loan application** — application number, member, branch, product, requested amount, purpose, requested duration/unit, application date, proposed interest rate and status.
- [ ] **Multi-level loan approval** — approval level, approver, approved amount, approved rate, remarks, decision and decision date (supports amended/partial approval).
- [ ] **Loan account** — approved amount, disbursed amount, interest rate, calculation method, installment frequency and count, start/first-due/maturity dates, outstanding principal and interest, status.
- [ ] **Guarantors** — guarantor member, guarantee amount, percentage, date, document and status.
- [ ] **Guarantor obligations** — obligation amount, released amount, effective date, release date and status; released when the loan is settled.
- [ ] **Disbursement** — disbursement number, date, gross amount, deductions, net amount, payment method, bank account, journal entry, approver, payer and status.
- [ ] **Amortization schedule** — installment number, due date, opening principal, principal/interest due, total due, paid principal/interest/amount, closing principal and status; one row per installment.
- [ ] **Loan payments** — payment date, total amount split into principal, interest, penalty and advance, linked transaction and receipt, collector and status.
- [ ] **Penalties** — fixed or percentage penalty, optional schedule link, penalty date, amount, reason and pending/waived/paid status.
- [ ] **Loan rescheduling** — old/new maturity dates, previous/new installment counts, outstanding amount, reason, approver and approval date.
- [ ] **Loan closure** — closure date, outstanding principal/interest, other charges, total settlement, linked transaction, approver and status.
- [ ] **Loan lifecycle** — application → approval → account → disbursement → schedule → collections → penalty/reschedule → closure, with guarantor release.

Tables: `loan_applications`, `loan_approvals`, `loan_accounts`, `loan_guarantors`, `guarantor_obligations`, `loan_disbursements`, `loan_schedules`, `loan_payments`, `loan_penalties`, `loan_reschedules`, `loan_closures`.

## 10. Collections, Cash & Receipts (7 tables)

- [ ] **Collection batches** — batch number, collector, collection date, total transactions/amount, handed-over amount, difference amount, verifier, close timestamp and status.
- [ ] **Field collections** — member and account, collection type (savings/DPS/FDR/loan), collector, date, amount, payment method, linked transaction and receipt, status.
- [ ] **Cash handover** — expected vs actual amount, difference, receiver, handover date, remarks and status.
- [ ] **Collector reconciliation** — batch difference and handover difference surface shortages/excesses for verification.
- [ ] **Installment payment records** — loan schedule, transaction, amount, principal/interest split and paid date.
- [ ] **Payment methods** — configurable methods with code, reference-required flag and active flag.
- [ ] **Receipts** — unique receipt number per society, member, transaction, issue date, amount, payment method, issuer, receipt type, print count and status.
- [ ] **Daily collection summary** — per collector/date totals for savings, DPS, FDR and loans, overall total and transaction count.

Tables: `collection_batches`, `collections`, `cash_handovers`, `installment_payments`, `payment_methods`, `receipts`, `daily_collection_summaries`.

## 11. Transactions & Member Ledger (5 tables)

- [ ] **Unified transaction entry** — unique transaction number, date, type, reference type/id (polymorphic link to source document), member, payment method, amount, narration, status, linked journal entry and created/approved/posted audit fields.
- [ ] **Double-entry member ledger lines** — per-transaction debit/credit lines against member accounts with descriptions.
- [ ] **Derived balances** — member account balances are computed from posted transaction details only; cached balances are never authoritative.
- [ ] **Transaction approval** — multi-level approvals with approver, decision, remarks and decision timestamp.
- [ ] **Posting workflow** — draft → pending approval → posted → reversed, with posted-by and posted-at stamps.
- [ ] **Transaction reversal** — link the original transaction to its reversal, with reason, reverser and timestamp; history is preserved.
- [ ] **Account transfers** — transfer between member accounts with amount, date, reference number, linked transaction and status.

Tables: `transactions`, `transaction_details`, `transaction_reversals`, `transaction_approvals`, `account_transfers`.

## 12. Accounting & Treasury (12 tables)

- [ ] **Chart of accounts** — hierarchical ledger with parent, unique account code per society, English/Bangla names, type (asset/liability/equity/income/expense), normal balance, group flag, system-account flag, active flag and optional branch scope.
- [ ] **Financial years** — year name, start/end dates, current-year flag and status.
- [ ] **Accounting periods** — periods within a financial year with start/end dates and open/closed status.
- [ ] **Journal entries** — financial year, period, unique journal number, date, type, source link, narration, total debit/credit, status and created/approved/posted audit fields.
- [ ] **Journal lines** — account, optional member, description, debit/credit and line number, with balanced-entry validation.
- [ ] **Opening balances** — per financial year, ledger account and optional member account, with debit/credit balances and opening date.
- [ ] **Cash accounts** — cash drawer/collection point linked to a ledger account, assigned cashier and active flag.
- [ ] **Bank accounts** — bank and branch names, account name, encrypted account number, routing number, account type, opening balance and status.
- [ ] **Bank transactions** — date, reference, description, debit/credit, linked journal entry and reconciliation status.
- [ ] **Bank reconciliation** — statement date/balance, book balance, difference, reconciler and status.
- [ ] **Reconciliation matching** — match statement lines to bank transactions with statement reference, matched amount and status.
- [ ] **Journal attachments** — supporting files attached to journal entries with uploader and timestamp.
- [ ] **Automatic posting** — operational events (loan disbursement/payment, savings profit, FDR, payroll, expenses, profit distribution) create balanced journal entries.
- [ ] **Immutable ledger** — posted financial rows are never deleted; no cascading deletes anywhere.

Tables: `chart_of_accounts`, `accounting_periods`, `financial_years`, `journal_entries`, `journal_lines`, `account_opening_balances`, `cash_accounts`, `bank_accounts`, `bank_transactions`, `bank_reconciliations`, `bank_reconciliation_items`, `journal_attachments`.

## 13. Expenses & Income (5 tables)

- [ ] **Expense categories** — hierarchical categories mapped to ledger accounts, with English/Bangla names, description and active flag.
- [ ] **Expense entry** — expense number, category, date, payee, description, amount, payment method, bank account, linked journal entry, receipt file, status, creator, approver and paid timestamp.
- [ ] **Expense approval** — per-approver decision, remarks and decision date.
- [ ] **Income categories** — hierarchical categories mapped to ledger accounts, with bilingual names and active flag.
- [ ] **Income entry** — income number, category, date, received-from, description, amount, payment method, linked journal entry, status and creator.

Tables: `expense_categories`, `expenses`, `expense_approvals`, `income_categories`, `income_entries`.

## 14. Profit, Reserves & Distribution (7 tables)

- [ ] **Profit period** — financial year, period start/end, total income, total expenses, net surplus, distributable surplus and status.
- [ ] **Reserve funds** — fund code, English/Bangla names, linked ledger account, allocation percentage, mandatory flag and active flag.
- [ ] **Reserve allocation** — per profit period and fund: allocation percentage, amount, linked journal entry and approver.
- [ ] **Profit calculation** — calculation method, eligible member count, eligible balance total, total calculated profit, JSON formula configuration, calculator and timestamp.
- [ ] **Member profit allocation** — eligible shares and savings, allocation percentage, allocated amount, approved amount and payment status; one allocation per member per calculation.
- [ ] **Profit approval** — approver, decision, remarks and approval date for the profit period.
- [ ] **Profit payment** — per-member payment date, amount, payment method, transaction, journal entry and receipt.
- [ ] **Distribution lifecycle** — close financial year → compute surplus → allocate reserves → calculate member profit → approve → pay members.

Tables: `profit_periods`, `reserve_funds`, `reserve_allocations`, `profit_calculations`, `profit_allocations`, `profit_approvals`, `profit_payments`.

## 15. Reporting & Financial Closing (3 tables)

- [ ] **Report templates** — data-driven report catalog per society with report code, English/Bangla names, JSON configuration and active flag.
- [ ] **Report exports** — branch-filtered exports in PDF, XLSX or CSV with saved filter JSON, generated file path, generator and timestamp.
- [ ] **Financial closing** — close a financial year with closing date, closing journal, retained-earnings account, total income/expenses, net surplus, closer and status.
- [ ] **Report catalog** — templates are code-driven, so the following can be added without schema changes:
  - [ ] Member register, member ledger and member statement.
  - [ ] Savings, DPS, FDR and loan account registers and ledgers.
  - [ ] Daily/monthly collection and collector reconciliation reports.
  - [ ] Due, overdue and penalty reports.
  - [ ] Trial balance, balance sheet, income & expense statement.
  - [ ] Journal register and general ledger.
  - [ ] Payroll register, salary sheet and attendance report.
  - [ ] Expense, income and profit-distribution reports.
  - [ ] Audit trail and approval-status reports.

Tables: `report_templates`, `report_exports`, `financial_closings`.

## 16. Document Management (2 tables)

- [ ] **Central document store** — document title (English/Bangla), category, polymorphic reference type/id (member, loan, employee, journal, etc.), file name/path, MIME type, file size, uploader and timestamp.
- [ ] **Document categories** — configurable bilingual categories with description and active flag.
- [ ] **Entity attachments** — employee documents, member KYC documents, journal attachments and expense receipts are also stored against their owning record.
- [ ] **Document lifecycle** — upload, categorize, link to a business record, preview/download and track expiry where applicable.

Tables: `documents`, `document_categories`.

## 17. Approval Workflows (4 tables)

- [ ] **Workflow definitions** — per-module workflows (loan, expense, withdrawal, etc.) with name, description and active flag.
- [ ] **Workflow steps** — ordered steps, required role, minimum/maximum amount thresholds and required flag, enabling amount-based routing.
- [ ] **Approval requests** — polymorphic reference to the source document, requester, current step, status, requested and completed timestamps.
- [ ] **Approval actions** — per step and user: decision, remarks and action timestamp; supports approve, reject and return.
- [ ] **Generic + module-specific approvals** — loan, expense, transaction and profit modules also carry dedicated approval tables; the app should reconcile both paths into one approval inbox.

Tables: `approval_workflows`, `approval_workflow_steps`, `approval_requests`, `approval_request_actions`.

## 18. Notifications & Communications (3 tables)

- [ ] **In-app notifications** — per-user bilingual title and message, notification type, polymorphic reference, read/unread flag and read timestamp.
- [ ] **SMS log** — member, phone, message, provider, provider reference, delivery status, sent timestamp and error message.
- [ ] **Email log** — recipient, subject, message, delivery status, sent timestamp and error message.
- [ ] **Event notifications** — trigger on approvals, payments, dues, receipts and account events; messages are composed by the app because the schema stores logs, not templates.

Tables: `notifications`, `sms_logs`, `email_logs`.

## 19. Numbering & Sequences (1 table)

- [ ] **Configurable document sequences** — per society (optionally per branch and financial year): document type, prefix, current number and zero-padding length.
- [ ] **Atomic number generation** — increment under a row lock so concurrent requests never duplicate a business number.
- [ ] **Supported formats** — member `MEM-000001`, savings `SAV-000001`, DPS `DPS-000001`, FDR `FDR-000001`, loan `LOAN-000001`, receipt `RCP-2026-000001`, expense `EXP-2026-000001`, journal voucher `JV-2026-000001`.
- [ ] **Unique business numbers** — enforced per society for member no, account no, employee code, branch code, receipt no, transaction no, journal no.
- [ ] **Financial-year reset** — sequences can restart each financial year using the optional financial-year link.

Table: `number_sequences`.

---

## Cross-Cutting Platform Features

- [ ] **Multi-society, multi-branch tenancy** — every module is scoped by `society_id` and, where relevant, `branch_id`.
- [ ] **Bilingual data** — English and Bangla names/titles on societies, branches, members, employees, accounts, categories, reports and notifications.
- [ ] **Bangladesh defaults** — BDT currency, Asia/Dhaka timezone, configurable financial-year start.
- [ ] **Role-based menus and actions** — permissions by module + action, with branch-level scope.
- [ ] **Approval inbox** — one place to action pending loans, expenses, transactions, withdrawals and profit distributions.
- [ ] **Immutable financial history** — no cascading deletes; reversals and status history preserve the audit trail.
- [ ] **Derived balances** — `member_account_balances` view computes balance from posted `transaction_details`.
- [ ] **Audit everything material** — old/new values, actor, IP, society/branch.
- [ ] **Receipt printing** — receipt type, print count and reprint tracking.
- [ ] **Exports** — PDF/XLSX/CSV with saved filter criteria.
- [ ] **File uploads** — logo, member/employee photos, KYC documents, receipts, journal attachments.
- [ ] **Notifications** — in-app, SMS and email, all logged.
- [ ] **Session security** — hashed refresh tokens, expiry, revocation, IP/user-agent capture.
- [ ] **Encrypted bank account numbers** — stored as `account_number_encrypted`.
- [ ] **Financial integrity** — balanced journal entries, unique business numbers, foreign keys on every relationship.

---

## Feature Coverage by Module

| # | Module | Tables | Core outcome |
|---|---|---|---|
| 1 | Society & branches | 4 | Tenant and branch setup |
| 2 | Users & security | 9 | Secure, role-aware access |
| 3 | Employees & payroll | 12 | Staff records, attendance, salary |
| 4 | Members & shares | 5 | Member lifecycle and share capital |
| 5 | Products & accounts | 4 | Product rules and account master |
| 6 | Savings | 2 | Savings terms and profit |
| 7 | DPS | 3 | Recurring deposits and maturity |
| 8 | FDR | 4 | Fixed deposits, renewal, encashment |
| 9 | Loans | 11 | Application to closure |
| 10 | Collections & receipts | 7 | Field collection and cash control |
| 11 | Transactions & ledger | 5 | Unified money movement |
| 12 | Accounting & treasury | 12 | Double-entry books and reconciliation |
| 13 | Expenses & income | 5 | Operating income and spend |
| 14 | Profit & reserves | 7 | Surplus distribution |
| 15 | Reporting & closing | 3 | Reports, exports, year-end close |
| 16 | Documents | 2 | Central file register |
| 17 | Approval workflows | 4 | Configurable approval chains |
| 18 | Notifications | 3 | In-app, SMS, email comms |
| 19 | Numbering | 1 | Gap-free business numbers |
| | **Total** | **103** | |

---

## Analysis Notes

- **Exact spec/schema parity** — all 103 `pre-tables` specs have a matching `db-tables` file; every column matches. The SQL files are safe to treat as generated output, not a separate design.
- **Single reporting view** — only `member_account_balances` exists in the database; most reporting logic must live in the API/query layer.
- **Two approval mechanisms** — dedicated approval tables (loans, expenses, transactions, profits) coexist with generic `approval_workflows`. Unify them in the API to avoid two divergent approval paths.
- **Polymorphic references are FK-free** — `transactions.reference_type/reference_id`, `documents.reference_type/reference_id`, `approval_requests.reference_type/reference_id` and `notifications.reference_type/reference_id` need application-level integrity checks.
- **Statuses are free-text `VARCHAR(30)`** — no database enums or check constraints; the API must define and validate the allowed status transitions.
- **No row-level security** — society/branch isolation must be enforced in every query, not by PostgreSQL policies.
- **Missing operational tables** — no savings withdrawal table (handled via transactions), no leave/overtime records, no loan write-off table, no notification/email/SMS templates, and no file-storage metadata beyond paths. These are application-level features if required.
- **Timestamp coverage is uneven** — several link/history tables have no `created_at`; audit relies on explicit date columns plus `audit_logs`.
- **Foreign keys are centralized** — all 331 FKs and 12 composite uniques live in `99_constraints.sql`, so table creation order never blocks a build; any new table must add its FKs there.
