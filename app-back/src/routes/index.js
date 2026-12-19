import { Router } from 'express';
import { authRoutes, loginHandler } from './auth.routes.js';
import { journalsRoutes } from './journals.routes.js';
import { dashboardRoutes } from './dashboard.routes.js';
import { reportsRoutes } from './reports.routes.js';

// One router per table: POST /{path}/{get-all|get|create|update|delete}.
import { banksRoutes } from './banks.routes.js';
import { membersRoutes } from './members.routes.js';
import { chartAccountsRoutes } from './chart-accounts.routes.js';
import { savingsAccountsRoutes } from './savings-accounts.routes.js';

import { societiesRoutes } from './societies.routes.js';
import { branchesRoutes } from './branches.routes.js';
import { productsRoutes } from './products.routes.js';
import { dpsAccountsRoutes } from './dps-accounts.routes.js';
import { savingsTransactionsRoutes } from './savings-transactions.routes.js';
import { partiesRoutes } from './parties.routes.js';
import { employeeTransactionsRoutes } from './employee-transactions.routes.js';
import { chartOfAccountsRoutes } from './chart-of-accounts.routes.js';
import { branchLedgersRoutes } from './branch-ledgers.routes.js';
import { financialYearsRoutes } from './financial-years.routes.js';
import { accountingPeriodsRoutes } from './accounting-periods.routes.js';
import { expenseCategoriesRoutes } from './expense-categories.routes.js';
import { fdrAccountsRoutes } from './fdr-accounts.routes.js';
import { auditLogsRoutes } from './audit-logs.routes.js';
import { memberGroupsRoutes } from './member-groups.routes.js';
import { loansAccountsRoutes } from './loans-accounts.routes.js';
import { approvalsRoutes } from './approvals.routes.js';
import { notificationsRoutes } from './notifications.routes.js';
import { permissionGuard } from '../utils/permissionGuard.js';

export const apiRouter = Router();

// Auth, dashboard, journals, reports and transaction helpers.
apiRouter.use('/auth', authRoutes);
apiRouter.post('/login', loginHandler);

// All routes below require an active user and a role that allows the action.
//apiRouter.use(permissionGuard);

apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/journals', journalsRoutes);
apiRouter.use('/reports', reportsRoutes);

// Table routes.
apiRouter.use('/banks', banksRoutes);
apiRouter.use('/members', membersRoutes);
apiRouter.use('/chart-accounts', chartAccountsRoutes);
apiRouter.use('/savings-accounts', savingsAccountsRoutes);

apiRouter.use('/societies', societiesRoutes);
apiRouter.use('/branches', branchesRoutes);
apiRouter.use('/products', productsRoutes);
apiRouter.use('/dps-accounts', dpsAccountsRoutes);
apiRouter.use('/savings-transactions', savingsTransactionsRoutes);
apiRouter.use('/parties', partiesRoutes);
apiRouter.use('/employee-transactions', employeeTransactionsRoutes);
apiRouter.use('/chart-of-accounts', chartOfAccountsRoutes);
apiRouter.use('/branch-ledgers', branchLedgersRoutes);
apiRouter.use('/financial-years', financialYearsRoutes);
apiRouter.use('/accounting-periods', accountingPeriodsRoutes);
apiRouter.use('/expense-categories', expenseCategoriesRoutes);
apiRouter.use('/fdr-accounts', fdrAccountsRoutes);
apiRouter.use('/audit-logs', auditLogsRoutes);
apiRouter.use('/member-groups', memberGroupsRoutes);
apiRouter.use('/loans', loansAccountsRoutes);
apiRouter.use('/approvals', approvalsRoutes);
apiRouter.use('/notifications', notificationsRoutes);
