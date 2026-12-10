import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

const IDENTIFIER = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

function assertIdentifier(name) {
  if (!IDENTIFIER.test(name)) throw new Error(`Unsafe SQL identifier: ${name}`);
  return name;
}

function pickWritable(writable, body) {
  const values = {};
  for (const column of writable) {
    if (body[column] !== undefined) values[column] = body[column];
  }
  return values;
}

/**
 * Builds a POST-only REST router for one resource:
 *   POST /list   { page, limit, q, ...filters }
 *   POST /get    { id }
 *   POST /create { ...fields }
 *   POST /update { id, ...fields }
 *   POST /delete { id }
 *
 * Config: table, from, columns, writable, required, searchable, filters,
 * orderBy, hidden, tenant {society, branch}.
 */
export function createCrudRouter(config) {
  const {
    table,
    from,
    columns,
    writable,
    required = [],
    searchable = [],
    filters = [],
    orderBy = 't.created_at DESC',
    hidden = [],
    tenant = {},
  } = config;

  assertIdentifier(table);

  const router = Router();

  const serialize = (row) => {
    const clean = { ...row };
    delete clean.__total;
    for (const key of hidden) delete clean[key];
    return clean;
  };

  const findById = async (id) => {
    const result = await query(`SELECT ${columns} FROM ${from} WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    return serialize(result.rows[0]);
  };

  const applyTenantDefaults = (body) => {
    if (tenant.society && !body.society_id) body.society_id = env.defaultSocietyId;
    if (tenant.branch && !body.branch_id) body.branch_id = null;
  };

  const applyAudit = (body) => {
    body.created_by = body.created_by || env.systemUserId;
    body.updated_by = body.updated_by || env.systemUserId;
  };

  router.post(
    '/list',
    asyncHandler(async (req, res) => {
      const params = req.body ?? {};
      const page = Math.max(1, Number(params.page) || 1);
      const limit = Math.min(200, Math.max(1, Number(params.limit) || 20));
      const offset = (page - 1) * limit;

      const values = [];
      const conditions = [];

      if (params.q && searchable.length) {
        const term = `%${params.q}%`;
        values.push(term);
        const matches = searchable.map(
          (column) => `t.${assertIdentifier(column)} ILIKE $${values.length}`,
        );
        conditions.push(`(${matches.join(' OR ')})`);
      }

      for (const filter of filters) {
        const value = params[filter];
        if (value !== undefined && value !== '' && value !== null) {
          values.push(value);
          conditions.push(`t.${assertIdentifier(filter)} = $${values.length}`);
        }
      }

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

      const result = await query(
        `SELECT ${columns}, count(*) OVER() AS __total
           FROM ${from}
           ${where}
          ORDER BY ${orderBy}
          LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
        [...values, limit, offset],
      );

      const total = Number(result.rows[0]?.__total ?? 0);

      res.json({
        data: result.rows.map(serialize),
        meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
      });
    }),
  );

  router.post(
    '/get',
    asyncHandler(async (req, res) => {
      const { id } = req.body ?? {};
      if (!id) throw new ApiError(400, 'id is required');
      res.json({ data: await findById(id) });
    }),
  );

  router.post(
    '/create',
    asyncHandler(async (req, res) => {
      const body = pickWritable(writable, req.body ?? {});
      applyTenantDefaults(body);

      const missing = required.filter(
        (column) => body[column] === undefined || body[column] === null || body[column] === '',
      );
      if (missing.length) {
        throw new ApiError(400, `Missing required fields: ${missing.join(', ')}`);
      }

      applyAudit(body);
      const keys = Object.keys(body);

      const result = await query(
        `INSERT INTO ${assertIdentifier(table)} (${keys.map(assertIdentifier).join(', ')})
         VALUES (${keys.map((_, index) => `$${index + 1}`).join(', ')})
         RETURNING id`,
        keys.map((key) => body[key]),
      );

      res.status(201).json({ data: await findById(result.rows[0].id) });
    }),
  );

  router.post(
    '/update',
    asyncHandler(async (req, res) => {
      const { id, ...rest } = req.body ?? {};
      if (!id) throw new ApiError(400, 'id is required');

      const body = pickWritable(writable, rest);
      const keys = Object.keys(body);
      if (!keys.length) throw new ApiError(400, 'No updatable fields provided');

      body.updated_by = env.systemUserId;
      const allKeys = [...keys, 'updated_by'];

      const result = await query(
        `UPDATE ${assertIdentifier(table)}
            SET ${allKeys.map((key, index) => `${assertIdentifier(key)} = $${index + 1}`).join(', ')},
                updated_at = now()
          WHERE id = $${allKeys.length + 1}
          RETURNING id`,
        [...allKeys.map((key) => body[key]), id],
      );

      if (!result.rows[0]) throw new ApiError(404, 'Record not found');
      res.json({ data: await findById(id) });
    }),
  );

  router.post(
    '/delete',
    asyncHandler(async (req, res) => {
      const { id } = req.body ?? {};
      if (!id) throw new ApiError(400, 'id is required');

      const result = await query(
        `DELETE FROM ${assertIdentifier(table)} WHERE id = $1`,
        [id],
      );
      if (!result.rowCount) throw new ApiError(404, 'Record not found');
      res.json({ data: { id } });
    }),
  );

  return router;
}
