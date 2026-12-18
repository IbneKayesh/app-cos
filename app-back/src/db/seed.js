import { closePool, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';

const USER = env.systemUserId;

const ID = {
  society: '11111111-1111-1111-1111-111111111111',
  branchMain: '22222222-2222-2222-2222-222222222201',
  branchCity: '22222222-2222-2222-2222-222222222202',
  cash: '33333333-3333-3333-3333-333333333301',
  bank: '33333333-3333-3333-3333-333333333302',
  savingsPayable: '33333333-3333-3333-3333-333333333303',
  dpsPayable: '33333333-3333-3333-3333-333333333304',
  shareCapital: '33333333-3333-3333-3333-333333333305',
  serviceIncome: '33333333-3333-3333-3333-333333333306',
  salaryExpense: '33333333-3333-3333-3333-333333333307',
  stationeryExpense: '33333333-3333-3333-3333-333333333308',
  fdrPayable: '33333333-3333-3333-3333-333333333310',
  loanReceivable: '33333333-3333-3333-3333-333333333311',
  loanIncome: '33333333-3333-3333-3333-333333333312',
  fdrIncome: '33333333-3333-3333-3333-333333333313',
  cashTransit: '33333333-3333-3333-3333-333333333314',
  dpsIncome: '33333333-3333-3333-3333-333333333315',
  otherExpense: '33333333-3333-3333-3333-333333333316',
  financialYear: '44444444-4444-4444-4444-444444444401',
  productSavings: '66666666-6666-6666-6666-666666666601',
  productDps: '66666666-6666-6666-6666-666666666602',
  productFdr: '66666666-6666-6666-6666-666666666603',
  productLoan: '66666666-6666-6666-6666-666666666604',
  admin: '77777777-7777-7777-7777-777777777701',
};

const IDENTIFIER = /^[a-z0-9_]+$/;

async function insert(client, table, row) {
  const keys = Object.keys(row);
  for (const key of keys) {
    if (!IDENTIFIER.test(key)) throw new Error(`Unsafe column name: ${key}`);
  }
  const columns = keys.map((key) => `"${key}"`).join(', ');
  const params = keys.map((_, index) => `$${index + 1}`).join(', ');
  const values = keys.map((key) => row[key]);
  await client.query(
    `INSERT INTO ${table} (${columns}) VALUES (${params}) ON CONFLICT (id) DO NOTHING`,
    values,
  );
}

const pad2 = (value) => String(value).padStart(2, '0');

async function seed() {
  await withTransaction(async (client) => {
    // 1.1 societies (1 row)
    await insert(client, 'a_societies', {
      id: ID.society,
      society_code: 'SOM-001',
      name_en: 'Friend Circle Foundations',
      name_bn: 'সমৃদ্ধি বহুমুখী সমবায় সমিতি',
      registration_no: 'REG-2026-001',
      registration_date: '2026-07-01',
      logo: '/uploads/logo.png',
      email: 'info@samriddhi.example',
      phone: '+8801700000000',
      address_en: 'House 12, Road 5, Dhanmondi, Dhaka',
      address_bn: 'বাড়ি ১২, রোড ৫, ধানমন্ডি, ঢাকা',
      country: 'Bangladesh',
      currency_code: 'BDT',
      timezone: 'Asia/Dhaka',
      financial_year_start: 7,
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    // 1.2 branches (2 rows)
    await insert(client, 'a_branches', {
      id: ID.branchMain,
      society_id: ID.society,
      branch_code: 'BR-001',
      name_en: 'Central Branch',
      name_bn: 'কেন্দ্রীয় শাখা',
      phone: '+8801711111111',
      email: 'central@samriddhi.example',
      address_en: 'Dhanmondi, Dhaka',
      address_bn: 'ধানমন্ডি, ঢাকা',
      opening_date: '2026-07-01',
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    await insert(client, 'a_branches', {
      id: ID.branchCity,
      society_id: ID.society,
      branch_code: 'BR-002',
      name_en: 'Outside Branch',
      name_bn: 'উত্তরা শাখা',
      phone: '+8801722222222',
      email: 'uttara@samriddhi.example',
      address_en: 'Sector 7, Uttara, Dhaka',
      address_bn: 'সেক্টর ৭, উত্তরা, ঢাকা',
      opening_date: '2026-08-01',
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    // 1.3 chart of accounts (15 rows)
    const accounts = [
      [ID.cash, '1010', 'Cash in Hand', 'ASSET', 'DEBIT'],
      [ID.bank, '1020', 'Bank', 'ASSET', 'DEBIT'],
      [ID.loanReceivable, '1030', 'Loan Receivable', 'ASSET', 'DEBIT'],
      [ID.cashTransit, '1040', 'Cash Transit (Employee IOU)', 'ASSET', 'DEBIT'],
      [ID.savingsPayable, '2010', 'Savings Payable', 'LIABILITY', 'CREDIT'],
      [ID.dpsPayable, '2020', 'DPS Payable', 'LIABILITY', 'CREDIT'],
      [ID.fdrPayable, '2030', 'FDR Payable', 'LIABILITY', 'CREDIT'],
      [ID.shareCapital, '3010', 'Share Capital', 'EQUITY', 'CREDIT'],
      [ID.serviceIncome, '4010', 'Service Income', 'INCOME', 'CREDIT'],
      [ID.dpsIncome, '4020', 'DPS Profit Income', 'INCOME', 'CREDIT'],
      [ID.fdrIncome, '4030', 'FDR Profit Income', 'INCOME', 'CREDIT'],
      [ID.loanIncome, '4040', 'Loan Profit Income', 'INCOME', 'CREDIT'],
      [ID.salaryExpense, '5010', 'Salary Expense', 'EXPENSE', 'DEBIT'],
      [ID.stationeryExpense, '5020', 'Stationery Expense', 'EXPENSE', 'DEBIT'],
      [ID.otherExpense, '5030', 'Other Expense', 'EXPENSE', 'DEBIT'],
    ];

    for (const [id, code, name, type, normalBalance] of accounts) {
      await insert(client, 'b_chart_of_accounts', {
        id,
        society_id: ID.society,
        account_code: code,
        name_en: name,
        account_type: type,
        normal_balance: normalBalance,
        is_group: false,
        is_system_account: false,
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    // 1.4 products (4 rows), each linked to its chart of accounts ledger
    const products = [
      [ID.productSavings, 'SAV-001', 'General Savings', 'SAVINGS', 'Regular savings account', ID.savingsPayable],
      [ID.productDps, 'DPS-001', 'Monthly DPS', 'DPS', 'Monthly deposit pension scheme', ID.dpsPayable],
      [ID.productFdr, 'FDR-001', 'Fixed Deposit Receipt', 'FDR', 'Term deposit', ID.fdrPayable],
      [ID.productLoan, 'LON-001', 'General Loan', 'LOAN', 'Loan against member savings', ID.loanReceivable],
    ];

    for (const [id, product_code, name, category, description, coaId] of products) {
      await insert(client, 'b_products', {
        id,
        society_id: ID.society,
        chart_of_accounts_id: coaId,
        product_code,
        name_en: name,
        product_category: category,
        description,
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    // 1.6 financial years (1 row)
    await insert(client, 'b_financial_years', {
      id: ID.financialYear,
      society_id: ID.society,
      year_name: 'FY 2026-2027',
      start_date: '2026-07-01',
      end_date: '2027-06-30',
      is_current: true,
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    // 2.4 accounting periods (12 rows: July 2026 .. June 2027)
    for (let month = 0; month < 12; month += 1) {
      const year = 2026 + Math.floor((6 + month) / 12);
      const monthIndex = (6 + month) % 12;
      const start = `${year}-${pad2(monthIndex + 1)}-01`;
      const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
      const end = `${year}-${pad2(monthIndex + 1)}-${pad2(lastDay)}`;
      const name = new Date(Date.UTC(year, monthIndex, 1)).toLocaleString('en-US', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      });
      await insert(client, 'b_accounting_periods', {
        id: `55555555-5555-5555-5555-5555555555${pad2(month + 1)}`,
        society_id: ID.society,
        financial_year_id: ID.financialYear,
        period_name: name,
        start_date: start,
        end_date: end,
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    // 2.8 expense categories (10 rows). Each category needs a party (sub-ledger).
    const expenseCategories = [
      ['EXP-001', 'Office Rent', ID.otherExpense],
      ['EXP-002', 'Utilities', ID.otherExpense],
      ['EXP-003', 'Stationery', ID.stationeryExpense],
      ['EXP-004', 'Printing', ID.stationeryExpense],
      ['EXP-005', 'Travel', ID.otherExpense],
      ['EXP-006', 'Conveyance', ID.otherExpense],
      ['EXP-007', 'Salary', ID.salaryExpense],
      ['EXP-008', 'Honorarium', ID.salaryExpense],
      ['EXP-009', 'Meeting Refreshment', ID.otherExpense],
      ['EXP-010', 'Audit Fee', ID.otherExpense],
    ];

    for (const [index, [code, name, accountId]] of expenseCategories.entries()) {
      const suffix = pad2(index + 1);
      const partyId = `bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb${suffix}`;
      const categoryId = `ffffffff-ffff-ffff-ffff-fffffffff0${suffix}`;

      await insert(client, 'c_parties', {
        id: partyId,
        society_id: ID.society,
        branch_id: ID.branchMain,
        chart_of_accounts_id: accountId,
        account_id: accountId,
        source_type: 'Expenses',
        party_name: name,
        party_date: '2026-07-01',
        party_address: 'Head Office',
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });

      await insert(client, 'b_expense_categories', {
        id: categoryId,
        society_id: ID.society,
        account_id: accountId,
        party_id: partyId,
        code,
        name_en: name,
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });

      await insert(client, 'c_expense_cat_branch', {
        id: `dddddddd-dddd-dddd-dddd-dddddddddd${suffix}`,
        society_id: ID.society,
        branch_id: ID.branchMain,
        category_id: categoryId,
        chart_of_accounts_id: accountId,
        party_id: partyId,
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    // 3.1 members (1 row: Admin User only)
    await insert(client, 'b_members', {
      id: ID.admin,
      society_id: ID.society,
      branch_id: ID.branchMain,
      member_no: 'ADM-0001',
      member_group: 'Users',
      member_role: 'Admin',
      login_password: 'admin123',
      name_en: 'Admin User',
      gender: 'male',
      phone: '+8801700000000',
      email: 'adm-0001@samriddhi.example',
      occupation: 'System Administrator',
      present_address: 'Dhaka, Bangladesh',
      joining_date: '2026-07-01',
      share_count: 0,
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    // Party row for the admin member.
    await insert(client, 'c_parties', {
      id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbba1',
      society_id: ID.society,
      branch_id: ID.branchMain,
      chart_of_accounts_id: null,
      account_id: ID.admin,
      source_type: 'Member Accounts',
      party_name: 'Admin User',
      party_date: '2026-07-01',
      party_address: 'Dhaka, Bangladesh',
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    console.log('Seed data ready');
    console.log('  Login: ADM-0001 / admin123');
  });
}

seed()
  .then(closePool)
  .catch(async (error) => {
    console.error('Seed failed:', error.message);
    await closePool();
    process.exit(1);
  });
