Below is a rewritten and professionally structured version of your requirements. I have corrected the grammar, improved the workflow, organized the steps, and clarified the business logic so it can be used as a Software Requirements Specification (SRS) or application development document.

Friend Circle Foundations

Cooperative Society Management System – Business Requirements & Operational Workflows

1. Organization Overview

Organization Name: Friend Circle Foundations

Friend Circle Foundations is a cooperative society that operates through two branches.

- Branches: 2
- Members: Approximately 50+ members per branch.
- Employees: 5 employees per branch.
- Total Employees: 10 employees.
- Total Members: Approximately 100+ members.

The application will manage members, employees, savings accounts, DPS, fixed deposits (FD), loans, member groups, financial transactions, accounting periods, and reporting.

The system should support centralized administration while maintaining branch-wise operations and financial records.

2. Operational Modules & Workflows

Operation 1: Member Registration & Savings Account Management

Employees visit members in the field to collect membership applications and savings deposits.

Business Workflow

1. Member Registration

- Employees visit members and collect membership information.
- Employees create membership applications through the application.
- Each application is submitted for approval and verification.

2. Member Approval

- An authorized person verifies the submitted information.
- Once approved, the member becomes an active member.
- Every approved member must have at least one savings account.

3. Day Opening Transaction

- Employees perform a daily opening transaction before starting field collection.
- The opening transaction records the employee's initial cash balance.

4. Savings Deposit & Withdrawal

- Employees collect savings deposits from members during field visits.
- Members make deposits and withdrawals through employees rather than directly through the branch.
- Collected money is initially recorded against the responsible employee's account.
- Each transaction must be recorded against the respective member's savings account.

5. Daily Closing Transaction

- Employees return to the branch after completing their field activities.
- They perform daily closing transactions.
- All collected money is reconciled and deposited into the branch account or cash ledger.
- The system verifies the employee's collected amount against the actual deposited amount.
- Any cash shortage or excess must be recorded.

Workflow Steps

1. Member Opening / Registration
2. Member Verification & Approval
3. Day Opening Transaction
4. Savings Deposit / Withdrawal
5. Daily Closing & Cash Reconciliation
6. Transfer Collected Funds to Branch Ledger

Operation 2: DPS (Deposit Pension Scheme) Management

Members can open DPS accounts with different installment frequencies.

Available DPS Types

- Daily
- Weekly
- Half-Monthly
- Monthly

Business Workflow

1. DPS Account Opening

- Members apply for a DPS account.
- Each DPS account must be linked to an existing member savings account.
- The system generates an installment schedule automatically.
- The system calculates the installment amount, total deposit amount, duration, and expected maturity amount.

2. DPS Approval

- The application is submitted for verification.
- Once approved, the DPS account becomes active.

3. Installment Schedule Generation

- The system automatically generates installment due dates.
- Each installment must have a due date, installment amount, payment status, and outstanding balance.

4. Installment Collection

- Members cannot deposit money directly into their DPS accounts.
- DPS installments must be collected through their linked savings accounts.
- When an installment is collected, the system automatically transfers the installment amount from the linked savings account to the DPS account.
- The system updates the installment payment status.

5. Premature / Mature Closing

- Members can request premature closure or close the DPS after maturity.
- The system calculates the applicable principal, profit, penalties, and final payable amount according to the organization's policy.
- Authorized personnel approve the closing transaction.

6. Final Balance Transfer

- After closing, the payable DPS balance is transferred to the member's linked savings account.
- The system records the closing details and transfer transaction.

Workflow Steps

1. DPS Account Opening
2. Verification & Approval
3. Automatic Installment Schedule Generation
4. Installment Collection Through Linked Savings Account
5. Premature / Mature Closing
6. Final Balance Transfer to Linked Savings Account

Operation 3: Fixed Deposit (FD) Management

The system will manage members' fixed deposit accounts, including deposit tracking, profit distribution, and maturity processing.

Business Workflow

1. FD Account Opening

- Members apply for a fixed deposit account.
- The application includes the deposit amount, duration, profit rate, and maturity date.
- The FD account must be linked to a member's savings account.

2. FD Approval

- The application is submitted for verification.
- After approval, the deposit amount is transferred from the linked savings account to the FD account.

3. Deposit Confirmation

- The system records the initial deposit and confirms the FD balance.
- The system tracks the deposit term and maturity date.

4. Profit Distribution

- Profit is calculated according to the approved profit rate and FD policy.
- Profit can be distributed half-yearly or yearly.
- The system records each profit distribution transaction.

5. Premature / Mature Closing

- Members can request premature closure or close the FD after maturity.
- The system calculates the principal amount, applicable profit, penalties, and final payable amount.
- Authorized personnel approve the closing.

6. Final Balance Transfer

- The final payable amount is transferred to the member's linked savings account.
- All closing and transfer transactions are recorded.

Workflow Steps

1. FD Account Opening
2. Verification & Approval
3. Initial Deposit Confirmation
4. Half-Yearly / Yearly Profit Distribution
5. Premature / Mature Closing
6. Final Balance Transfer to Linked Savings Account

