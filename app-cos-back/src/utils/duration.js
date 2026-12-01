'use strict';

const UNIT_MS = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

/** '15m' -> 900000, '7d' -> 604800000 */
function durationToMs(value) {
  const match = String(value).trim().match(/^(\d+)\s*([smhd])$/i);
  if (!match) throw new Error(`Invalid duration: ${value}`);
  return Number(match[1]) * UNIT_MS[match[2].toLowerCase()];
}

module.exports = { durationToMs };
