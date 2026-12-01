'use strict';

const { forbidden } = require('../utils/errors');

/**
 * requirePermission('loans:approve')
 * Any of the listed keys grants access; all listed keys are required only when
 * wrapped several times.
 */
function requirePermission(...permissionKeys) {
  return function permissionGuard(req, res, next) {
    const granted = req.ctx?.permissions;
    if (!granted) return next(forbidden());

    const allowed = permissionKeys.some((key) => granted.has(key));
    if (!allowed) {
      return next(forbidden(`Missing permission: ${permissionKeys.join(' or ')}`));
    }
    return next();
  };
}

module.exports = { requirePermission };
