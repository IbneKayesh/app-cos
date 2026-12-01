'use strict';

const pino = require('pino');
const config = require('./index');

const logger = pino({
  level: process.env.LOG_LEVEL || (config.env === 'production' ? 'info' : 'debug'),
  base: { service: 'app-cos-back', env: config.env },
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', 'password', '*.password', '*.password_hash'],
    censor: '[redacted]',
  },
});

module.exports = logger;
