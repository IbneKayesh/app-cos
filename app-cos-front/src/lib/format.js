/** Display helpers shared by the COS pages. */

export const formatMoney = (value, { currency = "BDT" } = {}) => {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return "—";
  return `${currency} ${amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatNumber = (value) => {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount.toLocaleString("en-BD") : "—";
};

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const titleCase = (value) =>
  String(value ?? "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());

export const toOptions = (rows = [], labelKey = "name_en", valueKey = "id") =>
  (rows || []).map((row) => ({
    label: row?.[labelKey] ?? row?.[valueKey] ?? "",
    value: row?.[valueKey] ?? "",
  }));

export const downloadCsv = (fileName, columns, rows) => {
  const cell = (value) => {
    const text = value === null || value === undefined ? "" : String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines = [
    columns.map((column) => cell(column.header)).join(","),
    ...rows.map((row) =>
      columns
        .map((column) =>
          cell(typeof column.value === "function" ? column.value(row) : row?.[column.key]),
        )
        .join(","),
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const statusVariant = (status) => {
  const value = String(status || "").toLowerCase();
  if (["active", "posted", "paid", "approved", "closed", "settled"].includes(value)) {
    return "success";
  }
  if (["pending", "partial", "draft", "calculated", "open"].includes(value)) {
    return "warning";
  }
  if (["rejected", "suspended", "reversed", "blocked", "deceased", "overdue"].includes(value)) {
    return "danger";
  }
  return "neutral";
};
