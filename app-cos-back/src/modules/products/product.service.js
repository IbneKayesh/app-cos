'use strict';

const db = require('../../config/db');
const audit = require('../audit/audit.service');
const { conflict, notFound } = require('../../utils/errors');

const CATEGORIES = ['SAVINGS', 'DPS', 'FDR', 'LOAN'];

async function list(societyId) {
  const { rows } = await db.query(
    `SELECT p.*, (SELECT count(*)::int FROM product_rules r WHERE r.product_type_id = p.id) AS rule_count
       FROM product_types p
      WHERE p.society_id = $1
      ORDER BY p.product_category, p.code`,
    [societyId]
  );
  return rows;
}

async function create(client, ctx, input) {
  if (!CATEGORIES.includes(input.productCategory)) {
    throw conflict(`productCategory must be one of ${CATEGORIES.join(', ')}`);
  }
  const { rows } = await client.query(
    `INSERT INTO product_types (society_id, code, name_en, name_bn, product_category, description, is_active)
     VALUES ($1,$2,$3,$4,$5,$6,true) RETURNING *`,
    [ctx.societyId, input.code, input.nameEn, input.nameBn || input.nameEn, input.productCategory, input.description || '']
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    userId: ctx.userId,
    action: 'product.created',
    module: 'settings',
    tableName: 'product_types',
    recordId: rows[0].id,
    newValues: { code: input.code, category: input.productCategory },
    ip: ctx.ip,
  });

  return rows[0];
}

async function update(client, ctx, productId, input) {
  const { rows: existingRows } = await client.query(
    'SELECT * FROM product_types WHERE id = $1 AND society_id = $2 FOR UPDATE',
    [productId, ctx.societyId]
  );
  const existing = existingRows[0];
  if (!existing) throw notFound('Product not found');

  const { rows } = await client.query(
    `UPDATE product_types SET name_en=$3, name_bn=$4, description=$5, is_active=$6
      WHERE id=$1 AND society_id=$2 RETURNING *`,
    [
      productId,
      ctx.societyId,
      input.nameEn ?? existing.name_en,
      input.nameBn ?? existing.name_bn,
      input.description ?? existing.description,
      input.isActive ?? existing.is_active,
    ]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    userId: ctx.userId,
    action: 'product.updated',
    module: 'settings',
    tableName: 'product_types',
    recordId: productId,
    oldValues: { name_en: existing.name_en, is_active: existing.is_active },
    newValues: { name_en: rows[0].name_en, is_active: rows[0].is_active },
    ip: ctx.ip,
  });

  return rows[0];
}

async function listRules(societyId, productId) {
  const { rows } = await db.query(
    `SELECT * FROM product_rules WHERE society_id = $1 AND product_type_id = $2 ORDER BY effective_from DESC`,
    [societyId, productId]
  );
  return rows;
}

async function createRule(client, ctx, productId, input) {
  const { rows: products } = await client.query(
    'SELECT id FROM product_types WHERE id = $1 AND society_id = $2',
    [productId, ctx.societyId]
  );
  if (!products.length) throw notFound('Product not found');

  const { rows } = await client.query(
    `INSERT INTO product_rules (society_id, product_type_id, rule_name, calculation_method, rate, frequency,
       minimum_amount, maximum_amount, minimum_duration, maximum_duration, grace_period_days, effective_from,
       effective_to, configuration, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
    [
      ctx.societyId, productId, input.ruleName, input.calculationMethod, input.rate, input.frequency,
      input.minimumAmount, input.maximumAmount, input.minimumDuration, input.maximumDuration,
      input.gracePeriodDays || 0, input.effectiveFrom || new Date().toISOString().slice(0, 10),
      input.effectiveTo || null, JSON.stringify(input.configuration || {}), input.status || 'active',
    ]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    userId: ctx.userId,
    action: 'product.rule_created',
    module: 'settings',
    tableName: 'product_rules',
    recordId: rows[0].id,
    newValues: { product_type_id: productId, rule_name: input.ruleName, rate: input.rate },
    ip: ctx.ip,
  });

  return rows[0];
}

module.exports = { list, create, update, listRules, createRule, CATEGORIES };
