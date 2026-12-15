# Task List — Friend Circle Foundations Cooperative Society Management System

Source: `todo.md` (Business Requirements & Operational Workflows).
Each task line is a technical guideline taken from the story.

Status:
- `[x]` Covered by table + API + frontend.
- `[~]` Partial: some layers exist, but the guideline has a gap.
- `[ ]` Missing or not covered.

## 1. Organisation, Branches, Employees and Access

- [x] Maintain society profile, registration data, currency, timezone and financial-year start month (`a_societies`, CRUD API, Society page).
- [x] Support multiple branches with branch code, address, opening date and status (`a_branches`, CRUD API, Branches page).
- [x] Map branch-specific ledgers through `a_branches_coa` and expose Branch COA page.
- [~] Assign a branch manager: `a_branches.manager_id` exists, but it has no FK and no manager selector in `BranchForm`.
- [x] Manage employees per branch: employees are counted in `c_members` with `member_group = 'Employees'`; `branch_id` assigns each employee to a branch, and employee APIs/pages use this group.
- [~] Role-based access for Admin, Branch Manager, Employee and Member: `member_role` is stored and shown, but API and UI do not enforce permissions.
- [x] Central approval workflow: one `b_approval_requests` table and queue handles member/employee create, savings/DPS/FDR create and close, and loan approval with approve/reject actions.
- [~] Configurable approval levels: one shared queue exists, but approval level configuration and multi-step approvers are not implemented.
- [~] Data security for sensitive member and financial data: login is plain password comparison with no token/session check; passwords are stored as plain text.
- [ ] Backup and recovery procedure or tooling.

## 2. Operation 1 — Member Registration and Savings Account Management

- [x] Collect and create membership applications with member profile fields through Members page/API.
- [x] Submit membership applications and verify/approve them through the central approval queue; approval activates the member and party, rejection records Rejected status.
- [ ] Enforce that every approved member has at least one savings account: no check, trigger or API rule enforces this.
- [x] Open savings accounts with product, ledger account, opening date, opening deposit, minimum balance, withdrawal limit, profit rate and status.
- [x] Link each savings account to a member and sub-ledger party (`c_savings_accounts.member_id`, `sub_ledger_id`, `b_parties`).
- [~] Day Opening Transaction: existing Employee Entries page posts a Day Opening journal between cash/bank and employee party, but there is no employee-day record or opening-balance tracking table.
- [~] Record savings deposits and withdrawals through the responsible employee account: Savings Entries posts Dr Employee / Cr Savings Payable for collection and the reverse for withdrawal; the form is generic and does not select a savings account directly from the member account list.
- [~] Day Closing Transaction and cash reconciliation: Employee Entries posts Day Closing journal; there is no comparison of expected collection vs actual deposit and no shortage/excess record.
- [ ] Transfer collected funds to branch ledger as a separate verified step: only the manual generic journal form exists; no workflow, expected-vs-actual check or shortage/excess table.
- [x] Close savings account with balanced journal and `closing_date`/status update (`POST /savings-accounts/close`, Close dialog).
- [ ] Employee cash management supporting opening balance, collections, withdrawals, expenses, branch deposits and closing balance reconciliation in one employee-day record.

## 3. Operation 2 — DPS Management

- [x] Open DPS accounts with linked savings account, installment amount, frequency, duration, profit rate, expected/closing maturity amount and status.
- [x] Generate DPS installment schedule records (`c_dps_schedules`) with due date, due amount, paid amount, paid date and status.
- [ ] Generate schedules for Daily, Weekly, Half-Monthly and Monthly frequencies: current generator always adds months and ignores `frequency`.
- [x] DPS approval workflow: new DPS accounts start Pending and activate after central approval.
- [~] Mark installment payment status correctly: collection stores paid amount/date, but schedule status is not updated to Paid/Partial/Overdue.
- [~] Collect DPS installments only through the linked savings account: backend journal moves money from savings ledger to DPS ledger, but there is no available-balance check and the collection button appears on every schedule row.
- [~] Prevent collection of later installments while an earlier installment is pending: backend has only a TODO comment; no rule exists.
- [~] Premature/mature DPS closing: close API and dialog exist, but they pay from Cash/Bank instead of transferring to the linked savings account, and no penalty/policy calculation or closing approval exists.
- [x] DPS closing approval by authorized personnel through the central approval queue.
- [ ] DPS final balance transfer to linked savings account with closing details and transfer transaction.
- [x] Store DPS customer deposits as liabilities and post profit income separately on closing journal.

