# Gap Task List

This list compares `todo.md` with the current app. Each task closes one gap.

## 1. Brand and Organization

- [x] Change the app name from "Samriddhi" to the society name after login in Topbar.
- [x] Update seed society name to "Friend Circle Foundations".
- [x] Check all hardcoded society names in UI and seed data.

## 2. Employees and Role-Based Access

- [ already have member table for employee] Add employee management (employee profile, branch assignment, status).
- [ employee wise roles are already assigned, as role apply permission ] Add role permissions for Admin, Branch Manager, Employee and Member.
- [ ] Add backend permission checks for every API route.
- [ ] Add only allowed menu items and pages for each role.
- [ not required now ] Add login token or session validation.
- [ not required now ] Add logout session record.
- [x] Add `/member-login/get-all` backend route and mount it.
- [ ] Protect sensitive financial and member data from lower roles.

## 3. Employee Field Cash Workflow

- [ not required now ] Add day opening record for each employee.
- [ not required now ] Record employee opening cash balance.
- [x] Record savings collection against the responsible employee account.
- [ ] Add day closing record for each employee.
- [ ] Compare collected amount with deposited amount.
- [ ] Record cash shortage and cash excess.
- [ ] Transfer collected funds to branch cash/bank ledger.
- [ ] Add employee daily collection and closing reports.
- [ ] Add employee cash reconciliation report.

## 4. Member Approval and Savings Account

- [x] Require at least one savings account after member approval.
- [ ] Create or prompt savings account during member approval.
- [x] Block member activation if no savings account exists.
- [ ] Add member and account status checks in approval flow.

## 5. Savings Account and Member Transfer

- [x] Check available balance before savings withdrawal.
- [x] Enforce minimum balance and withdrawal limit.
- [x] Validate employee account in savings deposit and withdrawal.
- [x] Check sender balance before member-to-member transfer.
- [x] Prevent transfer between two accounts of the same member.
- [x] Prevent duplicate transfer requests.
- [ ] Add authorized transfer reversal with audit history. (Journal reverse exists; role check is pending.)
- [x] Send transfer confirmation notification to both members.

## 6. DPS Management

- [x] Generate installment schedule automatically on approval.
- [x] Support Daily, Weekly, Half-Monthly and Monthly schedules.
- [x] Calculate due dates from frequency, not always monthly.
- [x] Check linked savings balance before installment collection.
- [x] Check previous unpaid installments before new collection.
- [x] Update installment status to Pending, Partial, Paid or Overdue.
- [x] Block duplicate installment collection.
- [x] Transfer final DPS balance to linked savings account on closing.
- [ ] Add DPS member statement and DPS reports.

## 7. FDR Management

- [x] Post initial FDR deposit transfer from linked savings account on approval.
- [x] Add half-yearly and yearly profit distribution.
- [x] Add profit distribution records and transactions.
- [x] Add premature closing penalty (entered amount).
- [x] Transfer final FDR balance to linked savings account on closing.
- [ ] Add FDR member statement and FDR reports.

## 8. Loan Management

- [x] Transfer approved loan disbursement to linked savings account.
- [x] Collect loan installments from linked savings account.
- [x] Check savings balance before loan collection.
- [x] Keep principal and profit recovery separate in journals (already partly done).
- [ ] Add loan settlement/closing report.
- [ ] Add loan statement and loan reports.

## 9. Member Groups

- [ ] Add configurable collection frequency.
- [ ] Add configurable round/contribution settings as in story.
- [ ] Support pending and partial contribution status.
- [ ] Track received and pending contributions.
- [ ] Add group-wise and member-wise reports.
- [x] Keep group transactions separate from the main journal (already done).

## 10. Accounting Period and Fiscal Year

- [x] Add accounting period closing.
- [x] Block new transactions and changes in a closed period.
- [x] Add fiscal year closing.
- [ ] Add year-end financial reports.
- [ ] Add opening balance carry forward to next fiscal year.
- [ ] Add transaction date, posting date and accounting period distinction if required.
- [ ] Add reversal or adjustment flow instead of hard delete.
- [ ] Remove or restrict delete endpoints for financial records.

## 11. Approvals

- [ ] Add configurable approval levels.
- [ ] Send loan disbursement through approval if required.
- [ ] Apply approval checks consistently for opening, closing and sensitive actions.
- [x] Record approver, date and decision note in audit history.

## 12. Notifications

- [x] Notify members about deposits and withdrawals.
- [ ] Notify members about DPS installment due dates and collection.
- [ ] Notify members about DPS and FDR maturity.
- [ ] Notify members about loan dues and overdue installments.
- [ ] Notify members about group collections and payouts.

## 13. Reports and Analytics

- [ ] Add member statements for savings, DPS, FDR, loans, transfers and groups.
- [ ] Add daily, weekly, monthly and yearly savings summaries.
- [ ] Add membership reports (total, active, inactive, new, branch-wise, employee-wise).
- [ ] Add DPS reports (active, due/overdue, maturity, closing, profit/liability).
- [ ] Add FDR reports (active, maturity, profit distribution, closing, liability).
- [ ] Add loan reports (active, disbursement, repayment, outstanding, overdue, recovery).
- [ ] Add employee reports (assigned members, pending applications, daily collection, opening/closing, reconciliation, transaction history).
- [ ] Add branch cash and bank balance reports.
- [ ] Add accounting reports: trial balance, cash book, bank book, journal report, fiscal-year summary.
- [x] Fix broken SQL in `journals.routes.js` `/get-all`.

## 14. Backup and Recovery

- [ not required now ] Add backup process and backup schedule.
- [ not required now ] Add recovery procedure and restore check.
- [ not required now ] Document backup and recovery steps in project docs.

## Checks

- [x] Run backend syntax check after backend edits.
- [x] Run `npm --prefix app-front run build` after frontend edits.
- [ ] Test each changed workflow against `todo.md`.
