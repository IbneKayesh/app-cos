'use strict';

const db = require('../../config/db');
const audit = require('../audit/audit.service');
const { conflict, notFound } = require('../../utils/errors');

async function getProfile(societyId) {
  const { rows } = await db.query('SELECT * FROM societies WHERE id = $1', [societyId]);
  if (!rows.length) throw notFound('Society not found');
  return rows[0];
}

async function updateProfile(client, ctx, input) {
  const { rows: existingRows } = await client.query('SELECT * FROM societies WHERE id = $1 FOR UPDATE', [
    ctx.societyId,
  ]);
  const existing = existingRows[0];
  if (!existing) throw notFound('Society not found');

  const { rows } = await client.query(
    `UPDATE societies SET name_en=$2, name_bn=$3, email=$4, phone=$5, address_en=$6, address_bn=$7,
        logo=$8, financial_year_start=$9, status=$10, updated_at=now()
      WHERE id=$1 RETURNING *`,
    [
      ctx.societyId,
      input.nameEn ?? existing.name_en,
      input.nameBn ?? existing.name_bn,
      input.email ?? existing.email,
      input.phone ?? existing.phone,
      input.addressEn ?? existing.address_en,
      input.addressBn ?? existing.address_bn,
      input.logo ?? existing.logo,
      input.financialYearStart ?? existing.financial_year_start,
      input.status ?? existing.status,
    ]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    userId: ctx.userId,
    action: 'society.updated',
    module: 'settings',
    tableName: 'societies',
    recordId: ctx.societyId,
    oldValues: { name_en: existing.name_en, status: existing.status },
    newValues: { name_en: rows[0].name_en, status: rows[0].status },
    ip: ctx.ip,
  });

  return rows[0];
}

async function listBranches(societyId) {
  const { rows } = await db.query(
    `SELECT b.*, e.name_en AS manager_name
       FROM branches b LEFT JOIN employees e ON e.id = b.manager_id
      WHERE b.society_id = $1
      ORDER BY b.branch_code`,
    [societyId]
  );
  return rows;
}

