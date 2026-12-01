'use strict';

const jwt = require('jsonwebtoken');

const config = require('../config');
const authService = require('../modules/auth/auth.service');
const { unauthorized } = require('../utils/errors');
const asyncHandler = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw unauthorized('Authentication required');
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret);
  } catch {
    throw unauthorized('Session expired, please sign in again');
  }

  if (payload.typ !== 'access') throw unauthorized('Invalid token');

  const ctx = await authService.buildContext(payload.sub, payload.sid, payload.bid);
  if (!ctx) throw unauthorized('Account is not active');

  req.ctx = ctx;
  next();
});

module.exports = { authenticate };
