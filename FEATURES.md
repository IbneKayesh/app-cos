# FEATURES — derived from `pre-tables/*`

Every user-facing capability implied by the 103 table specs, grouped the way the schema groups tables. This is note 10 of `pre-tables/intro` ("generate features lists from all the files") and the completeness checklist for note 11.

**Legend:** `[done]` built and verified · `[partial]` built for some paths only · `[planned — Pn]` scheduled in `todo.md` phase n.

**Cross-cutting rules from the guide** that apply to every feature below: 100% society isolation, branch scoping where the table has `branch_id`, bilingual `*_en`/`*_bn` fields, money as `NUMERIC(19,4)`, rates as `NUMERIC(9,6)`, UUID keys, `TIMESTAMPTZ` audit stamps, soft delete only on non-financial rows.

---

## 1. Tenant (societies, branches, society_settings, branch_settings)

- [partial — P4] Society profile: code, bilingual name, registration number/date, logo, email, phone, bilingual address, country, currency, timezone, financial-year start month, status.
- [partial — P4] Branch management: unique code per society, bilingual name, manager (employee), contact, bilingual address, opening date, active/inactive.
- [partial — P4] Society settings as JSONB key/value with description and updater.
- [planned — P4] Branch-level settings (same shape, scoped to a branch).
- [done] Current society/branch context resolved from the login token, never from the request body.

## 2. Identity & access (users, society_users, user_branch_assignments, roles, permissions, role_permissions, user_roles, user_sessions, audit_logs)

- [done] Login with email + password (bcrypt), disabled accounts rejected.
- [done] JWT access token (15 min) + rotating refresh token (7 days) stored as a hash, revocation on logout.
- [done] Society membership (owner flag, status, joined date) gating access.
- [done] Branch assignment with a primary branch.
- [planned — P4] User administration UI: create users, assign society and branches.
- [partial — P3] Roles: society-specific or global, bilingual names, protected system roles (seeded: Super Admin, Manager, Accountant, Cashier, Collector).
- [done] Permission catalogue of module × action (85 keys) and role→permission grants with a `granted` flag.
- [done] Role assignment per user, per society, optionally per branch — enforced by `requirePermission`.
- [done] Session records with IP, user agent, expiry and revocation.
- [done] Audit trail of old/new values per module, table and record.

## 3. HR & payroll (departments, designations, employees, employee_documents, salary_components, employee_salary_structures, salary_periods, salary_slips, salary_slip_items, employee_attendance)

- [planned — P9] Departments and designations (bilingual).
- [planned — P9] Employee master: code, bilingual name, parents, gender, DOB, NID, contact, address, department, designation, joining date, employment type, basic salary, status, optional login link.
- [planned — P9] Employee documents with private file paths.
- [planned — P9] Salary components (earning/deduction, fixed/percentage, taxable) and per-employee salary structures with effective dates.
- [planned — P9] Salary periods, slip generation, slip line snapshots and net pay.
- [planned — P9] Attendance with check-in/check-out and status.
- [planned — P9] Salary payment posting to cash/bank with a journal entry.

## 4. Members (members, member_documents, member_nominees, member_shares, member_status_history)

- [done] Registration with generated `member_no` (MEM-000001…), branch, bilingual names, parents/spouse, gender, DOB, NID, birth certificate, contact, occupation, bilingual address, photo path, joining date, shares, status.
- [done] Search by member no, name, phone or NID; branch filter; status filter; pagination.
- [done] Member detail aggregating nominees, documents, shares, status history and accounts.
- [done] Status transitions (active/inactive/suspended/deceased) with reason and history.
- [done] Nominees with percentage, capped at 100% total.
- [done] Share purchase/transfer/refund with quantity, unit price, total, certificate number; share count kept in sync; refunds cannot exceed holdings.
- [partial — P4] Member documents: metadata recorded (type, number, file name/path, expiry); no upload endpoint or storage yet.
- [partial — P4] Member update (PUT) exists in the API; no edit screen yet.
- [planned — P17] Private object storage for member photo and documents.

## 5. Products & accounts (product_types, product_rules, member_accounts, account_status_history)

- [partial — P4] Product types: code, bilingual name, category (SAVINGS/DPS/FDR/LOAN), description, active flag.
- [partial — P4] Product rules: calculation method (flat/reducing/compound/simple), rate, frequency, min/max amount, min/max duration, grace days, effective window, JSONB configuration, status.
- [done] Member account opening with generated account number (SAV-000001…), product link, ledger link, opening date, status.
- [done] Account status changes (pending/active/closed/blocked) with reason, history and closing date.
- [partial — P4] Accounts list and detail endpoints; accounts screen exists only inside a member profile.
- [planned — P4] Products management screen; rule editing.
- [done] Accounts cannot be opened for non-active members; non-SAVINGS products are refused until their module exists.

## 6. Savings (savings_accounts, savings_profit_calculations)

