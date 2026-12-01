/**
 * Mock data for the demo dashboard (`DemoDashboard.jsx`).
 *
 * Pure data only — swap these arrays for API rows when wiring a real endpoint;
 * the shapes match the props of the chart/table components.
 */

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

/** Two-series line chart: PO value raised vs received (LKR 000s). */
export const PO_TREND = {
  labels: MONTHS,
  series: [
    { name: "PO value", variant: "primary", values: [420, 510, 480, 620, 590, 710] },
    { name: "Received", variant: "success", values: [380, 470, 460, 540, 560, 650] },
  ],
};

/** Column chart: purchase orders raised per month. */
export const POS_PER_MONTH = [
  { label: "Jan", value: 18 },
  { label: "Feb", value: 24 },
  { label: "Mar", value: 21 },
  { label: "Apr", value: 29 },
  { label: "May", value: 26, variant: "warning" },
  { label: "Jun", value: 33, variant: "success" },
];

/** Donut: spend share by category (%). */
export const SPEND_BY_CATEGORY = [
  { label: "Grocery", value: 42, variant: "primary" },
  { label: "Cooking oil", value: 18, variant: "info" },
  { label: "Beverage", value: 16, variant: "success" },
  { label: "Dairy", value: 14, variant: "warning" },
  { label: "Spice", value: 10, variant: "help" },
];

/** Compact table: top suppliers this quarter. */
export const TOP_SUPPLIERS = [
  { id: "SUP-01", supplier: "Acme Traders", orders: 42, spend: 48200, onTime: 96 },
  { id: "SUP-02", supplier: "Blue Ocean Foods", orders: 31, spend: 36750, onTime: 92 },
  { id: "SUP-04", supplier: "Everest Chemicals", orders: 18, spend: 21400, onTime: 88 },
  { id: "SUP-03", supplier: "Delta Packaging", orders: 12, spend: 9860, onTime: 81 },
];

export const money = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default PO_TREND;
