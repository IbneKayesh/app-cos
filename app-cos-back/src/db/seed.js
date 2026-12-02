'use strict';

/**
 * Demo seed — safe to run more than once.
 *
 * Every row uses a fixed UUID and ON CONFLICT DO NOTHING (or a NOT EXISTS
 * guard where the schema has no unique key), so a second run adds nothing.
 *
 *   npm run db:seed
 */

const bcrypt = require('bcrypt');
const { withTransaction, pool } = require('../config/db');
const logger = require('../config/logger');

const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Admin@123';

const uid = (n) => `a0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const SOCIETY = uid(1);
const BRANCH = { main: uid(101), second: uid(102) };
const ROLE = { admin: uid(201), manager: uid(202), accountant: uid(203), cashier: uid(204), collector: uid(205) };
const USER = { admin: uid(301), manager: uid(302), cashier: uid(303) };
const FY = uid(501);
const PRODUCT = { savings: uid(601), dps: uid(602), fdr: uid(603), loan: uid(604) };
const RULE = { savings: uid(611), dps: uid(612), fdr: uid(613), loan: uid(614) };
const PM = { cash: uid(701), bank: uid(702), bkash: uid(703), nagad: uid(704) };
const SEQ = (n) => uid(900 + n);

const MODULES = [
  'members', 'accounts', 'savings', 'dps', 'fdr', 'loans', 'collections',
  'transactions', 'accounting', 'expenses', 'income', 'payroll', 'profit',
  'reports', 'users', 'settings', 'approvals',
];
const ACTIONS = ['view', 'create', 'update', 'delete', 'approve'];

const ROLES = [
  { id: ROLE.admin, name: 'Super Admin', name_bn: 'সুপার অ্যাডমিন', description: 'Unrestricted access', system: true },
  { id: ROLE.manager, name: 'Manager', name_bn: 'ম্যানেজার', description: 'Branch operations and approvals', system: true },
  { id: ROLE.accountant, name: 'Accountant', name_bn: 'হিসাবরক্ষক', description: 'Accounting, expenses and reports', system: true },
  { id: ROLE.cashier, name: 'Cashier', name_bn: 'ক্যাশিয়ার', description: 'Counter transactions and receipts', system: true },
  { id: ROLE.collector, name: 'Collector', name_bn: 'সংগ্রাহক', description: 'Field collection only', system: true },
];

const GRANTS = [
  [ROLE.admin, MODULES, ACTIONS],
  [ROLE.manager, MODULES, ['view', 'create', 'update', 'approve']],
  [ROLE.accountant, ['accounting', 'expenses', 'income', 'reports', 'transactions', 'profit'], ['view', 'create', 'update']],
  [ROLE.cashier, ['members', 'savings', 'dps', 'fdr', 'transactions', 'collections'], ['view', 'create']],
  [ROLE.collector, ['members', 'savings', 'dps', 'collections'], ['view', 'create']],
];

// parent is referenced by account_code so insertion order stays readable
const COA = [
  { code: '1000', en: 'Assets', bn: 'সম্পদ', type: 'ASSET', balance: 'DEBIT', group: true },
  { code: '1100', en: 'Cash in Hand', bn: 'হাতে নগদ', type: 'ASSET', balance: 'DEBIT', group: false, parent: '1000' },
  { code: '1110', en: 'Cash at Bank', bn: 'ব্যাংকে নগদ', type: 'ASSET', balance: 'DEBIT', group: false, parent: '1000' },
  { code: '1200', en: 'Loans Receivable', bn: 'ঋণ receivable', type: 'ASSET', balance: 'DEBIT', group: false, parent: '1000' },
  { code: '1300', en: 'Investments', bn: 'বিনিয়োগ', type: 'ASSET', balance: 'DEBIT', group: false, parent: '1000' },
  { code: '2000', en: 'Liabilities', bn: 'দায়', type: 'LIABILITY', balance: 'CREDIT', group: true },
  { code: '2100', en: 'Member Savings Deposits', bn: 'সদস্য সঞ্চয়', type: 'LIABILITY', balance: 'CREDIT', group: false, parent: '2000' },
  { code: '2110', en: 'DPS Deposits', bn: 'ডিপিএস আমানত', type: 'LIABILITY', balance: 'CREDIT', group: false, parent: '2000' },
  { code: '2120', en: 'FDR Deposits', bn: 'এফডিআর আমানত', type: 'LIABILITY', balance: 'CREDIT', group: false, parent: '2000' },
  { code: '2200', en: 'Profit Payable to Members', bn: 'সদস্যদের প্রদেয় মুনাফা', type: 'LIABILITY', balance: 'CREDIT', group: false, parent: '2000' },
  { code: '3000', en: 'Equity', bn: 'ইকুইটি', type: 'EQUITY', balance: 'CREDIT', group: true },
  { code: '3100', en: 'Share Capital', bn: 'শেয়ার মূলধন', type: 'EQUITY', balance: 'CREDIT', group: false, parent: '3000' },
  { code: '3200', en: 'Statutory Reserve', bn: 'সংবিধিবদ্ধ রিজার্ভ', type: 'EQUITY', balance: 'CREDIT', group: false, parent: '3000' },
  { code: '3300', en: 'Retained Earnings', bn: 'সঞ্চিত মুনাফা', type: 'EQUITY', balance: 'CREDIT', group: false, parent: '3000' },
  { code: '4000', en: 'Income', bn: 'আয়', type: 'INCOME', balance: 'CREDIT', group: true },
  { code: '4100', en: 'Interest Income on Loans', bn: 'ঋণের সুদ আয়', type: 'INCOME', balance: 'CREDIT', group: false, parent: '4000' },
  { code: '4200', en: 'Service Charges and Fees', bn: 'সেবা ফি', type: 'INCOME', balance: 'CREDIT', group: false, parent: '4000' },
  { code: '4300', en: 'Penalty Income', bn: 'জরিমানা আয়', type: 'INCOME', balance: 'CREDIT', group: false, parent: '4000' },
  { code: '4400', en: 'Other Income', bn: 'অন্যান্য আয়', type: 'INCOME', balance: 'CREDIT', group: false, parent: '4000' },
  { code: '5000', en: 'Expenses', bn: 'ব্যয়', type: 'EXPENSE', balance: 'DEBIT', group: true },
  { code: '5100', en: 'Salaries and Allowances', bn: 'বেতন ও ভাতা', type: 'EXPENSE', balance: 'DEBIT', group: false, parent: '5000' },
  { code: '5200', en: 'Office Rent', bn: 'অফিস ভাড়া', type: 'EXPENSE', balance: 'DEBIT', group: false, parent: '5000' },
  { code: '5300', en: 'Utilities', bn: 'ইউটিলিটি', type: 'EXPENSE', balance: 'DEBIT', group: false, parent: '5000' },
  { code: '5400', en: 'Office Supplies', bn: 'অফিস সরঞ্জাম', type: 'EXPENSE', balance: 'DEBIT', group: false, parent: '5000' },
  { code: '5500', en: 'Other Expenses', bn: 'অন্যান্য ব্যয়', type: 'EXPENSE', balance: 'DEBIT', group: false, parent: '5000' },
].map((row, index) => ({ ...row, id: uid(400 + index) }));

const PRODUCTS = [
  { id: PRODUCT.savings, code: 'SAV', en: 'General Savings', bn: 'সাধারণ সঞ্চয়', category: 'SAVINGS', description: 'Open savings account for any member' },
  { id: PRODUCT.dps, code: 'DPS', en: 'Monthly DPS', bn: 'মাসিক ডিপিএস', category: 'DPS', description: 'Recurring deposit with monthly installments' },
  { id: PRODUCT.fdr, code: 'FDR', en: 'Fixed Deposit Receipt', bn: 'স্থায়ী আমানত', category: 'FDR', description: 'Term deposit held to maturity' },
  { id: PRODUCT.loan, code: 'LN', en: 'General Loan', bn: 'সাধারণ ঋণ', category: 'LOAN', description: 'Member loan on reducing balance' },
];

const RULES = [
  { id: RULE.savings, product: PRODUCT.savings, name: 'Savings 2026', method: 'simple', rate: 0.06, frequency: 'monthly', minAmount: 500, maxAmount: 1000000, minMonths: 1, maxMonths: 120, grace: 0, config: { profit_basis: 'daily_balance', rounding: 'nearest_paisa' } },
  { id: RULE.dps, product: PRODUCT.dps, name: 'DPS 2026', method: 'flat', rate: 0.08, frequency: 'monthly', minAmount: 500, maxAmount: 50000, minMonths: 12, maxMonths: 120, grace: 5, config: { installment_basis: 'monthly', late_fee: 0 } },
  { id: RULE.fdr, product: PRODUCT.fdr, name: 'FDR 2026', method: 'compound', rate: 0.09, frequency: 'yearly', minAmount: 10000, maxAmount: 5000000, minMonths: 3, maxMonths: 60, grace: 0, config: { compounding: 'quarterly' } },
  { id: RULE.loan, product: PRODUCT.loan, name: 'Loan 2026', method: 'reducing', rate: 0.12, frequency: 'monthly', minAmount: 1000, maxAmount: 500000, minMonths: 6, maxMonths: 60, grace: 3, config: { allocation_order: ['penalty', 'interest', 'principal', 'advance'] } },
];

const PAYMENT_METHODS = [
  { id: PM.cash, name: 'Cash', code: 'CASH', reference: false },
  { id: PM.bank, name: 'Bank Transfer', code: 'BANK', reference: true },
  { id: PM.bkash, name: 'bKash', code: 'BKASH', reference: true },
  { id: PM.nagad, name: 'Nagad', code: 'NAGAD', reference: true },
];

const SEQUENCES = [
  { id: SEQ(1), type: 'MEMBER', prefix: 'MEM', current: 6, padding: 6, fy: null },
  { id: SEQ(2), type: 'SAVINGS', prefix: 'SAV', current: 6, padding: 6, fy: null },
  { id: SEQ(3), type: 'DPS', prefix: 'DPS', current: 0, padding: 6, fy: null },
  { id: SEQ(4), type: 'FDR', prefix: 'FDR', current: 0, padding: 6, fy: null },
  { id: SEQ(5), type: 'LOAN', prefix: 'LOAN', current: 0, padding: 6, fy: null },
  { id: SEQ(6), type: 'RECEIPT', prefix: 'RCP', current: 0, padding: 6, fy: FY },
  { id: SEQ(7), type: 'EXPENSE', prefix: 'EXP', current: 0, padding: 6, fy: FY },
  { id: SEQ(8), type: 'JOURNAL', prefix: 'JV', current: 0, padding: 6, fy: FY },
  { id: SEQ(9), type: 'TRANSACTION', prefix: 'TXN', current: 0, padding: 6, fy: null },
  { id: SEQ(10), type: 'INCOME', prefix: 'INC', current: 0, padding: 6, fy: FY },
];

const MEMBERS = [
  { no: 'MEM-000001', en: 'Abdul Karim', bn: 'আব্দুল করিম', father: 'Rahim Uddin', mother: 'Fatema Begum', spouse: 'Rahima Khatun', gender: 'male', dob: '1985-04-12', nid: '1994850012341', birth: 'BC-1985-00001', phone: '01711000001', email: 'karim@example.com', occupation: 'Business', address: 'House 12, Road 3, Mirpur, Dhaka', joining: '2024-01-15', shares: 100, deposit: 5000 },
  { no: 'MEM-000002', en: 'Fatema Akter', bn: 'ফাতেমা আক্তার', father: 'Abdul Jalil', mother: 'Rokeya Begum', spouse: 'Kamal Hossain', gender: 'female', dob: '1990-08-23', nid: '1990850012342', birth: 'BC-1990-00002', phone: '01711000002', email: 'fatema@example.com', occupation: 'Teacher', address: 'House 8, Road 1, Uttara, Dhaka', joining: '2024-02-10', shares: 50, deposit: 3000 },
  { no: 'MEM-000003', en: 'Md. Shahidul Islam', bn: 'মোঃ শহীদুল ইসলাম', father: 'Nurul Islam', mother: 'Ayesha Khatun', spouse: 'Nasima Begum', gender: 'male', dob: '1978-11-05', nid: '1978850012343', birth: 'BC-1978-00003', phone: '01711000003', email: 'shahid@example.com', occupation: 'Farmer', address: 'Village Charpara, Savar, Dhaka', joining: '2024-03-05', shares: 200, deposit: 10000 },
  { no: 'MEM-000004', en: 'Nasrin Sultana', bn: 'নাসরিন সুলতানা', father: 'Moin Uddin', mother: 'Salma Begum', spouse: 'Jashim Uddin', gender: 'female', dob: '1995-02-17', nid: '1995850012344', birth: 'BC-1995-00004', phone: '01711000004', email: 'nasrin@example.com', occupation: 'Nurse', address: 'Flat 4B, Road 7, Dhanmondi, Dhaka', joining: '2024-04-20', shares: 25, deposit: 1500 },
  { no: 'MEM-000005', en: 'Rafiqul Hasan', bn: 'রফিকুল হাসান', father: 'Anwar Hossain', mother: 'Jahanara Begum', spouse: 'Sultana Razia', gender: 'male', dob: '1982-06-30', nid: '1982850012345', birth: 'BC-1982-00005', phone: '01711000005', email: 'rafiq@example.com', occupation: 'Shop Owner', address: 'Shop 5, Bazar Road, Gazipur', joining: '2024-05-12', shares: 150, deposit: 7500 },
  { no: 'MEM-000006', en: 'Sumaiya Khatun', bn: 'সুমাইয়া খাতুন', father: 'Habibur Rahman', mother: 'Rashida Begum', spouse: 'Imran Khan', gender: 'female', dob: '1998-09-09', nid: '1998850012346', birth: 'BC-1998-00006', phone: '01711000006', email: 'sumaiya@example.com', occupation: 'Student', address: 'House 21, Road 9, Banani, Dhaka', joining: '2024-06-01', shares: 10, deposit: 1000 },
];

async function seed(q) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const now = new Date().toISOString();

  // ---- society + branches -------------------------------------------------
  await q(
    `INSERT INTO societies (id, society_code, name_en, name_bn, registration_no, registration_date, logo,
       email, phone, address_en, address_bn, country, currency_code, timezone, financial_year_start, status)
     VALUES ($1,'DEMO01','Demo Multipurpose Cooperative Society Ltd.','ডেমো বহুমুখী সমবায় সমিতি লিঃ',
       'REG-DEMO-0001','2020-01-01','/uploads/demo-logo.png','info@demo-coop.local','01700000000',
       'House 1, Road 1, Dhaka 1207','বাড়ি ১, রোড ১, ঢাকা ১২০৭','Bangladesh','BDT','Asia/Dhaka',1,'active')
     ON CONFLICT DO NOTHING`,
    [SOCIETY]
  );

  await q(
    `INSERT INTO branches (id, society_id, branch_code, name_en, name_bn, phone, email, address_en, address_bn, opening_date, status)
     VALUES ($1,$2,'MAIN','Main Branch','প্রধান শাখা','01700000001','main@demo-coop.local',
               'House 1, Road 1, Dhaka 1207','বাড়ি ১, রোড ১, ঢাকা ১২০৭','2020-01-01','active'),
            ($3,$2,'UTTARA','Uttara Branch','উত্তরা শাখা','01700000002','uttara@demo-coop.local',
               'Sector 7, Uttara, Dhaka','সেক্টর ৭, উত্তরা, ঢাকা','2021-06-01','active')
     ON CONFLICT DO NOTHING`,
    [BRANCH.main, SOCIETY, BRANCH.second]
  );

  // ---- users --------------------------------------------------------------
  await q(
    `INSERT INTO users (id, name, email, phone, password_hash, profile_photo, preferred_language, is_active,
       last_login_at, password_changed_at)
     VALUES ($1,'System Administrator','admin@demo-coop.local','01700000010',$4,'','en',true,$5,$5),
            ($2,'Branch Manager','manager@demo-coop.local','01700000011',$4,'','en',true,$5,$5),
            ($3,'Counter Cashier','cashier@demo-coop.local','01700000012',$4,'','en',true,$5,$5)
     ON CONFLICT DO NOTHING`,
    [USER.admin, USER.manager, USER.cashier, passwordHash, now]
  );

  await q(
    `INSERT INTO society_settings (id, society_id, setting_key, setting_value, description, updated_by, updated_at)
     VALUES ($1,$2,'currency.format','{"symbol":"BDT","decimals":2}'::jsonb,'Currency formatting',$3,$4),
            ($5,$2,'loan.default_grace_days','3'::jsonb,'Default grace period for loan installments',$3,$4),
            ($6,$2,'receipt.footer','{"en":"Thank you for your deposit","bn":"আমানতের জন্য ধন্যবাদ"}'::jsonb,'Receipt footer text',$3,$4)
     ON CONFLICT DO NOTHING`,
    [uid(21), SOCIETY, USER.admin, now, uid(22), uid(23)]
  );

  await q(
    `INSERT INTO society_users (id, society_id, user_id, is_owner, status, joined_at)
     SELECT v.id, $1, v.user_id, v.is_owner, 'active', $2
       FROM (VALUES ($3::uuid, $4::uuid, true), ($5::uuid, $6::uuid, false), ($7::uuid, $8::uuid, false)) AS v(id, user_id, is_owner)
      WHERE NOT EXISTS (SELECT 1 FROM society_users su WHERE su.society_id = $1 AND su.user_id = v.user_id)`,
    [SOCIETY, now, uid(31), USER.admin, uid(32), USER.manager, uid(33), USER.cashier]
  );

  await q(
    `INSERT INTO user_branch_assignments (id, society_id, branch_id, user_id, is_primary, assigned_at)
     SELECT v.id, $1, $2, v.user_id, true, $3
       FROM (VALUES ($4::uuid, $5::uuid), ($6::uuid, $7::uuid), ($8::uuid, $9::uuid)) AS v(id, user_id)
      WHERE NOT EXISTS (SELECT 1 FROM user_branch_assignments a WHERE a.user_id = v.user_id AND a.branch_id = $2)`,
    [SOCIETY, BRANCH.main, now, uid(34), USER.admin, uid(35), USER.manager, uid(36), USER.cashier]
  );

  // ---- RBAC ---------------------------------------------------------------
  const permissionValues = [];
  const permissionParams = [];
  for (const module of MODULES) {
    for (const action of ACTIONS) {
      const base = permissionParams.length;
      permissionValues.push(`(gen_random_uuid(), $${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`);
      permissionParams.push(
        `${module}:${action}`,
        module,
        action,
        `${action.charAt(0).toUpperCase()}${action.slice(1)} ${module}`
      );
    }
  }
  await q(
    `INSERT INTO permissions (id, permission_key, module, action, description)
     VALUES ${permissionValues.join(',')}
     ON CONFLICT (permission_key) DO NOTHING`,
    permissionParams
  );

  for (const role of ROLES) {
    await q(
      `INSERT INTO roles (id, society_id, name, name_bn, description, is_system_role)
       VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`,
      [role.id, SOCIETY, role.name, role.name_bn, role.description, role.system]
    );
  }

  for (const [roleId, modules, actions] of GRANTS) {
    const keys = modules.flatMap((m) => actions.map((a) => `${m}:${a}`));
    await q(
      `INSERT INTO role_permissions (id, role_id, permission_id, granted)
       SELECT gen_random_uuid(), $1::uuid, p.id, true
         FROM permissions p
        WHERE p.permission_key = ANY($2::text[])
          AND NOT EXISTS (SELECT 1 FROM role_permissions rp WHERE rp.role_id = $1::uuid AND rp.permission_id = p.id)`,
      [roleId, keys]
    );
  }

  const userRoles = [
    [uid(41), USER.admin, ROLE.admin],
    [uid(42), USER.manager, ROLE.manager],
    [uid(43), USER.cashier, ROLE.cashier],
  ];
  for (const [id, userId, roleId] of userRoles) {
    await q(
      `INSERT INTO user_roles (id, society_id, branch_id, user_id, role_id, assigned_by, assigned_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING`,
      [id, SOCIETY, BRANCH.main, userId, roleId, USER.admin, now]
    );
  }

  // ---- approval workflows -------------------------------------------------
  const workflows = [
    { id: uid(620), module: 'loan', name: 'Loan Approval', description: 'Manager then Super Admin' },
    { id: uid(621), module: 'expense', name: 'Expense Approval', description: 'Manager sign-off' },
  ];
  for (const workflow of workflows) {
    await q(
      `INSERT INTO approval_workflows (id, society_id, module, workflow_name, description, is_active)
       VALUES ($1,$2,$3,$4,$5,true) ON CONFLICT DO NOTHING`,
      [workflow.id, SOCIETY, workflow.module, workflow.name, workflow.description]
    );
  }

  const workflowSteps = [
    { id: uid(630), workflow: workflows[0].id, step: 1, role: ROLE.manager },
    { id: uid(631), workflow: workflows[0].id, step: 2, role: ROLE.admin },
    { id: uid(632), workflow: workflows[1].id, step: 1, role: ROLE.manager },
  ];
  for (const step of workflowSteps) {
    await q(
      `INSERT INTO approval_workflow_steps (id, workflow_id, step_number, role_id, minimum_amount,
         maximum_amount, is_required)
       VALUES ($1,$2,$3,$4,0,999999999,true) ON CONFLICT DO NOTHING`,
      [step.id, step.workflow, step.step, step.role]
    );
  }

  // ---- chart of accounts --------------------------------------------------
  const coaByCode = new Map();
  for (const account of COA) {
    const parentId = account.parent ? coaByCode.get(account.parent).id : null;
    await q(
      `INSERT INTO chart_of_accounts (id, society_id, branch_id, parent_id, account_code, name_en, name_bn,
         account_type, normal_balance, is_group, is_system_account, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,true) ON CONFLICT DO NOTHING`,
      [account.id, SOCIETY, null, parentId, account.code, account.en, account.bn, account.type, account.balance, account.group]
    );
    coaByCode.set(account.code, account);
  }

  // ---- financial year + periods ------------------------------------------
  await q(
    `INSERT INTO financial_years (id, society_id, year_name, start_date, end_date, is_current, status)
     VALUES ($1,$2,'FY 2026','2026-01-01','2026-12-31',true,'open') ON CONFLICT DO NOTHING`,
    [FY, SOCIETY]
  );

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  for (let month = 0; month < 12; month += 1) {
    const start = new Date(Date.UTC(2026, month, 1));
    const end = new Date(Date.UTC(2026, month + 1, 0));
    await q(
      `INSERT INTO accounting_periods (id, society_id, financial_year_id, period_name, start_date, end_date, status)
       VALUES ($1,$2,$3,$4,$5,$6,'open') ON CONFLICT DO NOTHING`,
      [uid(510 + month + 1), SOCIETY, FY, `${monthNames[month]} 2026`, start.toISOString().slice(0, 10), end.toISOString().slice(0, 10)]
    );
  }

  // ---- payment methods, products, rules ----------------------------------
  for (const method of PAYMENT_METHODS) {
    await q(
      `INSERT INTO payment_methods (id, society_id, name, code, requires_reference, is_active)
       VALUES ($1,$2,$3,$4,$5,true) ON CONFLICT DO NOTHING`,
      [method.id, SOCIETY, method.name, method.code, method.reference]
    );
  }

  for (const product of PRODUCTS) {
    await q(
      `INSERT INTO product_types (id, society_id, code, name_en, name_bn, product_category, description, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,true) ON CONFLICT DO NOTHING`,
      [product.id, SOCIETY, product.code, product.en, product.bn, product.category, product.description]
    );
  }

  for (const rule of RULES) {
    await q(
      `INSERT INTO product_rules (id, society_id, product_type_id, rule_name, calculation_method, rate, frequency,
         minimum_amount, maximum_amount, minimum_duration, maximum_duration, grace_period_days, effective_from,
         configuration, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'2026-01-01',$13::jsonb,'active')
       ON CONFLICT DO NOTHING`,
      [rule.id, SOCIETY, rule.product, rule.name, rule.method, rule.rate, rule.frequency,
        rule.minAmount, rule.maxAmount, rule.minMonths, rule.maxMonths, rule.grace, JSON.stringify(rule.config)]
    );
  }

  // ---- number sequences ---------------------------------------------------
  for (const sequence of SEQUENCES) {
    await q(
      `INSERT INTO number_sequences (id, society_id, branch_id, document_type, prefix, current_number, padding_length, financial_year_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING`,
      [sequence.id, SOCIETY, null, sequence.type, sequence.prefix, sequence.current, sequence.padding, sequence.fy]
    );
  }

  // ---- members with savings accounts -------------------------------------
  const savingsLedgerId = coaByCode.get('2100').id;
  const productByCategory = new Map(PRODUCTS.map((p) => [p.category, p]));

  for (let index = 0; index < MEMBERS.length; index += 1) {
    const member = MEMBERS[index];
    const memberId = uid(800 + index + 1);
    const accountId = uid(850 + index + 1);
    const savingsId = uid(870 + index + 1);

    await q(
      `INSERT INTO members (id, society_id, branch_id, member_no, name_en, name_bn, father_name, mother_name,
         spouse_name, gender, date_of_birth, nid_number, birth_certificate_no, phone, email, occupation,
         present_address, permanent_address, photo_path, joining_date, share_count, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$17,'',$18,$19,'active')
       ON CONFLICT DO NOTHING`,
      [memberId, SOCIETY, BRANCH.main, member.no, member.en, member.bn, member.father, member.mother,
        member.spouse, member.gender, member.dob, member.nid, member.birth, member.phone, member.email,
        member.occupation, member.address, member.joining, member.shares]
    );

    await q(
      `INSERT INTO member_accounts (id, society_id, branch_id, member_id, product_type_id, account_no, account_name,
         opening_date, status, ledger_account_id, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'active',$9,$10) ON CONFLICT DO NOTHING`,
      [accountId, SOCIETY, BRANCH.main, memberId, productByCategory.get('SAVINGS').id,
        `SAV-${String(index + 1).padStart(6, '0')}`, `${member.en} - Savings`, member.joining, savingsLedgerId, USER.admin]
    );

    await q(
      `INSERT INTO savings_accounts (id, society_id, branch_id, member_account_id, minimum_balance, opening_deposit,
         profit_rate, profit_calculation_method, withdrawal_limit, last_profit_calculation_date)
       VALUES ($1,$2,$3,$4,500,$5,0.060000,'daily_balance',50000,'2026-11-30') ON CONFLICT DO NOTHING`,
      [savingsId, SOCIETY, BRANCH.main, accountId, member.deposit]
    );
  }
}

async function main() {
  logger.info('Seeding demo data…');
  await withTransaction((client) => seed((sql, params) => client.query(sql, params)));

  const { rows } = await pool.query(`
    SELECT 'societies' AS table_name, count(*)::int AS rows FROM societies
    UNION ALL SELECT 'branches', count(*)::int FROM branches
    UNION ALL SELECT 'users', count(*)::int FROM users
    UNION ALL SELECT 'roles', count(*)::int FROM roles
    UNION ALL SELECT 'permissions', count(*)::int FROM permissions
    UNION ALL SELECT 'role_permissions', count(*)::int FROM role_permissions
    UNION ALL SELECT 'chart_of_accounts', count(*)::int FROM chart_of_accounts
    UNION ALL SELECT 'accounting_periods', count(*)::int FROM accounting_periods
    UNION ALL SELECT 'payment_methods', count(*)::int FROM payment_methods
    UNION ALL SELECT 'product_types', count(*)::int FROM product_types
    UNION ALL SELECT 'product_rules', count(*)::int FROM product_rules
    UNION ALL SELECT 'number_sequences', count(*)::int FROM number_sequences
    UNION ALL SELECT 'members', count(*)::int FROM members
    UNION ALL SELECT 'member_accounts', count(*)::int FROM member_accounts
    UNION ALL SELECT 'savings_accounts', count(*)::int FROM savings_accounts
    ORDER BY table_name
  `);

  logger.info({ counts: rows }, 'Seed complete');
  console.table(rows);
  console.log(`\nLogin: admin@demo-coop.local / ${DEMO_PASSWORD}`);
}

main()
  .then(() => pool.end())
  .catch(async (err) => {
    logger.error({ err }, 'Seed failed');
    console.error(err.message);
    await pool.end();
    process.exit(1);
  });
