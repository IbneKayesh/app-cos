import cx from "@/lib/cx";
import PageCard from "@/components/PageCard";
import StatCard from "@/components/StatCard";
import Badge from "@/components/Badge";
import { IconCart, IconCheck, IconCheckCircle, IconWarning } from "@/icons";
import BarChart from "./Barchart";
import LineChart from "./LineChart";
import PieChart from "./PieChart";
import Table from "./Table";
import {
  POS_PER_MONTH,
  PO_TREND,
  SPEND_BY_CATEGORY,
  TOP_SUPPLIERS,
  money,
} from "./demoData";

/** KPI tiles shown across the top of the demo dashboard. */
const KPI_CARDS = [
  {
    id: "approvals",
    label: "Pending approvals",
    value: 12,
    delta: "+3",
    trend: "up",
    hint: "since yesterday",
    variant: "warning",
    icon: <IconCheck />,
  },
  {
    id: "pos",
    label: "Open POs",
    value: 48,
    delta: "+6",
    trend: "up",
    variant: "primary",
    icon: <IconCart />,
  },
  {
    id: "stock",
    label: "Stock alerts",
    value: 7,
    delta: "-2",
    trend: "down",
    hint: "vs last week",
    variant: "danger",
    icon: <IconWarning />,
  },
  {
    id: "ontime",
    label: "On-time delivery",
    value: "94%",
    delta: "+1.2%",
    trend: "up",
    variant: "success",
    icon: <IconCheckCircle />,
  },
];

const SUPPLIER_COLUMNS = [
  { key: "supplier", header: "Supplier" },
  { key: "orders", header: "Orders", align: "right" },
  {
    key: "spend",
    header: "Spend",
    align: "right",
    body: (row) => money(row.spend),
  },
  {
    key: "onTime",
    header: "On time",
    align: "right",
    body: (row) => (
      <Badge
        value={`${row.onTime}%`}
        variant={row.onTime >= 90 ? "success" : row.onTime >= 85 ? "warning" : "danger"}
        size="sm"
      />
    ),
  },
];

const totalSpend = TOP_SUPPLIERS.reduce((sum, row) => sum + row.spend, 0);

/**
 * DemoDashboard — a ready-made operations dashboard built only from the
 * dashboard components and mock data (`demoData.js`). Drop it into a page to
 * see BarChart, LineChart, PieChart and Table working together with KPI tiles.
 *
 * Takes `hidden` like every other component and no data of its own: it is a
 * self-contained showcase (see ExamplePage -> "Dashboard").
 */
const DemoDashboard = ({ hidden = false }) => (
  <div className={cx("stack", hidden && "d-none")}>
    <div className="grid">
      {KPI_CARDS.map((card) => (
        <div key={card.id} className="col-span-3">
          <StatCard
            label={card.label}
            value={card.value}
            delta={card.delta}
            trend={card.trend}
            hint={card.hint}
            variant={card.variant}
            icon={card.icon}
          />
        </div>
      ))}
    </div>

    <div className="grid">
      <div className="col-span-8">
        <PageCard title="PO value vs received" subtitle="Last 6 months (LKR 000s)">
          <LineChart
            labels={PO_TREND.labels}
            series={PO_TREND.series}
            area
            ariaLabel="PO value versus received value"
          />
        </PageCard>
      </div>

      <div className="col-span-4">
        <PageCard title="Spend by category" subtitle="Share of quarterly spend">
          <PieChart
            data={SPEND_BY_CATEGORY}
            centerValue="100%"
            centerLabel="Categories"
            ariaLabel="Spend share by category"
          />
        </PageCard>
      </div>
    </div>

    <div className="grid">
      <div className="col-span-7">
        <PageCard title="Purchase orders per month" subtitle="Raised vs target">
          <BarChart data={POS_PER_MONTH} showValues ariaLabel="Purchase orders per month" />
        </PageCard>
      </div>

      <div className="col-span-5">
        <PageCard title="Top suppliers" subtitle="This quarter">
          <Table
            dense
            striped
            columns={SUPPLIER_COLUMNS}
            rows={TOP_SUPPLIERS}
            footer={(rows) => (
              <span>
                Total spend: {money(rows.reduce((sum, row) => sum + row.spend, 0))} —{" "}
                {rows.length} suppliers
              </span>
            )}
          />
        </PageCard>
      </div>
    </div>

    <p className="text-muted">
      Mock data from <code>components/dashboard/demoData.js</code> — total spend{" "}
      {money(totalSpend)}.
    </p>
  </div>
);

export default DemoDashboard;