async function createBranch(client, ctx, input) {
  const { rows } = await client.query(
    `INSERT INTO branches (society_id, branch_code, name_en, name_bn, manager_id, phone, email, address_en, address_bn,
       opening_date, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      ctx.societyId, input.branchCode, input.nameEn, input.nameBn || input.nameEn, input.managerId || null,
      input.phone || '', input.email || '', input.addressEn || '', input.addressBn || '',
      input.openingDate || new Date().toISOString().slice(0, 10), input.status || 'active',
    ]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId: rows[0].id,
    userId: ctx.userId,
    action: 'branch.created',
    module: 'settings',
    tableName: 'branches',
    recordId: rows[0].id,
    newValues: { branch_code: input.branchCode, name_en: input.nameEn },
    ip: ctx.ip,
  });

  return rows[0];
}

async function updateBranch(client, ctx, branchId, input) {
  const { rows: existingRows } = await client.query(
    'SELECT * FROM branches WHERE id = $1 AND society_id = $2 FOR UPDATE',
    [branchId, ctx.societyId]
  );
  const existing = existingRows[0];
  if (!existing) throw notFound('Branch not found');

  const { rows } = await client.query(
    `UPDATE branches SET name_en=$3, name_bn=$4, manager_id=$5, phone=$6, email=$7, address_en=$8, address_bn=$9,
        status=$10, updated_at=now()
      WHERE id=$1 AND society_id=$2 RETURNING *`,
    [
      branchId, ctx.societyId,
      input.nameEn ?? existing.name_en, input.nameBn ?? existing.name_bn,
      input.managerId !== undefined ? input.managerId : existing.manager_id,
      input.phone ?? existing.phone, input.email ?? existing.email,
      input.addressEn ?? existing.address_en, input.addressBn ?? existing.address_bn,
      input.status ?? existing.status,
    ]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId,
    userId: ctx.userId,
    action: 'branch.updated',
    module: 'settings',
    tableName: 'branches',
    recordId: branchId,
    oldValues: { status: existing.status, name_en: existing.name_en },
    newValues: { status: rows[0].status, name_en: rows[0].name_en },
    ip: ctx.ip,
  });

  return rows[0];
}

async function listSettings(societyId) {
  const { rows } = await db.query(
    'SELECT id, setting_key, setting_value, description, updated_at FROM society_settings WHERE society_id = $1 ORDER BY setting_key',
    [societyId]
  );
  return rows;
}

async function upsertSetting(client, ctx, settingKey, input) {
  const { rows } = await client.query(
    `INSERT INTO society_settings (id, society_id, setting_key, setting_value, description, updated_by, updated_at)
     VALUES (gen_random_uuid(), $1, $2, $3::jsonb, $4, $5, now())
     ON CONFLICT (id) DO UPDATE SET setting_value = EXCLUDED.setting_value, description = EXCLUDED.description,
        updated_by = EXCLUDED.updated_by, updated_at = now()
     RETURNING *`,
    [ctx.societyId, settingKey, JSON.stringify(input.value), input.description || null, ctx.userId]
  );

  // No unique key on (society_id, setting_key) in the schema, so remove any
  // duplicates that older writes may have produced.
  await client.query(
    `DELETE FROM society_settings s
      WHERE s.society_id = $1 AND s.setting_key = $2 AND s.id <> $3`,
    [ctx.societyId, settingKey, rows[0].id]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    userId: ctx.userId,
    action: 'settings.updated',
    module: 'settings',
    tableName: 'society_settings',
    recordId: rows[0].id,
    newValues: { setting_key: settingKey },
    ip: ctx.ip,
  });

  return rows[0];
}

async function listFinancialYears(societyId) {
  const { rows } = await db.query(
    `SELECT y.*, (SELECT count(*)::int FROM accounting_periods p WHERE p.financial_year_id = y.id) AS period_count
       FROM financial_years y WHERE y.society_id = $1 ORDER BY y.start_date DESC`,
    [societyId]
  );
  return rows;
}

async function createFinancialYear(client, ctx, input) {
  if (input.endDate <= input.startDate) throw conflict('endDate must be after startDate');

  if (input.isCurrent) {
    await client.query('UPDATE financial_years SET is_current = false WHERE society_id = $1', [ctx.societyId]);
  }

  const { rows } = await client.query(
    `INSERT INTO financial_years (society_id, year_name, start_date, end_date, is_current, status)
     VALUES ($1,$2,$3,$4,$5,'open') RETURNING *`,
    [ctx.societyId, input.yearName, input.startDate, input.endDate, Boolean(input.isCurrent)]
  );
  const year = rows[0];

  const periods = buildMonthlyPeriods(input.startDate, input.endDate);
  for (const period of periods) {
    await client.query(
      `INSERT INTO accounting_periods (society_id, financial_year_id, period_name, start_date, end_date, status)
       VALUES ($1,$2,$3,$4,$5,'open')`,
      [ctx.societyId, year.id, period.name, period.start, period.end]
    );
  }

  await audit.record(client, {
    societyId: ctx.societyId,
    userId: ctx.userId,
    action: 'financial_year.created',
    module: 'settings',
    tableName: 'financial_years',
    recordId: year.id,
    newValues: { year_name: input.yearName, periods: periods.length },
    ip: ctx.ip,
  });

  return { ...year, periods: periods.length };
}

function buildMonthlyPeriods(startDate, endDate) {
  const periods = [];
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  const cursor = new Date(start);

  while (cursor <= end) {
    const periodStart = new Date(cursor);
    const periodEnd = new Date(Date.UTC(periodStart.getUTCFullYear(), periodStart.getUTCMonth() + 1, 0));
    periods.push({
      name: periodStart.toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
      start: periodStart.toISOString().slice(0, 10),
      end: (periodEnd > end ? end : periodEnd).toISOString().slice(0, 10),
    });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    cursor.setUTCDate(1);
  }

  return periods;
}

module.exports = {
  getProfile, updateProfile, listBranches, createBranch, updateBranch,
  listSettings, upsertSetting, listFinancialYears, createFinancialYear,
};
