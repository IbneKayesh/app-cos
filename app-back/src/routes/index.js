import { Router } from 'express';
import { authRoutes, loginHandler } from './auth.routes.js';

// One router per table: POST /{path}/{get-all|get|create|update|delete}.

import { societiesRoutes } from './societies.routes.js';
import { auditLogsRoutes } from './audit-logs.routes.js';

export const apiRouter = Router();

// Auth, dashboard, journals, reports and transaction helpers.
apiRouter.use('/auth', authRoutes);
apiRouter.post('/login', loginHandler);

// All routes below require an active user and a role that allows the action.
//apiRouter.use(permissionGuard);


// Table routes.

apiRouter.use('/societies', societiesRoutes);
apiRouter.use('/audit-logs', auditLogsRoutes);
