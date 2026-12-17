/**
 * Role rules for API route protection.
 * Supported roles: Super Admin, Admin, Branch Manager, Users/Employee, Member.
 */

export function normalizeRole(memberRole) {
  const role = String(memberRole || '').trim().toLowerCase();
  if (role === 'super admin' || role === 'superadmin' || role === 'admin') return 'admin';
  if (role === 'branch manager' || role === 'manager') return 'manager';
  if (role === 'users' || role === 'employee' || role === 'staff' || role === 'user') {
    return 'employee';
  }
  return 'member';
}

const EMPLOYEE_READ_MODULES = new Set([
  'dashboard',
  'approvals',
  'notifications',
  'members',
  'savings-accounts',
  'dps-accounts',
  'fdr-accounts',
  'loans',
  'member-groups',
  'parties',
  'products',
  'branches',
  'expense-categories',
  'branch-ledgers',
]);

const EMPLOYEE_WRITE_ACTIONS = {
  'savings-transactions': new Set(['create', 'transfer']),
  'savings-accounts': new Set(['create', 'close']),
  'dps-accounts': new Set(['create', 'new-collections', 'close']),
  'fdr-accounts': new Set(['create', 'close']),
  loans: new Set(['create', 'collect', 'penalty']),
  'member-groups': new Set([
    'create',
    'update',
    'add-member',
    'remove-member',
    'collect',
    'draw',
  ]),
  'employee-transactions': new Set(['create']),
  members: new Set(['create', 'update']),
  notifications: new Set(['mark-read', 'mark-all-read']),
};

const MANAGER_READ_ONLY_MODULES = new Set([
  'societies',
  'branches',
  'products',
  'chart-of-accounts',
  'branch-ledgers',
  'financial-years',
  'accounting-periods',
  'audit-logs',
  'member-login',
]);

function splitPath(path) {
  const parts = String(path || '')
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean);
  return { moduleName: parts[0] || '', action: parts[1] || '' };
}

function isReadAction(action) {
  return (
    action.startsWith('get') ||
    ['detail', 'schedules', 'summary', 'unread-count', 'profile'].includes(action)
  );
}

/** Returns true when the role can call this API path and action. */
export function canAccess(roleName, path, body = {}) {
  const role = normalizeRole(roleName);
  const { moduleName, action } = splitPath(path);
  if (!moduleName) return true;

  if (role === 'admin') return true;

  // Financial records cannot be hard-deleted by lower roles.
  if (action === 'delete') return false;

  if (role === 'manager') {
    if (MANAGER_READ_ONLY_MODULES.has(moduleName)) return isReadAction(action);
    if (moduleName === 'members' && action === 'update') {
      if (body.member_role || body.member_group) return false;
    }
    return true;
  }

  if (role === 'employee') {
    if (moduleName === 'employees') return false;
    if (isReadAction(action)) {
      if (moduleName === 'dashboard' || moduleName === 'notifications') return true;
      return EMPLOYEE_READ_MODULES.has(moduleName);
    }
    const allowed = EMPLOYEE_WRITE_ACTIONS[moduleName];
    if (allowed && allowed.has(action)) {
      if (moduleName === 'members' && action === 'create') {
        if (body.member_role && body.member_role !== 'Member') return false;
        if (body.member_group && body.member_group !== 'Member') return false;
      }
      if (moduleName === 'members' && action === 'update') {
        if (body.member_role || body.member_group) return false;
      }
      return true;
    }
    return false;
  }

  // Member role: dashboard and notifications only.
  if (moduleName === 'dashboard' && action === 'summary') return true;
  if (moduleName === 'notifications') {
    return isReadAction(action) || ['mark-read', 'mark-all-read'].includes(action);
  }
  if (moduleName === 'members' && action === 'profile') return true;
  return false;
}
