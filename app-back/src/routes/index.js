import { Router } from 'express';
import { authRouter, loginHandler } from './auth.routes.js';
import { journalRouter } from './journals.routes.js';
import { dashboardRouter } from './dashboard.routes.js';
import { memberProfileRouter } from './members.routes.js';
import { reportsRouter } from './reports.routes.js';
import { transactionsRouter } from './transactions.routes.js';
import { loanRouter } from './loans.routes.js';

// One router per table: POST /{path}/{list|get|create|update|delete}.
import { societiesRoutes } from './societies.routes.js';
import { branchesRouter } from './branches.routes.js';
import { chartOfAccountsRouter } from './chart-of-accounts.routes.js';
import { branchLedgersRouter } from './branch-ledgers.routes.js';
import { financialYearsRouter } from './financial-years.routes.js';
import { accountingPeriodsRouter } from './accounting-periods.routes.js';
import { partiesRouter } from './parties.routes.js';
import { expenseCategoriesRouter } from './expense-categories.routes.js';
import { membersCrudRouter } from './members-crud.routes.js';
import { memberAccountsRouter } from './member-accounts.routes.js';
import { productsRouter } from './products.routes.js';
import { savingsAccountsRouter } from './savings-accounts.routes.js';
import { dpsAccountsRouter } from './dps-accounts.routes.js';
import { dpsSchedulesRouter } from './dps-schedules.routes.js';
import { fdrAccountsRouter } from './fdr-accounts.routes.js';
import { loansCrudRouter } from './loans-crud.routes.js';
import { loanSchedulesRouter } from './loan-schedules.routes.js';
import { loanPenaltiesRouter } from './loan-penalties.routes.js';
import { auditLogsRouter } from './audit-logs.routes.js';
import { memberGroupsRouter } from './member-groups.routes.js';

export const apiRouter = Router();

// apiRouter.post('/', (req, res) => {
//   res.json({
//     name: 'Society Management API',
//     method: 'POST only',
//     endpoints: [
//       'POST /api/login',
//       'POST /api/auth/login',
//       'POST /api/dashboard/summary',
//       'POST /api/societies/{list|get|create|update|delete}',
//       'POST /api/branches/{list|get|create|update|delete}',
//       'POST /api/chart-of-accounts/{list|get|create|update|delete}',
//       'POST /api/branch-ledgers/{list|get|create|update|delete}',
//       'POST /api/financial-years/{list|get|create|update|delete}',
//       'POST /api/accounting-periods/{list|get|create|update|delete}',
//       'POST /api/parties/{list|get|create|update|delete}',
//       'POST /api/expense-categories/{list|get|create|update|delete}',
//       'POST /api/members/{list|get|create|update|delete}',
//       'POST /api/members/profile',
//       'POST /api/member-accounts/{list|get|create|update|delete}',
//       'POST /api/products/{list|get|create|update|delete}',
//       'POST /api/savings-accounts/{list|get|create|update|delete}',
//       'POST /api/dps-accounts/{list|get|create|update|delete}',
//       'POST /api/dps-schedules/{list|get|create|update|delete}',
//       'POST /api/fdr-accounts/{list|get|create|update|delete}',
//       'POST /api/loans/{list|get|create|update|delete}',
//       'POST /api/loan-schedules/{list|get|create|update|delete}',
//       'POST /api/loan-penalties/{list|get|create|update|delete}',
//       'POST /api/audit-logs/{list|get}',
//       'POST /api/member-groups/{list|get|detail|create|update|delete}',
//       'POST /api/member-groups/{add-member|remove-member|collect|draw}',
//       'POST /api/journals/{list|get|create}',
//       'POST /api/loans/{approve|disburse|collect|penalty}',
//       'POST /api/reports/{profit-loss|balances|ledger|sub-ledger}',
//       'POST /api/transactions/{savings|dps|fdr|transfer|member-transfer|expense}',
//     ],
//   });
// });

// Auth, dashboard, journals, reports and transaction helpers.
apiRouter.use('/auth', authRouter);
apiRouter.post('/login', loginHandler);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/journals', journalRouter);
apiRouter.use('/reports', reportsRouter);
apiRouter.use('/transactions', transactionsRouter);
apiRouter.use('/members', memberProfileRouter);
apiRouter.use('/loans', loanRouter);

// Table routes.
apiRouter.use('/societies', societiesRoutes);
apiRouter.use('/branches', branchesRouter);
apiRouter.use('/chart-of-accounts', chartOfAccountsRouter);
apiRouter.use('/branch-ledgers', branchLedgersRouter);
apiRouter.use('/financial-years', financialYearsRouter);
apiRouter.use('/accounting-periods', accountingPeriodsRouter);
apiRouter.use('/parties', partiesRouter);
apiRouter.use('/expense-categories', expenseCategoriesRouter);
apiRouter.use('/members', membersCrudRouter);
apiRouter.use('/member-accounts', memberAccountsRouter);
apiRouter.use('/products', productsRouter);
apiRouter.use('/savings-accounts', savingsAccountsRouter);
apiRouter.use('/dps-accounts', dpsAccountsRouter);
apiRouter.use('/dps-schedules', dpsSchedulesRouter);
apiRouter.use('/fdr-accounts', fdrAccountsRouter);
apiRouter.use('/loans', loansCrudRouter);
apiRouter.use('/loan-schedules', loanSchedulesRouter);
apiRouter.use('/loan-penalties', loanPenaltiesRouter);
apiRouter.use('/audit-logs', auditLogsRouter);
apiRouter.use('/member-groups', memberGroupsRouter);