## 4. Operation 3 — Fixed Deposit (FD/FDR) Management

- [x] Open FDR accounts with product, principal, profit rate, duration, start date, maturity date, payment frequency and maturity amounts.
- [~] Link every FDR to a member savings account: `savings_id` exists and form has selector, but it is optional in model/API and can be null.
- [x] FDR approval: new FDR accounts start Pending and activate after central approval.
- [ ] Transfer the FDR deposit from the linked savings account after approval and post the opening journal.
- [~] Confirm initial deposit and track FD balance/term/maturity date: account fields and maturity tracking exist; opening deposit is not posted to a journal.
- [ ] Record half-yearly/yearly FDR profit distributions: `profit_payment_frequency` exists, but there is no profit-distribution table, API or UI.
- [~] Premature/mature FDR closing: close API and dialog exist, but payout is from Cash/Bank, not linked savings; no penalty and no closing approval.
- [x] FDR closing approval by authorized personnel through the central approval queue.
- [ ] FDR final balance transfer to linked savings account with recorded closing and transfer transactions.
- [x] Store FDR customer deposits as liabilities and post profit income separately on closing journal.

## 5. Operation 4 — Loan Management

- [x] Create loan applications with amount, profit rate, calculation method, duration, installments, purpose and application date.
- [x] Approve or reject loan applications with approval date (`/loans/approve`, `/loans/reject`, Loan list actions).
- [~] Require linked savings account for loan disbursement and repayment: `savings_id` exists but is optional; disbursement and collection use a selected Cash/Bank ledger.
- [~] Disburse loan to linked savings account: disbursement API/UI exists, but it posts to Cash/Bank and does not transfer to the linked savings account.
- [x] Generate loan repayment schedule automatically on disbursement with due date, principal due, profit due and total due.
- [x] Track Pending, Partial, Paid and Overdue loan schedule statuses; refresh overdue before schedule view.
- [~] Collect installments through linked savings account: collection API/UI exists and updates schedule/loan balances, but it uses Cash/Bank ledger and has no linked-savings balance check.
- [x] Separate principal recovery and profit recovery in journal lines and schedule paid fields.
- [~] Loan settlement/closing: collection logic updates outstanding and closes loan when paid, but there is no explicit settlement action, settlement record or approval.
- [x] Charge and pay loan penalties with penalty records and journal entries.
- [ ] Enforce account linking for FDR and loan accounts at database/API level.

## 6. Operation 5 — Member Group Management (Rotating Savings Group)

- [x] Create and manage member groups with group number, name, branch, share value, member limit, start date and status.
- [x] Add or remove members before a group cycle starts; block removal after collections begin.
- [~] Configure contribution amount and collection frequency: share value is configurable; collection is fixed monthly, with no frequency column or UI setting.
- [x] Collect equal share from every active member for each round and store member contribution records.
- [x] Track each round total collection and recipient/winner; prevent a member winning twice.
- [x] Pay out the full collection to the selected or random eligible winner and record payout.
- [x] Complete group cycle after every member has won and expose group cycle history/detail matrix.
- [x] Generate group-wise report and show member group history on member profile/statement.
- [x] Keep group transactions separate from the main accounting journal and general ledger (no journal posting in member-group routes).
- [~] Group cycle completion/restart: group is marked Completed, but there is no new cycle/restart record.

## 7. Operation 6 — Member-to-Member Savings Account Transfer

