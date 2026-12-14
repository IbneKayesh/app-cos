import { Router } from 'express';
import { authRoutes, loginHandler } from './auth.routes.js';
import { journalsRoutes } from './journals.routes.js';
import { dashboardRoutes } from './dashboard.routes.js';
import { reportsRoutes } from './reports.routes.js';
import { transactionsRoutes } from './transactions.routes.js';
import { loansRoutes } from './loans.routes.js';

// One router per table: POST /{path}/{get-all|get|create|update|delete}.
import { societiesRoutes } from './societies.routes.js';
import { branchesRoutes } from './branches.routes.js';
import { productsRoutes } from './products.routes.js';
import { membersRoutes } from './members.routes.js';
import { savingsAccountsRoutes } from './savings-accounts.routes.js';
import { employeeAccountsRoutes } from './employee-accounts.routes.js';
import { savingsTransactionsRoutes } from './savings-transactions.routes.js';
import { partiesRoutes } from './parties.routes.js';
import { employeeTransactionsRoutes } from './employee-transactions.routes.js';

import { chartOfAccountsRoutes } from './chart-of-accounts.routes.js';
import { branchLedgersRoutes } from './branch-ledgers.routes.js';
import { financialYearsRoutes } from './financial-years.routes.js';
import { accountingPeriodsRoutes } from './accounting-periods.routes.js';
import { expenseCategoriesRoutes } from './expense-categories.routes.js';
import { memberAccountsRoutes } from './member-accounts.routes.js';
import { dpsAccountsRoutes } from './dps-accounts.routes.js';
import { dpsSchedulesRoutes } from './dps-schedules.routes.js';
import { fdrAccountsRoutes } from './fdr-accounts.routes.js';
import { loansCrudRoutes } from './loans-crud.routes.js';
import { loanSchedulesRoutes } from './loan-schedules.routes.js';
import { loanPenaltiesRoutes } from './loan-penalties.routes.js';
import { auditLogsRoutes } from './audit-logs.routes.js';
import { memberGroupsRoutes } from './member-groups.routes.js';

export const apiRouter = Router();

// Auth, dashboard, journals, reports and transaction helpers.
apiRouter.use('/auth', authRoutes);
apiRouter.post('/login', loginHandler);
apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/journals', journalsRoutes);
apiRouter.use('/reports', reportsRoutes);
apiRouter.use('/transactions', transactionsRoutes);
apiRouter.use('/loans', loansRoutes);

// Table routes.
apiRouter.use('/societies', societiesRoutes);
apiRouter.use('/branches', branchesRoutes);
apiRouter.use('/products', productsRoutes);
apiRouter.use('/members', membersRoutes);
apiRouter.use('/savings-accounts', savingsAccountsRoutes);
apiRouter.use('/employee-accounts', employeeAccountsRoutes);
apiRouter.use('/savings-transactions', savingsTransactionsRoutes);
apiRouter.use('/parties', partiesRoutes);
apiRouter.use('/employee-transactions', employeeTransactionsRoutes);

apiRouter.use('/chart-of-accounts', chartOfAccountsRoutes);
apiRouter.use('/branch-ledgers', branchLedgersRoutes);
apiRouter.use('/financial-years', financialYearsRoutes);
apiRouter.use('/accounting-periods', accountingPeriodsRoutes);
apiRouter.use('/expense-categories', expenseCategoriesRoutes);
apiRouter.use('/member-accounts', memberAccountsRoutes);
apiRouter.use('/dps-accounts', dpsAccountsRoutes);
apiRouter.use('/dps-schedules', dpsSchedulesRoutes);
apiRouter.use('/fdr-accounts', fdrAccountsRoutes);
apiRouter.use('/loans', loansCrudRoutes);
apiRouter.use('/loan-schedules', loanSchedulesRoutes);
apiRouter.use('/loan-penalties', loanPenaltiesRoutes);
apiRouter.use('/audit-logs', auditLogsRoutes);
apiRouter.use('/member-groups', memberGroupsRoutes);
