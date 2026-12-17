import { ApiError } from './http.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function parseDateOnly(value) {
  if (value === undefined || value === null || value === '') return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(
      Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()),
    );
  }
  const text = String(value).slice(0, 10);
  if (!ISO_DATE.test(text)) return null;
  const date = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== text) return null;
  return date;
}

/** Checks that a value is a real date and returns it as YYYY-MM-DD. */
export function assertValidDate(value, label = 'date') {
  const date = parseDateOnly(value);
  if (!date) throw new ApiError(400, `${label} must be a valid date (YYYY-MM-DD)`);
  return date.toISOString().slice(0, 10);
}

/**
 * Checks that endDate is on or after startDate.
 * Missing dates are skipped unless optional is false.
 */
export function validateDateRange(
  startDate,
  endDate,
  {
    startLabel = 'start_date',
    endLabel = 'end_date',
    optional = true,
  } = {},
) {
  const hasStart =
    startDate !== undefined && startDate !== null && startDate !== '';
  const hasEnd = endDate !== undefined && endDate !== null && endDate !== '';

  if (!hasStart && !hasEnd) {
    if (!optional) throw new ApiError(400, `${startLabel} and ${endLabel} are required`);
    return;
  }
  if (!hasStart || !hasEnd) {
    if (!optional) {
      throw new ApiError(400, `${!hasStart ? startLabel : endLabel} is required`);
    }
    if (hasStart) assertValidDate(startDate, startLabel);
    if (hasEnd) assertValidDate(endDate, endLabel);
    return;
  }

  const start = parseDateOnly(startDate);
  const end = parseDateOnly(endDate);
  if (!start) throw new ApiError(400, `${startLabel} must be a valid date (YYYY-MM-DD)`);
  if (!end) throw new ApiError(400, `${endLabel} must be a valid date (YYYY-MM-DD)`);

  if (end.getTime() < start.getTime()) {
    throw new ApiError(400, `${endLabel} must be on or after ${startLabel}`);
  }
}

/** Checks that a date falls inside a start/end range. */
export function assertDateWithinRange(
  date,
  rangeStart,
  rangeEnd,
  {
    dateLabel = 'date',
    rangeLabel = 'range',
  } = {},
) {
  const day = assertValidDate(date, dateLabel);
  const start = assertValidDate(rangeStart, `${rangeLabel} start_date`);
  const end = assertValidDate(rangeEnd, `${rangeLabel} end_date`);
  if (day < start || day > end) {
    throw new ApiError(
      400,
      `${dateLabel} must be within the ${rangeLabel} (${start} to ${end})`,
    );
  }
}

/** Finds the financial year and accounting period that cover a date. */
export async function findPeriodForDate(client, date, { societyId = null } = {}) {
  const day = assertValidDate(date, 'date');
  const params = [day];
  let societyFilter = '';
  if (societyId) {
    params.push(societyId);
    societyFilter = 'AND society_id = $2';
  }

  const year = await client.query(
    `SELECT id, status FROM b_financial_years
      WHERE $1::date BETWEEN start_date AND end_date ${societyFilter}
      ORDER BY start_date DESC`,
    params,
  );
  const period = await client.query(
    `SELECT id, status FROM b_accounting_periods
      WHERE $1::date BETWEEN start_date AND end_date ${societyFilter}
      ORDER BY start_date DESC`,
    params,
  );

  if (!year.rows[0] || !period.rows[0]) {
    throw new ApiError(
      400,
      `No financial year and accounting period cover ${day}. Create them first.`,
    );
  }
  if (year.rows[0].status !== 'Active') {
    throw new ApiError(400, `Financial year for ${day} is closed`);
  }
  if (period.rows[0].status !== 'Active') {
    throw new ApiError(400, `Accounting period for ${day} is closed`);
  }
  return { financialYearId: year.rows[0].id, periodId: period.rows[0].id };
}

/** Validates start_date and maturity_date pairs on a request body. */
export function validateExtra(body = {}) {
  validateDateRange(body.start_date, body.maturity_date, {
    endLabel: "maturity_date",
  });
}