- [x] Select sender and receiver savings accounts and post transfer amount/date/narration.
- [x] Validate both accounts are active, belong to registered members and are in the same society/branch.
- [ ] Validate sender available balance before transfer.
- [x] Post atomic debit/credit journal inside a database transaction and generate unique journal reference.
- [ ] Prevent duplicate transfer submissions with idempotency key/unique client reference.
- [x] Maintain transfer history view using Member Transfers page and journal lines.
- [ ] Support transfer authorization if required.
- [ ] Support transfer reversal with authorization and audit history.
- [ ] Confirm transaction to both members (notification).
- [~] Guard both accounts before posting: backend checks status but delete/update endpoints can change account state without shared eligibility rules.

## 8. Operation 7 — Reporting and Analytics

### 8A. Member-level reports
- [x] Membership information and member profile view.
- [x] Savings account details, opening deposits, status, balances in account list and statement.
- [~] Daily, weekly, monthly and yearly savings summaries: no period-summary report or filter; statement shows current totals only.
- [~] Deposit and withdrawal history: journal activity is shown on statement, but there is no dedicated filtered savings deposit/withdrawal report.
- [x] DPS account summary on member profile/statement.
- [ ] DPS installment schedule and payment history on member statement.
- [~] FDR account details and profit distribution history: account details exist; profit distribution history is missing.
- [x] Loan details and outstanding balance on member profile/statement.
- [ ] Loan installment payment history on member statement.
- [x] Member-to-member transfer history page and journal entries.
- [~] Group contribution and distribution history: group detail and member profile totals exist; member statement lacks detailed contribution/distribution lines.
- [x] Current balances and outstanding amounts for savings, DPS, FDR, loans and groups.

### 8B. Employee-level reports
- [ ] Assigned member lists and branch-wise assigned member reports (employees exist in `c_members`, but no member-to-employee assignment field or report exists).
- [~] New member registration reports: member list exists, but no date-filtered registration report.
- [~] Pending membership applications: status is visible in member list, but no pending-application report/approval view.
- [ ] Daily collection reports (savings, DPS, loan) by employee.
- [ ] Daily opening and closing reports and cash reconciliation/shortage reports.
- [ ] Employee-wise cash collection reports and employee transaction history report.
- [ ] Outstanding collection reports.
- [~] Employee transaction list exists (Employee Entries page), but not a report with date/branch filters or totals.

### 8C. Admin-level reports
- [~] Membership reports (total, active/inactive, new, branch-wise, employee-wise): member list shows all members; no summary/branch/employee report.
- [~] Savings reports (total balance, deposit/withdrawal summaries, member-wise statements, branch summaries): member statements and account list exist; no consolidated branch/deposit-withdrawal report.
- [~] DPS reports (active accounts, collection, due/overdue, maturity, premature closing, profit/liability): dashboard shows a few DPS totals; no dedicated DPS reports.
- [~] FD reports (active accounts, maturity, profit distribution, premature closing, total liability): dashboard shows FDR principal total; no dedicated FDR reports.
- [~] Loan reports (active loans, disbursement, repayment, outstanding, overdue, recovery): dashboard has no dedicated loan report; loan list shows current loans.
- [ ] Employee performance, daily collection, employee cash reconciliation and branch cash/bank balance reports.
- [~] Branch-wise financial summaries: reports support branch filter on journal reports; no branch summary report.
- [x] General ledger report by account with date/branch filter.
- [ ] Trial balance report.
- [~] Income statement: Profit & Loss tab exists; full income statement presentation is limited to income/expense totals.
- [~] Balance sheet: Assets and Liabilities tabs exist; no complete balance sheet with equity/income summary.
- [ ] Cash book and bank book reports (ledger report can be run manually for cash/bank accounts).
- [~] Journal report: Journals page lists vouchers; no dedicated journal report export/filter tab.
- [x] Transaction ledger / sub-ledger / party trial balance / sub-ledger balance reports.
- [~] Fiscal-year financial summaries: date filters exist; no explicit fiscal-year selector/summary report.

## 9. Operation 8 — Fiscal Year and Accounting Period Management

