/**
 * Dashboard widgets — dependency-free SVG charts and a compact table, plus a
 * mock-data demo dashboard.
 *
 *   import { BarChart, LineChart, PieChart, Table } from "@/components/dashboard";
 *   import { DemoDashboard } from "@/components/dashboard";
 */
export { default as BarChart } from "./Barchart";
export { default as LineChart } from "./LineChart";
export { default as PieChart } from "./PieChart";
export { default as Table } from "./Table";
export { default as DemoDashboard } from "./DemoDashboard";
export * from "./demoData";
