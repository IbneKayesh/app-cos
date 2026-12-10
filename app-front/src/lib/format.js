export function formatDate(value) {
  if (!value) return '—';
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return text;
  return date.toISOString().slice(0, 10);
}

export function formatMoney(value) {
  if (value === null || value === undefined || value === '') return '—';
  const number = Number(value);
  if (Number.isNaN(number)) return String(value);
  return number.toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCell(value, type) {
  if (type === 'date') return formatDate(value);
  if (type === 'money') return formatMoney(value);
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

export function statusClass(status) {
  const value = String(status || '').toLowerCase();
  if (['active', 'paid', 'approved', 'completed'].includes(value)) return 'badge badge-success';
  if (['pending', 'partial', 'draft'].includes(value)) return 'badge badge-warning';
  if (['overdue', 'defaulted', 'blocked', 'stopped', 'inactive'].includes(value)) {
    return 'badge badge-danger';
  }
  if (['closed', 'matured'].includes(value)) return 'badge badge-neutral';
  return 'badge';
}
