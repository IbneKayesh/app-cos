# db-tables

PostgreSQL schema for the Multi-Society Cooperative Management System — **103 tables** in 19 groups, generated from `pre-tables/` (the specs stay the source of truth).

## Contents

| File | Contents |
|---|---|
| `00_extensions.sql` | Notes on `gen_random_uuid()` (built in on PostgreSQL 13+) |
| `<group>.<item>_<table>.sql` | One file per table: `CREATE TABLE` with PK, `DEFAULT gen_random_uuid()`, `NOT NULL`, inline `UNIQUE`, `COMMENT`-style column notes |
| `98_views.sql` | Reporting views, run after all tables: `member_account_balances` derives every balance from posted `transaction_details` |
| `99_constraints.sql` | Every foreign key, the composite uniques from the spec's key list, and FK indexes |

**Why FKs live in `99_constraints.sql`:** several early groups (3, 6, 8, 9, 11) reference `journal_entries`, which belongs to group 12. Keeping foreign keys out of the table files means file order never blocks a build.

## Apply

Requires PostgreSQL 13+.

```bash
# from app-cos/app-cos-back, using DATABASE_URL from .env
npm run db:create
```

Or with `psql` directly:

```bash
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/cosdb
createdb cosdb

for f in $(ls *.sql | sort -V); do
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f "$f" || break
done
```

`sort -V` puts `00_extensions.sql` first and `99_constraints.sql` last.

## Conventions

- Primary keys: `UUID DEFAULT gen_random_uuid()`.
- Money `NUMERIC(19,4)`; rates `NUMERIC(9,6)`; timestamps `TIMESTAMPTZ`; structured config `JSONB`; status `VARCHAR(30)`.
- Every financial table carries `society_id`, and `branch_id` where the spec requires it.
- No `ON DELETE CASCADE` anywhere: posted financial rows are never deleted, and a delete that would orphan ledger history must fail loudly.
- `created_at`/`updated_at` default to `now()` but are not auto-updated by a trigger — the API sets `updated_at` on write so the change is attributable to a user.

## Regenerating

The files are generated from `pre-tables/`. If the specs change, regenerate rather than patching files by hand, so the numbering and column comments stay in sync.
