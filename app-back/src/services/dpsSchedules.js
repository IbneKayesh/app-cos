function parseDate(value) {
  const text = String(value || '').slice(0, 10);
  const date = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid date: ${value}`);
  return date;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function addMonthsSafe(date, months) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const lastDay = new Date(Date.UTC(year, month + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month + months, Math.min(day, lastDay)));
}

function frequencyStep(frequency) {
  const text = String(frequency || '').trim().toLowerCase();
  if (text.includes('daily')) return { days: 1 };
  if (text.includes('weekly')) return { days: 7 };
  if (text.includes('half') && text.includes('month')) return { days: 15 };
  if (text.includes('half') && text.includes('year')) return { months: 6 };
  if (text.includes('quarter')) return { months: 3 };
  if (text.includes('year')) return { months: 12 };
  return { months: 1 };
}

function dueDate(startDate, step, index) {
  const base = parseDate(startDate);
  if (step.days) {
    const date = new Date(base.getTime());
    date.setUTCDate(date.getUTCDate() + step.days * index);
    return formatDate(date);
  }
  return formatDate(addMonthsSafe(base, step.months * index));
}

/** Generates all DPS installments for an account when none exist yet. */
export async function ensureDpsSchedules(client, dpsAccount, userId = null) {
  const existing = await client.query(
    `SELECT id FROM e_dps_schedules WHERE dps_account_id = $1 LIMIT 1`,
    [dpsAccount.id],
  );
  if (existing.rows[0]) return;

  const total = Number(dpsAccount.total_installments);
  if (!Number.isInteger(total) || total < 1) return;
  const step = frequencyStep(dpsAccount.frequency);
  for (let i = 1; i <= total; i += 1) {
    await client.query(
      `INSERT INTO e_dps_schedules
         (society_id, branch_id, dps_account_id, installment_no, due_date,
          due_amount, paid_amount, paid_date, status, created_by, updated_by)
       VALUES ($1,$2,$3,$4,$5,$6,0,NULL,'Pending',$7,$7)`,
      [
        dpsAccount.society_id,
        dpsAccount.branch_id,
        dpsAccount.id,
        i,
        dueDate(dpsAccount.start_date, step, i - 1),
        dpsAccount.installment_amount,
        userId,
      ],
    );
  }
}
