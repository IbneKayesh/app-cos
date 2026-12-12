import { pool, closePool, withTransaction } from '../config/db.js';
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
  penaltyIncome: '33333333-3333-3333-3333-333333333313',
  financialYear: '44444444-4444-4444-4444-444444444401',
  periodDec: '55555555-5555-5555-5555-555555555501',
  periodNov: '55555555-5555-5555-5555-555555555502',
  productSavings: '66666666-6666-6666-6666-666666666601',
  productDps: '66666666-6666-6666-6666-666666666602',
  productFdr: '66666666-6666-6666-6666-666666666603',
  admin: '77777777-7777-7777-7777-777777777701',
  memberRahim: '77777777-7777-7777-7777-777777777702',
  memberKarim: '77777777-7777-7777-7777-777777777703',
  accRahimSavings: '88888888-8888-8888-8888-888888888801',
  accRahimDps: '88888888-8888-8888-8888-888888888802',
  accKarimSavings: '88888888-8888-8888-8888-888888888803',
  savingsRahim: '99999999-9999-9999-9999-999999999901',
  savingsKarim: '99999999-9999-9999-9999-999999999902',
  dpsRahim: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01',
  fdrRahim: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa02',
  loanRahim: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa03',
  partyRahim: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01',
  partyKarim: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb02',
  partyRahimFdr: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb03',
  partyRahimLoan: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb04',
  partySupplies: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb05',
  partySalary: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb06',
  expenseSupplies: 'ffffffff-ffff-ffff-ffff-fffffffff001',
  expenseSalary: 'ffffffff-ffff-ffff-ffff-fffffffff002',
  subledgerRahim: '33333333-3333-3333-3333-333333333309',
  journalOpening: 'cccccccc-cccc-cccc-cccc-cccccccccc01',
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

function addMonths(date, months) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next.toISOString().slice(0, 10);
}

