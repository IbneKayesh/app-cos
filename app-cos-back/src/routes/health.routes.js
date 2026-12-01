'use strict';

const express = require('express');
const db = require('../config/db');
const config = require('../config');
const { ok, fail } = require('../utils/response');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const dbInfo = await db.healthCheck();
    return ok(res, {
      status: 'ok',
      env: config.env,
      uptimeSeconds: Math.round(process.uptime()),
      database: { connected: true, ...dbInfo },
    });
  } catch (err) {
    return fail(res, 503, 'DB_UNAVAILABLE', 'Database is not reachable', { message: err.message });
  }
});

module.exports = router;