- [planned — P5] Savings account configuration: minimum balance, opening deposit, profit rate, calculation method, withdrawal limit.
- [done] Deposits and withdrawals posted as transactions with double-entry journals (cash/bank against the member's liability ledger), refusing amounts that break the minimum balance and refusing closed accounts.
- [done] Account statement with money-in/money-out columns and the live balance, computed from posted movements only.
- [done] Savings screen: every savings account with its balance, inline deposit/withdraw and a statement panel.
- [planned — P5] Periodic profit calculation (eligible balance, applicable rate, calculated vs approved profit) with approval and posting.

## 7. DPS (dps_accounts, dps_schedules, dps_maturity_calculations)

- [done] DPS opening: installment amount, frequency, start/maturity dates, duration, total installments, profit rate, method, expected maturity (simple interest on the average balance), validated against the product rule's min/max amount and duration.
- [done] Schedule generation for daily/weekly/monthly/half-yearly/yearly frequencies, with partial payments and the next-due date surfaced per account.
- [done] Installment collection posting cash → DPS liability with a receipt; overpayment beyond the installment balance is refused.
- [planned — P5] Maturity calculation (principal + profit − deductions), approval and payout.

## 8. FDR (fdr_accounts, fdr_profit_schedules, fdr_renewals, fdr_withdrawals)

- [planned — P5] FDR opening: principal, rate, dates, duration, calculation method, compounding and payout frequency, auto-renew, expected maturity.
- [planned — P5] Profit schedule and periodic payout.
- [planned — P5] Renewal carrying maturity into a new FDR.
- [planned — P5] Early withdrawal with principal, profit, penalty and settlement totals.

## 9. Loans (11 tables from applications to closures)

- [planned — P6] Application capture with product-rule validation and proposed rate.
- [planned — P6] Multi-level approval with approved amount/rate possibly differing from the request.
- [planned — P6] Guarantors with guarantee amount/percentage and obligations released as the loan is repaid.
- [planned — P6] Disbursement: gross − deductions = net, payment method, bank account, journal.
- [planned — P6] Amortization schedule for flat and reducing balance, with opening/closing principal and paid tracking.
- [planned — P6] Repayment allocation order: penalty → interest → principal → advance.
- [planned — P6] Penalties (fixed or percentage after grace) with waiver.
- [planned — P6] Overdue detection and reminders.
- [planned — P6] Reschedule and early settlement/closure.
- [planned — P6] Loan statement report per account.

## 10. Collections & receipts (collection_batches, collections, cash_handovers, installment_payments, payment_methods, receipts, daily_collection_summaries)

- [planned — P7] Payment methods master (cash, bank, bKash, Nagad) with external-reference requirement.
- [planned — P7] Field collection batches per collector and day with totals, handed-over and difference amounts.
- [planned — P7] Individual collections (savings/DPS/FDR/loan) with transaction and receipt links.
- [planned — P7] Cash handover from collector to cashier with expected/actual/difference and verification.
- [planned — P7] Installment allocation records (principal vs interest) per schedule.
- [partial — P10] Receipts (RCP-2026-000001) issued for deposits, withdrawals and DPS installments, with type, method, issuer, a print counter that increments per print and a printable A5 sheet; cancellation is still open.
- [planned — P7] Daily collection summary per collector with per-product totals.

## 11. Transactions (transactions, transaction_details, transaction_reversals, transaction_approvals, account_transfers)

- [partial — P7] Transaction pipeline: header, member-account details and journal are written atomically with a `TXN-000001` number; the draft/review/approve stages are still open.
- [done] Transaction details with debit/credit lines per member account.
- [done] Reversals that mirror the original, flip debit and credit, link both records and mark the original `reversed`.
- [planned — P7] Transaction-level approvals.
- [planned — P7] Account-to-account transfers.

## 12. Accounting (12 tables, chart of accounts → reconciliation)

- [partial — P4] Chart of accounts per society: 5 head types, normal balance, group vs leaf, system-account flag, parent tree (seeded 25 accounts; no CRUD API yet).
- [partial — P4] Financial years with 12 monthly accounting periods; period open/closed status (create + list only).
- [partial — P8] Journal posting with imbalance rejection, open-period enforcement, `JV-2026-000001` numbering and source linkage; manual entry with an approval step is still open.
- [done] Journal lines with account, member subledger, debit/credit and line order.
- [planned — P8] Opening balances per financial year, branch and account.
- [planned — P8] Cash accounts and cashier assignment.
- [planned — P8] Bank accounts with encrypted account numbers and opening balances.
- [planned — P8] Bank transactions and reconciliation with matched items and difference tracking.
- [planned — P8] Journal attachments.
- [planned — P8] Ledger, trial balance, day book, cash book and bank book.

## 13. Expense & income (expense_categories, expenses, expense_approvals, income_categories, income_entries)

- [planned — P9] Expense categories with parent and linked ledger account.
- [planned — P9] Expenses with voucher number, payee, amount, method, bank, receipt attachment, approval and payment.
- [planned — P9] Income categories and income entries with journal posting.
- [planned — P13] Merging expense and income into one table with a type discriminator (guide note 6) — currently separate tables per the spec.

## 14. Payroll settlement (salary_payments, employee_advances)

- [planned — P9] Salary payments linked to slips, transactions and journals.
- [planned — P9] Employee advances with recovery and outstanding tracking.

## 15. Profit distribution (profit_periods, reserve_funds, reserve_allocations, profit_calculations, profit_allocations, profit_approvals, profit_payments)

- [planned — P10] Profit period computation from ledger income and expenses, with distributable surplus.
- [planned — P10] Reserve funds with allocation percentages and mandatory flag.
- [planned — P10] Reserve allocation per period posting to the ledger.
- [planned — P10] Profit calculation by share, savings or custom formula (JSONB config) with preview.
- [planned — P10] Per-member allocations (unique per calculation), approval and payment with receipts.

## 16. Reporting & year-end (report_templates, report_exports, financial_closings)

- [planned — P11] Report templates with bilingual names and JSON configuration.
- [planned — P11] Exports to PDF/XLSX/CSV with stored filters, file path and generator.
- [planned — P11] Reports: member register, deposit registers, loan register, overdue list, collection summary, cash/bank book, trial balance, balance sheet, income statement, profit distribution, salary sheet.
- [planned — P11] Financial closing with closing journal, retained earnings transfer and year lock.

## 17. Documents (documents, document_categories)

- [planned — P11] Central document registry for member/loan/employee/accounting files with category, bilingual title, MIME type and size.
- [planned — P11] Permission-checked downloads from private storage.

## 18. Approvals (approval_workflows, approval_workflow_steps, approval_requests, approval_request_actions)

- [done] Workflow definitions per module with bilingual-free name/description and active flag.
- [done] Ordered steps with a required role, amount band (min/max) and required flag.
- [done] Request creation from any module via reference type/id, with current step and status.
- [done] Approve / reject / return actions recording step, user, remark and time.
- [done] Sequential advancement, conflict on already-closed requests, role ownership enforced (Super Admin bypasses).
- [partial — P3] Amount bands choose the starting step; later steps are still walked in order — revisit when banded chains are needed.

## 19. Platform services (notifications, sms_logs, email_logs, number_sequences)

- [done] Number sequences per society/branch/document type with prefix, padding and financial-year scoping, allocated under a row lock (MEM-000001, TXN-000001, JV-2026-000001).
- [planned — P11] In-app notifications with bilingual title/message, type, reference and read state.
- [planned — P11] SMS dispatch with provider reference, status and error logging.
- [planned — P11] Email dispatch with status and error logging.

---

## Implementation notes from the guide still outstanding

- [planned — P8] Composite foreign keys such as `(society_id, branch_id)` to make cross-society/cross-branch references impossible at the database level.
- [planned — P13] Row-level security as a second isolation layer behind the application scoping.
- [planned — P8] Database views for member balances, loan outstanding, branch summaries and financial reports (cached balances must never be authoritative).
- [planned — P7] Immutable posted journal entries; corrections only via reversal transactions.
- [planned — P17] Uploaded files in private object storage, never in database columns.

## Frontend pages

Every module is routed and guarded by its own permission; pages follow one shape — a `*Page` shell that owns data and actions, with `*List` / `*Form` children that only render and raise events.

| Folder | Page | Children |
|---|---|---|
| `pages/auth` | `LoginPage`, `PasswordChangePage` | `LoginForm`, `PasswordChangeForm` |
| `pages/dashboard` | `DashboardPage` | — |
| `pages/members` | `MemberPage`, `MemberDetailPage` | `MemberList`, `MemberForm` |
| `pages/savings` | `SavingsPage` | `SavingsAccountList`, `SavingsTransactionForm`, `SavingsStatementTable` |
| `pages/dps` | `DpsPage` | `DpsList`, `DpsForm` |
| `pages/products` | `ProductPage` | `ProductList`, `ProductForm`, `ProductRules` |
| `pages/settings` | `SettingsPage` | `SocietyProfileForm`, `BranchPanel`, `SettingPanel`, `FinancialYearPanel` |
| `pages/approvals` | `ApprovalPage` | `ApprovalList` |
| `pages/{fdr,loans,collections,accounting,reports,payroll,profit,documents,users}` | one page each | shared `ModulePlaceholder` until that API phase lands |

## Snapshot

| Group | Features listed | Built |
|---|---|---|
| 1 Tenant | 5 | 3 partial, 1 done |
| 2 Identity | 10 | 7 done, 1 partial |
| 3 HR & payroll | 7 | 0 |
| 4 Members | 9 | 6 done, 2 partial |
| 5 Products & accounts | 8 | 4 done/partial |
| 6 Savings | 4 | 2 done |
| 7 DPS | 4 | 3 done |
| 8 FDR | 4 | 0 |
| 9 Loans | 10 | 0 |
| 10 Collections | 7 | 1 partial |
| 11 Transactions | 5 | 2 done, 1 partial |
| 12 Accounting | 10 | 2 done, 1 partial |
| 13 Expense & income | 4 | 0 |
| 14 Payroll settlement | 2 | 0 |
| 15 Profit | 5 | 0 |
| 16 Reporting | 4 | 0 |
| 17 Documents | 2 | 0 |
| 18 Approvals | 6 | 5 done, 1 partial |
| 19 Platform | 4 | 1 done |
