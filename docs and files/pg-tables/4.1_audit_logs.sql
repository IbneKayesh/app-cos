-- 4.1 audit_logs
-- Keeps every insert/update/delete made to the business tables, including the
-- branch and society of the changed row. Triggers are attached automatically,
-- so no route can forget to write an audit entry.

BEGIN;

CREATE TABLE IF NOT EXISTS b_audit_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id    UUID,
  branch_id     UUID,
  table_name    VARCHAR(60) NOT NULL,                    -- Changed table
  record_id     UUID,                                    -- Changed row
  action        VARCHAR(10) NOT NULL,                    -- INSERT, UPDATE, DELETE
  changed_by    UUID,                                    -- Row's created_by/updated_by
  changed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),      -- Change time
  old_data      JSONB,                                   -- Row before the change
  new_data      JSONB                                    -- Row after the change
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_society ON b_audit_logs (society_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_branch ON b_audit_logs (branch_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table ON b_audit_logs (table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_changed_at ON b_audit_logs (changed_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_record ON b_audit_logs (record_id);

CREATE OR REPLACE FUNCTION fn_audit_row() RETURNS trigger AS $$
DECLARE
  old_row JSONB;
  new_row JSONB;
  payload JSONB;
BEGIN
  IF TG_OP = 'DELETE' THEN
    old_row := to_jsonb(OLD);
    payload := old_row;
  ELSIF TG_OP = 'UPDATE' THEN
    old_row := to_jsonb(OLD);
    new_row := to_jsonb(NEW);
    payload := new_row;
  ELSE
    new_row := to_jsonb(NEW);
    payload := new_row;
  END IF;

  INSERT INTO b_audit_logs
    (society_id, branch_id, table_name, record_id, action,
     changed_by, old_data, new_data)
  VALUES (
    (payload->>'society_id')::uuid,
    (payload->>'branch_id')::uuid,
    TG_TABLE_NAME,
    (payload->>'id')::uuid,
    TG_OP,
    coalesce(
      (payload->>'updated_by')::uuid,
      (payload->>'created_by')::uuid,
      (old_row->>'updated_by')::uuid,
      (old_row->>'created_by')::uuid
    ),
    old_row,
    new_row
  );

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  target text;
  tables text[] := ARRAY[
    'a_societies', 'a_branches',
    'b_chart_of_accounts', 'b_branches_coa', 'b_financial_years',
    'b_accounting_periods', 'b_parties', 'b_journal_entries',
    'b_journal_lines', 'b_expense_categories',
    'c_members', 'c_member_accounts', 'c_products', 'c_savings_accounts',
    'c_dps_accounts', 'c_dps_schedules', 'c_fdr_accounts', 'c_loans',
    'c_loan_schedules', 'c_loan_penalties'
  ];
BEGIN
  FOREACH target IN ARRAY tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_audit_%s ON %I', target, target);
    EXECUTE format(
      'CREATE TRIGGER trg_audit_%s AFTER INSERT OR UPDATE OR DELETE ON %I
         FOR EACH ROW EXECUTE FUNCTION fn_audit_row()',
      target,
      target
    );
  END LOOP;
END;
$$;

COMMIT;
