'use strict';

const express = require('express');
const { z } = require('zod');

const authService = require('./auth.service');
const { authenticate } = require('../../middleware/auth');
const asyncHandler = require('../../utils/asyncHandler');
const { ok } = require('../../utils/response');
const { badRequest } = require('../../utils/errors');

const router = express.Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  societyId: z.string().uuid().optional(),
});

const refreshSchema = z.object({ refreshToken: z.string().min(20) });

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = loginSchema.parse(req.body);
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    ok(res, await authService.login(body, meta));
  })
);

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    ok(res, await authService.refresh(refreshToken, meta));
  })
);

router.post(
  '/logout',
  authenticate,
  asyncHandler(async (req, res) => {
    const refreshToken = req.body?.refreshToken;
    if (!refreshToken) throw badRequest('refreshToken is required');
    const result = await authService.logout(refreshToken);
    ok(res, result);
  })
);

router.post(
  '/change-password',
  authenticate,
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(8).max(128),
      })
      .parse(req.body);
    ok(
      res,
      await authService.changePassword(req.ctx.userId, body, {
        ip: req.ip,
        societyId: req.ctx.societyId,
      })
    );
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    ok(res, authService.me(req.ctx));
  })
);

module.exports = router;
