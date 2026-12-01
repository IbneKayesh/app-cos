/**
 * Dashboard demo data — the home page blocks read from here.
 *
 * Swap these arrays for API rows (e.g. `useLocalPO.handleGetPendingPR`) when
 * the endpoints are wired up; the shapes the home page renders are:
 *   approvals -> { id, supplier, requestedBy, amount, status }
 *   stock     -> { id, item, warehouse, onHand, reorderLevel }
 */

/** Documents waiting for this user's approval. */
export const DEMO_PENDING_APPROVALS = [
  {
    id: "PR-1002",
    supplier: "Blue Ocean Foods",
    requestedBy: "R. Sharma",
    amount: 8800.5,
    status: "Pending",
  },
  {
    id: "PO-2201",
    supplier: "Acme Traders",
    requestedBy: "N. Iyer",
    amount: 24000,
    status: "Awaiting",
  },
  {
    id: "PR-1006",
    supplier: "Everest Chemicals",
    requestedBy: "S. Das",
    amount: 15200,
    status: "On hold",
  },
  {
    id: "PO-2204",
    supplier: "Delta Packaging",
    requestedBy: "M. Kayesh",
    amount: 3960,
    status: "Pending",
  },
];

/** Items at or below their reorder level. */
export const DEMO_STOCK_ALERTS = [
  { id: "ITM-003", item: "Sunflower oil 15L", warehouse: "WH-01", onHand: 12, reorderLevel: 40 },
  { id: "ITM-002", item: "Refined sugar 50kg", warehouse: "WH-02", onHand: 64, reorderLevel: 80 },
  { id: "ITM-007", item: "Wheat flour 50kg", warehouse: "WH-01", onHand: 18, reorderLevel: 60 },
  { id: "ITM-009", item: "Tea dust 25kg", warehouse: "WH-03", onHand: 5, reorderLevel: 25 },
];

/** "Critical" when the shelf is nearly empty, otherwise "Low". */
export const stockAlertStatus = (row) =>
  row.onHand <= Math.max(1, row.reorderLevel / 3) ? "Critical" : "Low";

/** "24,000.50" — amount cells. */
export const formatNumber = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default DEMO_PENDING_APPROVALS;
