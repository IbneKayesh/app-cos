-- 2.8 centralized approval requests and notifications
-- One approval table serves every module. The request keeps the entity type,
-- action, target record and payload so one queue can review and apply it.

BEGIN;

CREATE TABLE IF NOT EXISTS f_approval_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id    UUID NOT NULL,
  branch_id     UUID,
  request_no    VARCHAR(50) NOT NULL,
  entity_type   VARCHAR(40) NOT NULL,                 -- Member, Employee, Savings Account, DPS Account, FDR Account, Loan
  action        VARCHAR(30) NOT NULL DEFAULT 'Create', -- Create, Close, Approve
  entity_id     UUID,
  title         VARCHAR(200) NOT NULL,
  payload       JSONB NOT NULL DEFAULT '{}'::jsonb,
  status        VARCHAR(20) NOT NULL DEFAULT 'Pending', -- Pending, Approved, Rejected
  requested_by  UUID,
  reviewed_by   UUID,
  reviewed_at   TIMESTAMPTZ,
  decision_note TEXT,
  created_by    UUID,
  updated_by    UUID,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
  --CONSTRAINT uq_approval_requests_no UNIQUE (society_id, request_no)
);

COMMIT;
