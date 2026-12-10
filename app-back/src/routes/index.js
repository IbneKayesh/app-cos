import { Router } from 'express';
import { createCrudRouter } from './crud.js';
import { resources } from './resources.js';
import { authRouter, loginHandler } from './auth.routes.js';
import { journalRouter } from './journals.routes.js';
import { dashboardRouter } from './dashboard.routes.js';
import { memberProfileRouter } from './members.routes.js';

export const apiRouter = Router();

const ROUTE_PATHS = {
  'chart-of-accounts': 'chart-of-accounts',
  'branch-ledgers': 'branch-ledgers',
  'financial-years': 'financial-years',
  'accounting-periods': 'accounting-periods',
  'member-accounts': 'member-accounts',
  'savings-accounts': 'savings-accounts',
  'dps-accounts': 'dps-accounts',
  'dps-schedules': 'dps-schedules',
};

apiRouter.post('/', (req, res) => {
  const resources_ = Object.keys(resources).map((name) => `/api/${ROUTE_PATHS[name] ?? name}`);
  res.json({
    name: 'Society Management API',
    method: 'POST only',
    endpoints: [
      'POST /api/login',
      'POST /api/auth/login',
      'POST /api/dashboard/summary',
      ...resources_.map((path) => `POST ${path}/{list|get|create|update|delete}`),
      'POST /api/journals/{list|get|create}',
    ],
  });
});

apiRouter.use('/auth', authRouter);
apiRouter.post('/login', loginHandler);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/journals', journalRouter);
apiRouter.use('/members', memberProfileRouter);

for (const [name, config] of Object.entries(resources)) {
  apiRouter.use(`/${ROUTE_PATHS[name] ?? name}`, createCrudRouter(config));
}