Operation 4: Loan Management

The system will manage member loan applications, approvals, disbursements, repayment schedules, and installment collections.

Business Workflow

1. Loan Application

- Members apply for loans.
- The application includes the requested loan amount, interest/profit rate, loan duration, and repayment frequency.

2. Loan Approval

- Authorized personnel review the application.
- After verification and approval, the loan is activated.

3. Loan Disbursement

- The approved loan amount is transferred to the member's linked savings account.
- The system records the disbursement transaction.

4. Payment Schedule Generation

- The system automatically generates the loan repayment schedule.
- Each installment includes the due date, principal amount, interest/profit amount, and total installment amount.
- The system tracks paid, unpaid, overdue, and outstanding installments.

5. Installment Collection

- Loan installments are collected through the member's linked savings account.
- When an installment is collected, the system automatically deducts the installment amount from the savings account and updates the loan balance.
- The system updates the installment payment status.

Workflow Steps

1. Loan Application / Opening
2. Verification & Approval
3. Loan Disbursement to Linked Savings Account
4. Automatic Repayment Schedule Generation
5. Installment Collection Through Linked Savings Account
6. Loan Settlement / Closing

Operation 5: Member Group Management (Rotating Savings Group)

This module will manage informal rotating savings groups among members.

Important: This is an additional operational feature. It should not affect the organization's main accounting journal or general ledger.

Example: 10-Member Group

- A group consists of approximately 10 members (the number can be configurable).
- Each member contributes BDT 1,000 per round.
- Total collection per round: BDT 10,000.
- One member receives the entire collected amount in each round.
- Each member receives the collected amount only once during the complete cycle.

Business Workflow

Round 1:

- All 10 members contribute BDT 1,000 each.
- Total collection = BDT 10,000.
- Member 1 receives BDT 10,000.

Round 2:

- The 10 members contribute BDT 1,000 each.
- Total collection = BDT 10,000.
- Member 2 receives BDT 10,000.

Round 3:

- The 10 members contribute BDT 1,000 each.
- Total collection = BDT 10,000.
- Member 3 receives BDT 10,000.

This process continues until every member has received their turn.

System Features

- Create and manage member groups.
- Add or remove members before a group cycle starts.
- Configure contribution amounts and collection frequency.
- Maintain member contribution records.
- Track each round's total collection.
- Record the recipient of each round.
- Track received and pending contributions.
- Maintain the complete group cycle history.
- Generate group-wise and member-wise reports.

Workflow Steps

1. Group Creation
2. Member Assignment
3. Contribution Configuration
4. Round-wise Collection
5. Recipient Selection / Assignment
6. Fund Distribution
7. Next Round Processing
8. Group Cycle Completion

Note: Group transactions will remain separate from the main accounting journal and general ledger.

Operation 6: Member-to-Member Savings Account Transfer

The system will allow members to transfer money directly between their savings accounts.

Business Workflow

1. Select the sender's savings account.
2. Select the receiver's savings account.
3. Enter the transfer amount.
4. Validate the sender's available balance.
5. Verify that both accounts are active and eligible for transfers.
6. Submit the transfer for authorization if required.
7. Deduct the amount from the sender's savings account.
8. Credit the amount to the receiver's savings account.
9. Generate a unique transaction reference.
10. Provide transaction confirmation to both members.

Important Requirements

- Both accounts must belong to registered members.
- Transfers must be atomic: either both debit and credit succeed or neither does.
- Maintain complete transaction history.
- Prevent duplicate transactions.
- Support transfer reversal with proper authorization and audit history.

Operation 7: Reporting & Analytics

The application must provide comprehensive reports based on different user roles.

A. Member-Level Reports

Members should be able to view:

- Membership information.
- Savings account statements.
- Daily, weekly, monthly, and yearly savings summaries.
- Deposit and withdrawal history.
- DPS account statements.
- DPS installment schedules and payment history.
- FD account details and profit distribution history.
- Loan details and repayment schedules.
- Loan installment payment history.
- Member-to-member transfer history.
- Group contribution and distribution history.
- Current balances and outstanding amounts.

B. Employee-Level Reports

Employees should be able to view:

- Assigned member lists.
- New member registration reports.
- Pending membership applications.
- Daily collection reports.
- Savings deposit and withdrawal reports.
- DPS installment collection reports.
- Loan installment collection reports.
- Daily opening and closing reports.
- Employee-wise cash collection reports.
- Cash reconciliation reports.
- Employee transaction history.
- Outstanding collection reports.
- Branch-wise assigned member reports.

C. Admin-Level Reports

Administrators should have access to comprehensive organizational reports.

Membership Reports

- Total members.
- Active and inactive members.
- New member registrations.
- Branch-wise member reports.
- Employee-wise member reports.

Savings Reports

- Total savings balance.
- Deposit and withdrawal summaries.
- Member-wise savings statements.
- Branch-wise savings summaries.

