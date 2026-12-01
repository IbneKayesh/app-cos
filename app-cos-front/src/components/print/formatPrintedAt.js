/**
 * Formats the date/time shown on a printed page's bottom bar. Kept out of
 * PrintCard.jsx so that file only exports components (react-refresh rule).
 */
export const formatPrintedAt = (value) => {
  const date = value instanceof Date ? value : value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return String(value ?? "");

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default formatPrintedAt;