async function seed() {
  await withTransaction(async (client) => {
    await insert(client, 'a_societies', {
      id: ID.society,
      society_code: 'SOM-001',
      name_en: 'My Life Style',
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

    const accounts = [
      [ID.cash, '1010', 'Cash in Hand', 'ASSET', 'DEBIT', false],
      [ID.bank, '1020', 'Bank — Sonali Bank', 'ASSET', 'DEBIT', false],
      [ID.subledgerRahim, '2010-0001', 'Savings Payable — Rahim', 'LIABILITY', 'CREDIT', false],
      [ID.savingsPayable, '2010', 'Savings Payable', 'LIABILITY', 'CREDIT', false],
      [ID.dpsPayable, '2020', 'DPS Payable', 'LIABILITY', 'CREDIT', false],
      [ID.shareCapital, '3010', 'Share Capital', 'EQUITY', 'CREDIT', false],
      [ID.serviceIncome, '4010', 'Service Charge Income', 'INCOME', 'CREDIT', false],
      [ID.salaryExpense, '5010', 'Salary Expense', 'EXPENSE', 'DEBIT', false],
      [ID.stationeryExpense, '5020', 'Stationery Expense', 'EXPENSE', 'DEBIT', false],
      [ID.fdrPayable, '2030', 'FDR Payable', 'LIABILITY', 'CREDIT', false],
      [ID.loanReceivable, '1030', 'Loan Receivable', 'ASSET', 'DEBIT', false],
      [ID.loanIncome, '4020', 'Loan Profit Income', 'INCOME', 'CREDIT', false],
      [ID.penaltyIncome, '4030', 'Loan Penalty Income', 'INCOME', 'CREDIT', false],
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

    for (const [id, name, start, end] of [
      [ID.periodNov, 'November 2026', '2026-11-01', '2026-11-30'],
      [ID.periodDec, 'December 2026', '2026-12-01', '2026-12-31'],
    ]) {
      await insert(client, 'b_accounting_periods', {
        id,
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

    const products = [
      [ID.productSavings, 'SAV-001', 'General Savings', 'SAVINGS', 'Regular savings account'],
      [ID.productDps, 'DPS-001', 'Monthly DPS', 'DPS', 'Monthly deposit pension scheme'],
      [ID.productFdr, 'FDR-001', 'Fixed Deposit Receipt', 'FDR', 'Term deposit'],
    ];

    for (const [id, product_code, name, category, description] of products) {
      await insert(client, 'a_products', {
        id,
        society_id: ID.society,
        product_code,
        name_en: name,
        product_category: category,
        description,
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    const members = [
      [ID.admin, 'ADM-0001', 'Admin User', 'admin123', 'Users', 'male', '+8801700000000'],
      [ID.memberRahim, 'MEM-0001', 'Jony', 'member123', 'General', 'male', '+8801712345678'],
      [ID.memberKarim, 'MEM-0002', 'Job', 'member123', 'General', 'male', '+8801798765432']
    ];

    for (const [index, [id, memberNo, name, password, group, gender, phone]] of members.entries()) {
      await insert(client, 'c_members', {
        id,
        society_id: ID.society,
        branch_id: index === 2 ? ID.branchCity : ID.branchMain,
        member_no: memberNo,
        member_group: group,
        member_role: index === 0 ? 'Admin' : 'Member',
        login_password: password,
        name_en: name,
        gender,
        phone,
        email: `${memberNo.toLowerCase()}@samriddhi.example`,
        occupation: index === 0 ? 'System Administrator' : 'Business',
        present_address: 'Dhaka, Bangladesh',
        joining_date: '2026-07-01',
        share_count: index === 0 ? 0 : 10,
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    
    const parties = [
      [ID.partyRahim, ID.branchMain, ID.savingsPayable, 'Member Accounts', 'Abdur Rahim'],
      [ID.partyKarim, ID.branchCity, ID.savingsPayable, 'Member Accounts', 'Karim Uddin'],
      [ID.partyRahimFdr, ID.branchMain, ID.fdrPayable, 'Member Accounts', 'Abdur Rahim'],
      [ID.partyRahimLoan, ID.branchMain, ID.loanReceivable, 'Member Accounts', 'Abdur Rahim'],
      [ID.partySupplies, ID.branchMain, ID.stationeryExpense, 'Expenses', 'Stationery Vendor'],
      [ID.partySalary, ID.branchMain, ID.salaryExpense, 'Expenses', 'Office Staff'],
    ];

    for (const [id, branchId, accountId, sourceType, partyName] of parties) {
      await insert(client, 'b_parties', {
        id,
        society_id: ID.society,
        branch_id: branchId,
        account_id: accountId,
        source_type: sourceType,
        party_name: partyName,
        party_date: '2026-11-01',
        party_address: 'Dhaka',
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    // const memberAccounts = [
    //   [ID.accRahimSavings, ID.memberRahim, ID.productSavings, 'SAV-1001', 'Abdur Rahim — Savings', ID.savingsPayable],
    //   [ID.accRahimDps, ID.memberRahim, ID.productDps, 'DPS-1001', 'Abdur Rahim — Monthly DPS', ID.dpsPayable],
    //   [ID.accKarimSavings, ID.memberKarim, ID.productSavings, 'SAV-1002', 'Karim Uddin — Savings', ID.savingsPayable],
    // ];

    // for (const [id, memberId, productId, accountNo, accountName, ledgerId] of memberAccounts) {
    //   await insert(client, 'c_member_accounts', {
    //     id,
    //     society_id: ID.society,
    //     branch_id: memberId === ID.memberKarim ? ID.branchCity : ID.branchMain,
    //     member_id: memberId,
    //     product_id: productId,
    //     account_no: accountNo,
    //     account_name: accountName,
    //     opening_date: '2026-11-01',
    //     ledger_account_id: ledgerId,
    //     status: 'Active',
    //     created_by: USER,
    //     updated_by: USER,
    //   });
    // }

    for (const [id, memberAccountId, deposit] of [
      [ID.savingsRahim, ID.accRahimSavings, 5000],
      [ID.savingsKarim, ID.accKarimSavings, 2500],
    ]) {
      await insert(client, 'c_savings_accounts', {
        id,
        society_id: ID.society,
        branch_id: memberAccountId === ID.accKarimSavings ? ID.branchCity : ID.branchMain,
        member_account_id: memberAccountId,
        ledger_account_id: ID.savingsPayable,
        minimum_balance: 500,
        opening_deposit: deposit,
        party_id: memberAccountId === ID.accKarimSavings ? ID.partyKarim : ID.partyRahim,
        profit_rate: 4.5,
        profit_calculation_method: 'Daily balance',
        withdrawal_limit: 20000,
        last_profit_calculation_date: '2026-11-30',
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    await insert(client, 'c_dps_accounts', {
      id: ID.dpsRahim,
      society_id: ID.society,
      branch_id: ID.branchMain,
      member_account_id: ID.accRahimDps,
      party_id: ID.partyRahim,
      ledger_account_id: ID.dpsPayable,
      installment_amount: 1000,
      frequency: 'Monthly',
      start_date: '2026-11-01',
      maturity_date: '2027-10-01',
      duration: 12,
      duration_unit: 'Months',
      total_installments: 12,
      profit_rate: 7.5,
      calculation_method: 'Monthly compounding',
      expected_maturity_amount: 12450,
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    for (let installment = 1; installment <= 12; installment += 1) {
      const paid = installment === 1;
      await insert(client, 'c_dps_schedules', {
        id: `dddddd${String(installment).padStart(2, '0')}-dddd-dddd-dddd-dddddddddd01`,
        society_id: ID.society,
        branch_id: ID.branchMain,
        dps_account_id: ID.dpsRahim,
        installment_no: installment,
        due_date: addMonths('2026-11-01', installment - 1),
        due_amount: 1000,
        paid_amount: paid ? 1000 : 0,
        paid_date: paid ? '2026-11-03' : null,
        status: paid ? 'Paid' : 'Pending',
        created_by: USER,
        updated_by: USER,
      });
    }


    for (const [id, code, name, accountId, partyId] of [
      [ID.expenseSupplies, 'EXP-001', 'Stationery', ID.stationeryExpense, ID.partySupplies],
      [ID.expenseSalary, 'EXP-002', 'Salary', ID.salaryExpense, ID.partySalary],
    ]) {
      await insert(client, 'b_expense_categories', {
        id,
        society_id: ID.society,
        account_id: accountId,
        party_id: partyId,
        code,
        name_en: name,
        status: 'Active',
        created_by: USER,
        updated_by: USER,
      });
    }

    await insert(client, 'c_fdr_accounts', {
      id: ID.fdrRahim,
      society_id: ID.society,
      branch_id: ID.branchMain,
      member_account_id: ID.accRahimSavings,
      party_id: ID.partyRahimFdr,
      ledger_account_id: ID.fdrPayable,
      fdr_no: 'FDR-2026-0001',
      principal_amount: 50000,
      profit_rate: 8.5,
      start_date: '2026-11-01',
      maturity_date: '2027-11-01',
      duration: 12,
      duration_unit: 'Months',
      profit_payment_frequency: 'On maturity',
      expected_maturity_amount: 54250,
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    await insert(client, 'c_loans', {
      id: ID.loanRahim,
      society_id: ID.society,
      branch_id: ID.branchMain,
      member_account_id: ID.accRahimSavings,
      party_id: ID.partyRahimLoan,
      ledger_account_id: ID.loanReceivable,
      income_account_id: ID.loanIncome,
      penalty_account_id: ID.penaltyIncome,
      loan_no: 'LN-2026-0001',
      purpose: 'Small business working capital',
      principal_amount: 100000,
      profit_rate: 10,
      calculation_method: 'Flat annual profit',
      application_date: '2026-12-01',
      duration: 12,
      duration_unit: 'Months',
      total_installments: 12,
      outstanding_principal: 0,
      status: 'Applied',
      created_by: USER,
      updated_by: USER,
    });

    await insert(client, 'b_journal_entries', {
      id: ID.journalOpening,
      society_id: ID.society,
      branch_id: ID.branchMain,
      financial_year_id: ID.financialYear,
      accounting_period_id: ID.periodNov,
      journal_no: 'JV-2026-0001',
      journal_date: '2026-11-03',
      journal_type: 'Receipt',
      source_type: 'Savings',
      source_id: ID.savingsRahim,
      narration: 'Opening deposit — Abdur Rahim savings account',
      total_debit: 5000,
      total_credit: 5000,
      status: 'Active',
      created_by: USER,
      updated_by: USER,
      approved_by: ID.admin,
      approved_at: '2026-11-03T10:00:00Z',
    });

    await insert(client, 'b_journal_lines', {
      id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeee01',
      society_id: ID.society,
      branch_id: ID.branchMain,
      journal_entry_id: ID.journalOpening,
      account_id: ID.cash,
      party_id: ID.partyRahim,
      description: 'Cash received as opening deposit',
      debit: 5000,
      credit: 0,
      line_no: 1,
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    await insert(client, 'b_journal_lines', {
      id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeee02',
      society_id: ID.society,
      branch_id: ID.branchMain,
      journal_entry_id: ID.journalOpening,
      account_id: ID.savingsPayable,
      party_id: ID.partyRahim,
      description: 'Savings liability to Abdur Rahim',
      debit: 0,
      credit: 5000,
      line_no: 2,
      status: 'Active',
      created_by: USER,
      updated_by: USER,
    });

    // Older savings/DPS rows may predate the sub-ledger party link.
    // await client.query(`
    //   UPDATE c_savings_accounts s
    //      SET party_id = (
    //        SELECT p.id FROM c_member_accounts ma
    //          JOIN c_members m ON m.id = ma.member_id
    //          JOIN b_parties p ON p.party_name = m.name_en
    //           AND p.branch_id = s.branch_id
    //           AND p.source_type = 'Member Accounts'
    //         WHERE ma.id = s.member_account_id LIMIT 1)
    //    WHERE s.party_id IS NULL
    // `);
    // await client.query(`
    //   UPDATE c_dps_accounts d
    //      SET party_id = (
    //        SELECT p.id FROM c_member_accounts ma
    //          JOIN c_members m ON m.id = ma.member_id
    //          JOIN b_parties p ON p.party_name = m.name_en
    //           AND p.branch_id = d.branch_id
    //           AND p.source_type = 'Member Accounts'
    //         WHERE ma.id = d.member_account_id LIMIT 1)
    //    WHERE d.party_id IS NULL
    // `);

    // Sample audit entries: member updated, member added, member removed.
    const auditExamples = [
      {
        id: 'abababab-abab-abab-abab-ababababab01',
        society_id: ID.society,
        branch_id: ID.branchMain,
        table_name: 'c_members',
        record_id: ID.memberRahim,
        action: 'UPDATE',
        changed_by: USER,
        changed_at: '2026-12-10T09:15:00Z',
        old_data: {
          id: ID.memberRahim,
          member_no: 'MEM-0001',
          name_en: 'Abdur Rahim',
          phone: '+8801712345678',
          branch_id: ID.branchMain,
        },
        new_data: {
          id: ID.memberRahim,
          member_no: 'MEM-0001',
          name_en: 'Abdur Rahim',
          phone: '+8801712999999',
          branch_id: ID.branchMain,
        },
      },
      {
        id: 'abababab-abab-abab-abab-ababababab02',
        society_id: ID.society,
        branch_id: ID.branchCity,
        table_name: 'c_members',
        record_id: 'abababab-abab-abab-abab-ababababac01',
        action: 'INSERT',
        changed_by: USER,
        changed_at: '2026-12-10T11:40:00Z',
        old_data: null,
        new_data: {
          id: 'abababab-abab-abab-abab-ababababac01',
          member_no: 'MEM-0004',
          name_en: 'Jasim Ahmed',
          phone: '+8801812345678',
          branch_id: ID.branchCity,
        },
      },
      {
        id: 'abababab-abab-abab-abab-ababababab03',
        society_id: ID.society,
        branch_id: ID.branchMain,
        table_name: 'c_members',
        record_id: 'abababab-abab-abab-abab-ababababac02',
        action: 'DELETE',
        changed_by: USER,
        changed_at: '2026-12-10T16:05:00Z',
        old_data: {
          id: 'abababab-abab-abab-abab-ababababac02',
          member_no: 'MEM-0005',
          name_en: 'Jakia Sultana',
          phone: '+8801912345678',
          branch_id: ID.branchMain,
        },
        new_data: null,
      },
    ];

    for (const example of auditExamples) {
      await insert(client, 'b_audit_logs', example);
    }

    console.log('Seed data ready');
    console.log('  Login: ADM-0001 / admin123  (or MEM-0001 / member123)');
  });
}

seed()
  .then(closePool)
  .catch(async (error) => {
    console.error('Seed failed:', error.message);
    await closePool();
    process.exit(1);
  });