- [x] Create and manage multiple fiscal years with start/end dates, current flag and status.
- [x] Create and manage accounting periods with financial year, name, start/end dates and status.
- [x] Automatically assign each journal to a financial year and accounting period based on journal date (`findPeriodForDate`).
- [ ] Distinguish transaction date, posting date and accounting period explicitly in journal/transaction records.
- [~] Close accounting period: status can be changed manually, but closing does not block new journals; `findPeriodForDate` ignores period status.
- [ ] Block transactions/modifications in closed periods unless an authorized adjustment process is used.
- [~] Close fiscal year after reconciliation: status can be changed manually, but there is no close endpoint, close validation or year-end report step.
- [ ] Carry forward opening balances to the next fiscal year according to accounting rules.
- [~] Period-wise reconciliation: Ledger/Sub-ledger/P&L reports can help, but no reconciliation workflow or check report.

## 10. System-Wide Requirements

- [x] Branch management with branch-wise operations and branch ledger mapping.
- [x] Employee management: employees are member rows in `member_group = 'Employees'`, assigned to a branch through `c_members.branch_id`.
- [~] Role-based access control: roles are stored, but no permission checks in API/UI.
- [x] Central approval workflow for member, employee, savings, DPS, FDR, loan and closing requests; transfer approvals are still pending.
- [~] Unique reference tracking: journal numbers are unique per society/branch; no idempotency key or transfer request reference.
- [~] Audit trail: `b_audit_logs` triggers cover business tables and Audit Logs page exists; no audit trigger on `c_member_login`, and approvals/reversals are not recorded as workflow events.
- [~] Account linking for DPS/FDR/Loan: DPS requires linked savings; FDR and Loan allow null and use Cash/Bank for transactions.
- [~] Real-time balance management: balances are derived in queries for savings/DPS; `b_parties.current_balance` is stored but not updated by journal posting.
- [~] Central notifications table (`b_notifications`) with API and Notifications page; approval and account-opening/closing events create notifications. Deposit, installment, maturity and loan-due reminder events are not connected yet.
- [ ] Data security restrictions on sensitive financial/member data (plain-text passwords and no server-side authorization).
- [ ] Transaction reversal with authorization and audit history (no reversal table/fields/API/UI).
- [ ] Prevent permanent deletion of financial transactions: delete endpoints exist for business records; journals have no delete route, but no reversal alternative exists.
- [ ] Backup and recovery procedures.
- [ ] Employee cash management reconciled separately from branch cash.
- [x] DPS/FDR deposits recorded as liabilities and profit income recorded separately on closing.
- [x] Loan principal and profit recovery recorded separately in journal lines.
- [x] Member groups kept out of main accounting journal.
- [~] Approval controls for account opening, closing, loan disbursement and sensitive operations: loan approval exists; account opening/closing approvals are missing.
- [~] Separate transaction date, posting date and accounting period fields.

## 11. Recommended Development Sequence (from story)

- [~] Phase 1 — Branch, Employee, Member & User Management: branch/member CRUD and employee group records exist; permission enforcement and employee-member assignment are partial.
- [~] Phase 2 — Savings Accounts & Employee Cash Management: savings CRUD/closing exist; employee cash reconciliation is partial.
- [~] Phase 3 — DPS Management: account/schedules/collection/closing exist; frequency schedules, payment status, approval and linked-savings payout are partial.
- [~] Phase 4 — FD Management: account/closing exist; linked-savings funding, profit distribution, approval and payout are partial.
- [~] Phase 5 — Loan Management: lifecycle exists through Cash/Bank; linked-savings disbursement/collection and settlement records are partial.
- [x] Phase 6 — Member Group Management: core group workflow is covered; frequency configuration is missing.
- [~] Phase 7 — Member-to-Member Transfers: basic atomic transfer exists; balance validation, approval, duplicate guard and reversal are missing.
- [~] Phase 8 — Accounting, Fiscal Year & Period Management: CRUD and auto-period assignment exist; closing enforcement and carry-forward are missing.
- [~] Phase 9 — Reports, Analytics & Notifications: base accounting and group reports exist; most operational reports and all notifications are missing.
