/**
 * Resource definitions consumed by createCrudRouter.
 * Every table comes from "docs and files/pg-tables".
 */

export const resources = {
  societies: {
    table: 'a_societies',
    from: 'a_societies t',
    columns: 't.*',
    writable: [
      'society_code', 'name_en', 'name_bn', 'registration_no', 'registration_date',
      'logo', 'email', 'phone', 'address_en', 'address_bn', 'country',
      'currency_code', 'timezone', 'financial_year_start', 'status',
    ],
    required: [
      'society_code', 'name_en', 'registration_date', 'logo', 'email',
      'country', 'currency_code', 'timezone', 'financial_year_start', 'status',
    ],
    searchable: ['society_code', 'name_en', 'email'],
    orderBy: 't.name_en ASC',
  },

  branches: {
    table: 'a_branches',
    from: 'a_branches t LEFT JOIN a_societies s ON s.id = t.society_id',
    columns: 't.*, s.name_en AS society_name',
    writable: [
      'society_id', 'branch_code', 'name_en', 'name_bn', 'manager_id', 'phone',
      'email', 'address_en', 'address_bn', 'opening_date', 'status',
    ],
    required: ['branch_code', 'name_en', 'opening_date', 'status'],
    searchable: ['branch_code', 'name_en', 'phone', 'email'],
    filters: ['society_id', 'status'],
    orderBy: 't.branch_code ASC',
    tenant: { society: true },
  },

  'chart-of-accounts': {
    table: 'b_chart_of_accounts',
    from: 'b_chart_of_accounts t LEFT JOIN b_chart_of_accounts p ON p.id = t.parent_id',
    columns: 't.*, p.name_en AS parent_name',
    writable: [
      'society_id', 'parent_id', 'account_code', 'name_en', 'name_bn',
      'account_type', 'normal_balance', 'is_group', 'is_system_account', 'status',
    ],
    required: [
      'account_code', 'name_en', 'account_type', 'normal_balance',
      'is_group', 'is_system_account', 'status',
    ],
    searchable: ['account_code', 'name_en'],
    filters: ['society_id', 'account_type', 'status'],
    orderBy: 't.account_code ASC',
    tenant: { society: true },
  },

  'branch-ledgers': {
    table: 'b_branches_coa',
    from: `b_branches_coa t
           LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id
           LEFT JOIN a_branches b ON b.id = t.branch_id`,
    columns: 't.*, a.name_en AS account_name, a.account_code, b.name_en AS branch_name',
    writable: ['branch_id', 'account_id', 'status'],
    required: ['branch_id', 'account_id', 'status'],
    filters: ['branch_id', 'account_id'],
    orderBy: 't.created_at DESC',
    tenant: { branch: true },
  },

  'financial-years': {
    table: 'b_financial_years',
    from: 'b_financial_years t',
    columns: 't.*',
    writable: ['society_id', 'year_name', 'start_date', 'end_date', 'is_current', 'status'],
    required: ['year_name', 'start_date', 'end_date', 'is_current', 'status'],
    searchable: ['year_name'],
    filters: ['society_id', 'status'],
    orderBy: 't.start_date DESC',
    tenant: { society: true },
  },

  'accounting-periods': {
    table: 'b_accounting_periods',
    from: `b_accounting_periods t
           LEFT JOIN b_financial_years f ON f.id = t.financial_year_id`,
    columns: 't.*, f.year_name AS financial_year_name',
    writable: [
      'society_id', 'financial_year_id', 'period_name', 'start_date', 'end_date', 'status',
    ],
    required: ['financial_year_id', 'period_name', 'start_date', 'end_date', 'status'],
    searchable: ['period_name'],
    filters: ['society_id', 'financial_year_id', 'status'],
    orderBy: 't.start_date DESC',
    tenant: { society: true },
  },

  parties: {
    table: 'b_parties',
    from: 'b_parties t LEFT JOIN a_branches b ON b.id = t.branch_id',
    columns: 't.*, b.name_en AS branch_name',
    writable: [
      'society_id', 'branch_id', 'source_type', 'party_name', 'party_date',
      'party_address', 'status',
    ],
    required: ['source_type', 'party_name', 'party_date', 'status'],
    searchable: ['party_name', 'source_type'],
    filters: ['society_id', 'branch_id', 'status'],
    orderBy: 't.party_date DESC',
    tenant: { society: true, branch: true },
  },

  members: {
    table: 'c_members',
    from: 'c_members t LEFT JOIN a_branches b ON b.id = t.branch_id',
    columns: 't.*, b.name_en AS branch_name',
    writable: [
      'society_id', 'branch_id', 'member_no', 'member_group', 'member_role',
      'login_password', 'name_en', 'name_bn', 'father_name', 'mother_name',
      'spouse_name', 'gender', 'date_of_birth', 'nid_number', 'birth_certificate_no',
      'phone', 'email', 'occupation', 'present_address', 'permanent_address',
      'photo_path', 'joining_date', 'share_count', 'status',
    ],
    required: [
      'member_no', 'member_group', 'member_role', 'login_password',
      'name_en', 'gender', 'status',
    ],
    searchable: ['member_no', 'name_en', 'phone', 'email'],
    filters: ['society_id', 'branch_id', 'status', 'member_group'],
    orderBy: 't.member_no ASC',
    hidden: ['login_password'],
    tenant: { society: true, branch: true },
  },

  'member-accounts': {
    table: 'c_member_accounts',
    from: `c_member_accounts t
           LEFT JOIN c_members m ON m.id = t.member_id
           LEFT JOIN c_products p ON p.id = t.product_id
           LEFT JOIN a_branches b ON b.id = t.branch_id`,
    columns: `t.*, m.name_en AS member_name, m.member_no,
              p.name_en AS product_name, p.product_category, b.name_en AS branch_name`,
    writable: [
      'society_id', 'branch_id', 'member_id', 'product_id', 'account_no',
      'account_name', 'opening_date', 'closing_date', 'ledger_account_id', 'status',
    ],
    required: ['member_id', 'product_id', 'account_no', 'account_name', 'opening_date', 'status'],
    searchable: ['account_no', 'account_name'],
    filters: ['society_id', 'branch_id', 'member_id', 'product_id', 'status'],
    orderBy: 't.account_no ASC',
    tenant: { society: true, branch: true },
  },

  products: {
    table: 'c_products',
    from: 'c_products t',
    columns: 't.*',
    writable: [
      'society_id', 'code', 'name_en', 'name_bn', 'product_category',
      'description', 'status',
    ],
    required: ['code', 'name_en', 'product_category', 'status'],
    searchable: ['code', 'name_en'],
    filters: ['society_id', 'product_category', 'status'],
    orderBy: 't.code ASC',
    tenant: { society: true },
  },

  'savings-accounts': {
    table: 'c_savings_accounts',
    from: `c_savings_accounts t
           LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
           LEFT JOIN c_members m ON m.id = ma.member_id
           LEFT JOIN a_branches b ON b.id = t.branch_id`,
    columns: `t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name`,
    writable: [
      'society_id', 'branch_id', 'member_account_id', 'ledger_account_id',
      'minimum_balance', 'opening_deposit', 'profit_rate',
      'profit_calculation_method', 'withdrawal_limit',
      'last_profit_calculation_date', 'status',
    ],
    required: [
      'member_account_id', 'ledger_account_id', 'minimum_balance',
      'opening_deposit', 'profit_rate', 'profit_calculation_method',
      'withdrawal_limit', 'last_profit_calculation_date', 'status',
    ],
    filters: ['society_id', 'branch_id', 'status'],
    orderBy: 't.created_at DESC',
    tenant: { society: true, branch: true },
  },

  'dps-accounts': {
    table: 'c_dps_accounts',
    from: `c_dps_accounts t
           LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
           LEFT JOIN c_members m ON m.id = ma.member_id
           LEFT JOIN a_branches b ON b.id = t.branch_id`,
    columns: `t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name`,
    writable: [
      'society_id', 'branch_id', 'member_account_id', 'ledger_account_id',
      'installment_amount', 'frequency', 'start_date', 'maturity_date',
      'duration', 'duration_unit', 'total_installments', 'profit_rate',
      'calculation_method', 'expected_maturity_amount', 'status',
    ],
    required: [
      'member_account_id', 'ledger_account_id', 'installment_amount', 'frequency',
      'start_date', 'maturity_date', 'duration', 'duration_unit',
      'total_installments', 'profit_rate', 'calculation_method',
      'expected_maturity_amount', 'status',
    ],
    filters: ['society_id', 'branch_id', 'status', 'frequency'],
    orderBy: 't.created_at DESC',
    tenant: { society: true, branch: true },
  },

  'dps-schedules': {
    table: 'c_dps_schedules',
    from: `c_dps_schedules t
           LEFT JOIN c_dps_accounts d ON d.id = t.dps_account_id
           LEFT JOIN c_member_accounts ma ON ma.id = d.member_account_id`,
    columns: 't.*, ma.account_no',
    writable: [
      'society_id', 'branch_id', 'dps_account_id', 'installment_no', 'due_date',
      'due_amount', 'paid_amount', 'paid_date', 'status',
    ],
    required: ['dps_account_id', 'installment_no', 'due_date', 'due_amount', 'paid_amount', 'status'],
    filters: ['society_id', 'branch_id', 'dps_account_id', 'status'],
    orderBy: 't.due_date ASC',
    tenant: { society: true, branch: true },
  },
};