DPS Reports

- Active DPS accounts.
- DPS installment collection reports.
- Due and overdue installments.
- Maturity reports.
- Premature closing reports.
- DPS profit and liability reports.

FD Reports

- Active FD accounts.
- FD maturity reports.
- Profit distribution reports.
- Premature closing reports.
- Total FD liabilities.

Loan Reports

- Active loans.
- Loan disbursement reports.
- Loan repayment reports.
- Outstanding loan balances.
- Overdue installments.
- Loan recovery reports.

Employee & Branch Reports

- Employee performance reports.
- Daily collection reports.
- Branch-wise financial summaries.
- Employee cash reconciliation.
- Branch cash and bank balance reports.

Accounting Reports

- General ledger.
- Trial balance.
- Income statement.
- Balance sheet.
- Cash book.
- Bank book.
- Journal report.
- Transaction ledger.
- Fiscal-year financial summaries.

Operation 8: Fiscal Year & Accounting Period Management

All financial transactions must be organized under fiscal years and accounting periods.

Business Workflow

1. Fiscal Year Creation

- Administrators can create fiscal years.
- Each fiscal year has a start date and end date.
- The system must support multiple fiscal years.

2. Accounting Period Creation

- Each fiscal year can contain multiple accounting periods.
- For example, monthly accounting periods.
- Each accounting period has a start date, end date, and status.

3. Transaction Assignment

- Every financial transaction must belong to the appropriate fiscal year and accounting period.
- The system automatically determines the accounting period based on the transaction date.

4. Accounting Period Closing

- Authorized administrators can close an accounting period.
- Once closed, no new transactions or modifications should be allowed in that period without an authorized adjustment process.

5. Fiscal Year Closing

- Administrators can close the fiscal year after completing reconciliation.
- The system generates year-end financial reports.
- Opening balances for the next fiscal year are carried forward according to accounting rules.

Workflow Steps

1. Fiscal Year Creation
2. Accounting Period Configuration
3. Transaction Recording & Period Assignment
4. Period-wise Reconciliation
5. Accounting Period Closing
6. Fiscal Year Closing
7. Opening Balance Carry Forward

3. Important System-Wide Requirements

In addition to the eight operational modules, the following requirements should apply throughout the application.

Feature | Description
Branch Management | Manage multiple branches independently.
Employee Management | Assign employees to specific branches.
Role-Based Access | Control permissions for Admin, Branch Manager, Employee, and Member.
Approval System | Support verification and approval workflows.
Transaction Tracking | Every transaction must have a unique reference number.
Audit Trail | Record who created, approved, modified, or reversed transactions.
Account Linking | Link DPS, FD, and Loan accounts with member savings accounts.
Balance Management | Maintain accurate real-time account balances.
Notifications | Notify members about deposits, installments, maturity, and loan dues.
Data Security | Restrict access to sensitive financial and member information.
Transaction Reversal | Support authorized reversals without deleting original transactions.
Backup & Recovery | Maintain reliable backups and recovery procedures.

4. Recommended Application Structure

The application can be organized into the following main modules:

Friend Circle Foundations

Cooperative Society Management System

Member Management

Savings Management

DPS Management

Fixed Deposit (FD)

Loan Management

Member Groups

Account Transfers

Reports & Analytics

Accounting & Ledger

Fiscal Year & Periods

Branch Management

Employee & Roles

5. Important Business Logic Clarifications

There are a few important points that should be finalized before development begins.

1. Employee cash management: Employee collections should be tracked separately from branch cash. The employee's opening balance, collections, withdrawals, expenses (if permitted), branch deposits, and closing balance must reconcile.

2. DPS and FD accounting: Customer deposits should be recorded as liabilities of the cooperative society, not as organizational income. Profit distributions must follow the approved accounting policy.

3. Loan accounting: Loan disbursement, principal recovery, and interest/profit recovery must be recorded separately.

4. Member groups: As requested, the rotating savings group module should operate independently of the main accounting journal.

5. Accounting integrity: Financial transactions should never be permanently deleted. Corrections should be handled through reversal or adjustment entries.

6. Approval controls: Account opening, closing, loan disbursement, and other sensitive operations should support configurable approval levels.

7. Transaction dates: The system should distinguish transaction date, posting date, and accounting period where necessary.

6. Recommended Development Sequence

To make development easier and reduce dependencies, I recommend implementing the system in this order:

Phase | Modules
Phase 1 | Branch, Employee, Member & User Management
Phase 2 | Savings Accounts & Employee Cash Management
Phase 3 | DPS Management
Phase 4 | FD Management
Phase 5 | Loan Management
Phase 6 | Member Group Management
Phase 7 | Member-to-Member Transfers
Phase 8 | Accounting, Fiscal Year & Period Management
Phase 9 | Reports, Analytics & Notifications

Final objective: Build a complete, branch-based cooperative society management system where every member's financial activities, employee collections, savings, DPS, FD, loans, and accounting records are connected, traceable, and properly reported.