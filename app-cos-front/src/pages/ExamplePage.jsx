import { useEffect, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Chip from "@/components/Chip";
import InputLabel from "@/components/InputLabel";
import InputText from "@/components/InputText";
import InputTextArea from "@/components/InputTextArea";
import InputNumber from "@/components/InputNumber";
import InputSwitch from "@/components/InputSwitch";
import InputSlider from "@/components/InputSlider";
import InputRating from "@/components/InputRating";
import InputColor from "@/components/InputColor";
import InputCalendar from "@/components/InputCalendar";
import InputTime from "@/components/InputTime";
import DateTime from "@/components/DateTime";
import Checkbox from "@/components/Checkbox";
import Dropdown from "@/components/Dropdown";
import MultiSelect from "@/components/MultiSelect";
import FileUpload from "@/components/FileUpload";
import DataTable, { Row } from "@/components/DataTable";
import TreeDataTable from "@/components/TreeDataTable";
import TreeView from "@/components/TreeView";
import KanbanBoard from "@/components/KanbanBoard";
import AccordionCard from "@/components/AccordionCard";
import { PageSection } from "@/components/PageCard";
import Carousel from "@/components/Carousel";
import TabPage from "@/components/TabPage";
import StepPage from "@/components/StepPage";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import BusyOverlay from "@/components/BusyOverlay";
import Flyout from "@/components/Flyout";
import EmptyState from "@/components/EmptyState";
import Skeleton from "@/components/Skeleton";
import RadioGroup from "@/components/RadioGroup";
import Alert from "@/components/Alert";
import CurrencyInput from "@/components/CurrencyInput";
import DateRangePicker from "@/components/DateRangePicker";
import FormActions from "@/components/FormActions";
import ProgressBar from "@/components/ProgressBar";
import Tooltip from "@/components/Tooltip";
import PageToolbar from "@/components/PageToolbar";
import SearchInput from "@/components/SearchInput";
import StatusDot from "@/components/StatusDot";
import Timeline from "@/components/Timeline";
import DescriptionList from "@/components/DescriptionList";
import StatCard from "@/components/StatCard";
import SegmentedControl from "@/components/SegmentedControl";
import Avatar from "@/components/Avatar";
import Clock from "@/components/Clock";
import Field from "@/components/Field";
import ErrorBoundary from "@/components/ErrorBoundary";
import IdleWarning from "@/components/IdleWarning";
import IdleGlass from "@/components/IdleGlass";
import {
  CenterBlock,
  LeftBlock,
  PrintBottomBar,
  PrintCard,
  PrintHeader,
  PrintKeyValue,
  PrintModal,
  PrintNote,
  PrintSignature,
  PrintSummary,
  PrintTable,
  PrintTopbar,
  RightBlock,
  Signature,
  SummaryRow,
} from "@/components/print";
import { DemoDashboard, PieChart, SPEND_BY_CATEGORY } from "@/components/dashboard";
import { useUI } from "@/context/AppUIContext";
import { useApp } from "@/context/AppContext";
import useExample from "@/hooks/useExample";
import {
  IconPlus,
  IconSave,
  IconRefresh,
  IconTrash,
  IconCheck,
  IconEdit,
  IconEye,
  IconSearch,
  IconInfo,
  IconCart,
  IconWarning,
  IconMenu,
} from "@/icons";

/* ------------------------------------------------------------ data ------ */

const VARIANT_LIST = [
  "primary",
  "danger",
  "warning",
  "success",
  "info",
  "help",
  "neutral",
  "ghost",
];

const warehouses = [
  { label: "Central warehouse", value: "WH-01" },
  { label: "North depot", value: "WH-02" },
  { label: "Cold store", value: "WH-03" },
];

const SUPPLIERS = [
  { label: "Acme Traders", value: "SUP-01" },
  { label: "Blue Ocean Foods", value: "SUP-02" },
  { label: "Delta Packaging", value: "SUP-03", disabled: true },
  { label: "Everest Chemicals", value: "SUP-04" },
];

/**
 * Demo price list for the Dropdown grid: 12 columns x 24 rows, so the expanded
 * menu shows both scrollbars inside the dropdown's width.
 */
const ITEM_PRICE_LIST = [
  { value: "ITM-001", code: "ITM-001", name: "Basmati rice 25kg", category: "Grocery", uom: "BAG", rate: 2450, mrp: 2790, stock: 180, reorder: 60, warehouse: "Central", supplier: "Acme Traders", discount: 0, status: "Active" },
  { value: "ITM-002", code: "ITM-002", name: "Refined sugar 50kg", category: "Grocery", uom: "BAG", rate: 4120, mrp: 4650, stock: 64, reorder: 40, warehouse: "Central", supplier: "Blue Ocean Foods", discount: 2.5, status: "Active" },
  { value: "ITM-003", code: "ITM-003", name: "Sunflower oil 15L", category: "Cooking Oil", uom: "TIN", rate: 1875.5, mrp: 2190, stock: 12, reorder: 30, warehouse: "Central", supplier: "Acme Traders", discount: 0, status: "Low" },
  { value: "ITM-004", code: "ITM-004", name: "Iodised salt 1kg", category: "Grocery", uom: "PKT", rate: 42.75, mrp: 55, stock: 940, reorder: 200, warehouse: "North", supplier: "Delta Packaging", discount: 0, status: "Active" },
  { value: "ITM-005", code: "ITM-005", name: "Wheat flour 50kg", category: "Baking", uom: "BAG", rate: 6350, mrp: 7180, stock: 220, reorder: 80, warehouse: "Central", supplier: "Blue Ocean Foods", discount: 1.5, status: "Active" },
  { value: "ITM-006", code: "ITM-006", name: "Red lentils 25kg", category: "Grocery", uom: "BAG", rate: 3980, mrp: 4490, stock: 310, reorder: 100, warehouse: "North", supplier: "Acme Traders", discount: 0, status: "Active" },
  { value: "ITM-007", code: "ITM-007", name: "Tea leaves 10kg", category: "Beverage", uom: "BAG", rate: 12750, mrp: 14200, stock: 48, reorder: 50, warehouse: "Central", supplier: "Everest Chemicals", discount: 3, status: "Watch" },
  { value: "ITM-008", code: "ITM-008", name: "Instant coffee 1kg", category: "Beverage", uom: "JAR", rate: 5240, mrp: 5890, stock: 96, reorder: 60, warehouse: "Central", supplier: "Blue Ocean Foods", discount: 0, status: "Active" },
  { value: "ITM-009", code: "ITM-009", name: "Powdered milk 2.5kg", category: "Dairy", uom: "PKT", rate: 6890, mrp: 7650, stock: 140, reorder: 70, warehouse: "Cold", supplier: "Acme Traders", discount: 2, status: "Active" },
  { value: "ITM-010", code: "ITM-010", name: "Coconut oil 20L", category: "Cooking Oil", uom: "TIN", rate: 9840, mrp: 10900, stock: 36, reorder: 25, warehouse: "Cold", supplier: "Delta Packaging", discount: 0, status: "Low" },
  { value: "ITM-011", code: "ITM-011", name: "Vinegar 5L", category: "Condiment", uom: "BTL", rate: 1120, mrp: 1350, stock: 275, reorder: 90, warehouse: "Central", supplier: "Everest Chemicals", discount: 0, status: "Active" },
  { value: "ITM-012", code: "ITM-012", name: "Soy sauce 1L", category: "Condiment", uom: "BTL", rate: 890.25, mrp: 1080, stock: 410, reorder: 120, warehouse: "Central", supplier: "Blue Ocean Foods", discount: 1, status: "Active" },
  { value: "ITM-013", code: "ITM-013", name: "Corn flour 25kg", category: "Baking", uom: "BAG", rate: 4210, mrp: 4820, stock: 88, reorder: 60, warehouse: "North", supplier: "Acme Traders", discount: 0, status: "Active" },
  { value: "ITM-014", code: "ITM-014", name: "Baking powder 1kg", category: "Baking", uom: "PKT", rate: 675, mrp: 820, stock: 520, reorder: 150, warehouse: "North", supplier: "Delta Packaging", discount: 0, status: "Active" },
  { value: "ITM-015", code: "ITM-015", name: "Cocoa powder 5kg", category: "Baking", uom: "BAG", rate: 8940, mrp: 9850, stock: 54, reorder: 40, warehouse: "Central", supplier: "Everest Chemicals", discount: 2.5, status: "Active" },
  { value: "ITM-016", code: "ITM-016", name: "Gelatine 1kg", category: "Baking", uom: "PKT", rate: 3180, mrp: 3690, stock: 130, reorder: 50, warehouse: "North", supplier: "Acme Traders", discount: 0, status: "Active" },
  { value: "ITM-017", code: "ITM-017", name: "Honey 5kg", category: "Grocery", uom: "JAR", rate: 7620, mrp: 8450, stock: 72, reorder: 45, warehouse: "Cold", supplier: "Blue Ocean Foods", discount: 0, status: "Active" },
  { value: "ITM-018", code: "ITM-018", name: "Peanut butter 5kg", category: "Grocery", uom: "JAR", rate: 5410, mrp: 6120, stock: 118, reorder: 60, warehouse: "Central", supplier: "Delta Packaging", discount: 1.5, status: "Active" },
  { value: "ITM-019", code: "ITM-019", name: "Tomato paste 4kg", category: "Condiment", uom: "TIN", rate: 2280, mrp: 2690, stock: 340, reorder: 110, warehouse: "Central", supplier: "Acme Traders", discount: 0, status: "Active" },
  { value: "ITM-020", code: "ITM-020", name: "Mayonnaise 5L", category: "Condiment", uom: "TIN", rate: 3980, mrp: 4520, stock: 165, reorder: 70, warehouse: "Cold", supplier: "Blue Ocean Foods", discount: 2, status: "Active" },
  { value: "ITM-021", code: "ITM-021", name: "Black pepper 1kg", category: "Spice", uom: "PKT", rate: 6450, mrp: 7290, stock: 96, reorder: 40, warehouse: "Central", supplier: "Everest Chemicals", discount: 0, status: "Active" },
  { value: "ITM-022", code: "ITM-022", name: "Chilli powder 5kg", category: "Spice", uom: "BAG", rate: 7890, mrp: 8650, stock: 62, reorder: 35, warehouse: "Central", supplier: "Acme Traders", discount: 3, status: "Watch" },
  { value: "ITM-023", code: "ITM-023", name: "Turmeric 5kg", category: "Spice", uom: "BAG", rate: 5120, mrp: 5890, stock: 84, reorder: 40, warehouse: "North", supplier: "Delta Packaging", discount: 0, status: "Active" },
  { value: "ITM-024", code: "ITM-024", name: "Cardamom 1kg", category: "Spice", uom: "PKT", rate: 18400, mrp: 19900, stock: 22, reorder: 20, warehouse: "Central", supplier: "Everest Chemicals", discount: 0, status: "Low" },
];

const PR_ROWS = [
  {
    id: "PR-1001",
    supplier: "Acme Traders",
    qty: 120,
    amount: 24000,
    status: "Approved",
  },
  {
    id: "PR-1002",
    supplier: "Blue Ocean Foods",
    qty: 40,
    amount: 8800,
    status: "Pending",
  },
  {
    id: "PR-1003",
    supplier: "Everest Chemicals",
    qty: 15,
    amount: 15200,
    status: "Draft",
  },
  {
    id: "PR-1004",
    supplier: "Acme Traders",
    qty: 300,
    amount: 61000,
    status: "Approved",
  },
  {
    id: "PR-1005",
    supplier: "Blue Ocean Foods",
    qty: 75,
    amount: 9900,
    status: "Rejected",
  },
];

const STATUS_VARIANT = {
  Approved: "success",
  Pending: "warning",
  Draft: "neutral",
  Rejected: "danger",
};

const ACCOUNT_TREE_ROWS = [
  {
    id: "1000",
    label: "Assets",
    balance: 482000,
    children: [
      {
        id: "1100",
        label: "Current assets",
        balance: 312000,
        children: [
          { id: "1110", label: "Cash", balance: 12000 },
          { id: "1120", label: "Bank", balance: 300000 },
        ],
      },
      { id: "1200", label: "Fixed assets", balance: 170000 },
    ],
  },
  {
    id: "2000",
    label: "Liabilities",
    balance: 96000,
    children: [{ id: "2100", label: "Payables", balance: 96000 }],
  },
];

const MENU_TREE = [
  {
    id: "scm",
    label: "SCM",
    children: [
      { id: "scm-pr", label: "Purchase requests", badge: 4 },
      {
        id: "scm-po",
        label: "Purchase orders",
        children: [
          { id: "scm-po-local", label: "Local" },
          { id: "scm-po-import", label: "Import" },
        ],
      },
    ],
  },
  { id: "hr", label: "HR", children: [{ id: "hr-staff", label: "Staff" }] },
  { id: "locked", label: "Locked module", disabled: true },
];

const KANBAN_COLUMNS = [
  { id: "todo", title: "To do", color: "warning" },
  { id: "doing", title: "In progress", color: "info", limit: 3 },
  { id: "done", title: "Done", color: "success" },
];

const KANBAN_CARDS = [
  {
    id: "c1",
    columnId: "todo",
    title: "Create GRN for PO-2201",
    tag: "Receiving",
  },
  { id: "c2", columnId: "todo", title: "Update supplier bank details" },
  { id: "c3", columnId: "doing", title: "Approve PR-1002", tag: "Approval" },
  { id: "c4", columnId: "done", title: "Close batch record B-88" },
];

const accNo = (value) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 2 });

/* ------------------------------------------------------------ sections -- */

const ButtonSection = () => {
  const { showToast } = useUI();
  const [saving, setSaving] = useState(false);

  const fakeSave = () => {
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      showToast("Purchase request saved", {
        type: "success",
        detail: "PR-1006 draft created",
      });
    }, 900);
  };

  return (
    <PageCard title="Button, Badge, Chip" subtitle="Variants, sizes and states">
      <div className="stack">
        <p className="section-label">Variants</p>
        <Row>
          {VARIANT_LIST.map((variant) => (
            <Button
              key={variant}
              label={variant}
              variant={variant}
              onClick={() => showToast(`${variant} clicked`)}
            />
          ))}
        </Row>

        <p className="section-label">Outlined / text / icons</p>
        <Row>
          {VARIANT_LIST.slice(0, 5).map((variant) => (
            <Button key={variant} label={variant} variant={variant} outlined />
          ))}
          <Button label="Text button" variant="primary" text />
          <Button label="New PR" icon={<IconPlus />} onClick={fakeSave} />
          <Button
            label="Save"
            icon={<IconSave />}
            variant="success"
            loading={saving}
            onClick={fakeSave}
          />
          <Button
            label="Cancel"
            icon={<IconTrash />}
            variant="danger"
            outlined
          />
          <Button
            label="Refresh"
            icon={<IconRefresh />}
            iconPos="right"
            variant="neutral"
          />
          <Button label="Search" icon={<IconSearch />} variant="help" rounded />
          <Button icon={<IconCheck />} aria-label="Confirm" variant="success" />
          <Button label="Disabled" disabled />
          <Button label="Block" fullWidth variant="primary" />
        </Row>

        <p className="section-label">Sizes</p>
        <Row>
          <Button label="Small" size="sm" />
          <Button label="Medium" />
          <Button label="Large" size="lg" />
          <Button label="With badge" badge={4} variant="primary" />
        </Row>

        <p className="section-label">Badges & chips</p>
        <Row>
          {VARIANT_LIST.map((variant) => (
            <Badge
              key={variant}
              value={variant[0].toUpperCase()}
              variant={variant}
            />
          ))}
          <Badge value={12} variant="danger" />
          <Badge variant="success" />
          <Badge value={9} variant="warning" size="lg" />
          <Badge value={1} variant="info" size="sm" />
        </Row>
        <Row>
          <Chip label="Approved" variant="success" />
          <Chip
            label="Pending"
            variant="warning"
            icon={<IconCheck size={12} />}
          />
          <Chip label="Sea freight" variant="info" outlined />
          <Chip
            label="Remove me"
            variant="danger"
            onRemove={() => showToast("Chip removed", { type: "info" })}
          />
        </Row>
      </div>
    </PageCard>
  );
};

const FoundationsSection = () => (
  <PageCard
    title="Foundations"
    subtitle="Avatar — picture, initials then icon fallback · Clock — live, ticking every second"
  >
    <div className="stack">
      <p className="section-label">Avatar</p>
      <Row>
        <Avatar name="Kasun Perera" size="sm" />
        <Avatar name="Amara De Silva" />
        <Avatar name="Nimal Silva" size="lg" />
        <Avatar src={`${import.meta.env.BASE_URL}favicon.png`} size="lg" />
        <Avatar size="lg" />
        <span className="text-muted">
          sm / md / lg — a name derives initials, no name falls back to the user
          icon, and <strong>src</strong> shows a picture.
        </span>
      </Row>

      <p className="section-label">Clock</p>
      <Row>
        <Clock />
        <Clock showSeconds={false} />
        <Clock showDate={false} />
      </Row>
    </div>
  </PageCard>
);

const InputSection = () => {
  const [name, setName] = useState("Purchase request");
  const [qty, setQty] = useState(24);
  const [notes, setNotes] = useState("Deliver to bay 3 before noon.");
  const [warehouse, setWarehouse] = useState("");
  const [item, setItem] = useState("ITM-002");
  const [suppliers, setSuppliers] = useState(["SUP-01"]);
  const [active, setActive] = useState(true);
  const [posted, setPosted] = useState(false);
  const [level, setLevel] = useState(60);
  const [rating, setRating] = useState(4);
  const [color, setColor] = useState("#2563eb");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:30");
  const [dateTime, setDateTime] = useState("2026-09-26 14:30");
  const [files, setFiles] = useState([]);

  return (
    <PageCard
      title="Inputs & fields"
      subtitle="Every control shares the .input base style and renders its own label + error"
      actions={
        <Button
          label="Reset"
          variant="neutral"
          outlined
          icon={<IconRefresh />}
        />
      }
    >
      <div className="stack">
        {/* Array title -> "General › Data Entry" */}
        <PageSection title={["General", "Data Entry"]}>
          <div className="grid">
            <div className="col-span-6">
              <InputText
                id="ex-name"
                label="Description"
                required
                hint="Shown on the PO"
                clearable
                value={name}
                onChange={(value) => setName(value)}
              />
            </div>

            <div className="col-span-6">
              <InputNumber
                id="ex-qty"
                label="Quantity"
                required
                value={qty}
                min={0}
                step={1}
                onChange={(value) => setQty(value)}
              />
            </div>

            <div className="col-span-6">
              <Dropdown
                label="Warehouse"
                required
                clearable
                options={warehouses}
                value={warehouse}
                placeholder="Select warehouse"
                error={warehouse ? null : "Warehouse is required"}
                onChange={setWarehouse}
              />
            </div>

            <div className="col-span-6">
              <Dropdown
                label="Item (searchable grid)"
                hint="Fits the dropdown width — the grid scrolls both ways"
                required
                searchable
                clearable
                options={ITEM_PRICE_LIST}
                optionGrid="code:Code, name:Item, category:Category, uom:UOM, rate:Last rate, mrp:MRP, stock:On hand, reorder:Reorder, warehouse:Warehouse, supplier:Supplier, discount:Disc %, status:Status"
                gridMinWidth={960}
                gridMaxHeight={220}
                value={item}
                onChange={setItem}
                placeholder="Search by code, item or stock..."
                emptyMessage="No matching items"
              />
            </div>

            <div className="col-span-6">
              <MultiSelect
                id="ex-sup"
                label="Suppliers"
                hint="Chips are removable"
                options={SUPPLIERS}
                value={suppliers}
                onChange={setSuppliers}
                placeholder="Choose suppliers"
              />
            </div>

            <div className="col-span-6">
              <InputCalendar
                id="ex-date"
                label="Delivery date"
                value={date}
                onChange={setDate}
                min="2020-01-01"
              />
            </div>

            <div className="col-span-6">
              <InputTime
                id="ex-time"
                label="Delivery time"
                value={time}
                onChange={setTime}
                step={30}
              />
            </div>

            <div className="col-span-6">
              <DateTime
                id="ex-datetime"
                label="Delivery date & time"
                hint="One field like datetime-local — switch 12h / 24h in the panel"
                value={dateTime}
                onChange={setDateTime}
                min="2020-01-01"
                step={30}
              />
            </div>

            <div className="col-span-6">
              <InputColor
                id="ex-color"
                label="Accent colour"
                value={color}
                onChange={setColor}
                presets={[
                  "#2563eb",
                  "#16a34a",
                  "#d97706",
                  "#dc2626",
                  "#9333ea",
                ]}
              />
            </div>

            <div className="col-span-6">
              <InputRating
                label="Inspection score"
                hint="Click a star to rate"
                value={rating}
                onChange={setRating}
                showValue
                max={5}
              />
            </div>

            <div className="col-span-6">
              <InputSlider
                label="Tolerance (%)"
                hint={`Value: ${level}`}
                value={level}
                onChange={setLevel}
                min={0}
                max={100}
                step={5}
                marks={[0, 25, { value: 50, label: "Half" }, 75, 100]}
              />
            </div>

            <div className="col-span-12">
              <InputTextArea
                id="ex-notes"
                label="Notes"
                rows={3}
                value={notes}
                onChange={(value) => setNotes(value)}
              />
            </div>

            {/* Read-only, look of a disabled textbox. */}
            <div className="col-span-6">
              <InputLabel
                id="ex-readonly"
                label="MRQ ID (read only)"
                value="MRQ-2026-000184"
                hint="Not editable"
              />
            </div>
          </div>
        </PageSection>

        <PageSection title="Flags & attachments">
          <p className="section-label">Toggles & checkboxes</p>
          <Row>
            <InputSwitch
              checked={active}
              onChange={setActive}
              label="Active"
              onLabel="on"
              offLabel="off"
            />
            <InputSwitch
              checked={!active}
              onChange={(value) => setActive(!value)}
              label="Small switch"
              size="sm"
            />
            <InputSwitch checked={active} disabled label="Disabled" />
            <Checkbox
              checked={posted}
              onChange={(checked) => setPosted(checked)}
              label="Posted"
            />
            <Checkbox checked={false} readOnly label="Read only" />
            <Checkbox checked={false} invalid label="Invalid" />
            <Checkbox checked indeterminate={false} label="Indeterminate" />
          </Row>

          <p className="section-label">File upload</p>
          <FileUpload
            multiple
            accept=".pdf,.csv,.xlsx,image/*"
            maxSize={2 * 1024 * 1024}
            maxFiles={4}
            value={files}
            onChange={setFiles}
            hint="Attach the supplier quote and the signed PO."
          />
        </PageSection>

        <PageSection title="Field (raw wrapper)">
          <p className="text-muted">
            Every control above renders inside <strong>Field</strong>; use it
            directly to wrap a plain control with the same label, required mark,
            hint and error chrome.
          </p>
          <div className="grid">
            <div className="col-span-6">
              <Field label="Warehouse code" required hint="Shared label + hint chrome">
                <input className="input" placeholder="WH-01" />
              </Field>
            </div>
            <div className="col-span-6">
              <Field label="Quantity" error="Quantity must be greater than zero">
                <input className="input is-invalid" defaultValue="0" />
              </Field>
            </div>
          </div>
        </PageSection>
      </div>
    </PageCard>
  );
};

const DataSection = () => {
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);

  const columns = [
    { key: "id", header: "PR No", sortable: true, width: "7rem" },
    { key: "supplier", header: "Supplier", sortable: true, wrap: "clamp" },
    { key: "qty", header: "Qty", align: "right", sortable: true },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      sortable: true,
      sortValue: (row) => row.amount,
      body: (row) => accNo(row.amount),
    },
    {
      key: "status",
      header: "Status",
      body: (row) => (
        <Badge value={row.status} variant={STATUS_VARIANT[row.status]} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      body: (row) => (
        <Row className="no-wrap">
          <Button
            icon={<IconEye />}
            size="sm"
            variant="info"
            outlined
            aria-label={`View ${row.id}`}
          />
          <Button
            icon={<IconEdit />}
            size="sm"
            variant="neutral"
            outlined
            aria-label={`Edit ${row.id}`}
          />
        </Row>
      ),
    },
  ];

  const treeColumns = [
    { key: "label", header: "Account" },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      body: (row) => accNo(row.balance),
    },
  ];

  const [cards, setCards] = useState(KANBAN_CARDS);
  const { showToast } = useUI();

  return (
    <PageCard title="Data display" subtitle="Tables, trees and boards">
      <div className="stack">
        <p className="section-label">
          DataTable — sorting, selection, paging, search & CSV export (
          {selected.length} selected)
        </p>
        <DataTable
          columns={columns}
          rows={PR_ROWS}
          selectable
          striped
          searchable
          exportable
          exportFileName="purchase-requests.csv"
          selectedKeys={selected}
          onSelectionChange={setSelected}
          pageSize={3}
          onPageChange={setPage}
          footer={(rows) => (
            <span>
              Total amount: {accNo(rows.reduce((sum, row) => sum + row.amount, 0))} —{" "}
              {rows.length} rows
            </span>
          )}
          onRowClick={(row) =>
            showToast(`${row.id} selected`, { type: "info" })
          }
        />
        <p className="text-muted">
          Page {page} — sortable headers, a sticky first column, checkbox
          selection, search + CSV export, a footer summary row and an empty
          state when the rows run out.
        </p>

        <p className="section-label">TreeDataTable — expandable hierarchy</p>
        <TreeDataTable
          columns={treeColumns}
          rows={ACCOUNT_TREE_ROWS}
          defaultExpandedKeys={["1000"]}
        />

        <div className="grid">
          <div className="col-span-6 stack-sm">
            <p className="section-label">TreeView</p>
            <TreeView
              nodes={MENU_TREE}
              rowKey="id"
              searchable
              defaultExpandedKeys={["scm"]}
              defaultSelectedId="scm-pr"
            />
          </div>

          <div className="col-span-6 stack-sm">
            <p className="section-label">EmptyState & Skeleton</p>
            <EmptyState
              icon={<IconSearch size={20} />}
              title="No purchase requests"
              description="Create a request to start the approval flow."
              size="sm"
              action={<Button label="New PR" icon={<IconPlus />} size="sm" />}
            />
            <Skeleton variant="text" count={3} />
            <Row>
              <Skeleton variant="circle" width={34} height={34} />
              <Skeleton variant="rect" width={140} height={34} />
            </Row>
          </div>
        </div>

        <p className="section-label">
          KanbanBoard — drag a card between columns
        </p>
        <KanbanBoard
          columns={KANBAN_COLUMNS}
          cards={cards}
          onMove={(cardId, columnId, index, board) => {
            setCards(board.cards);
            showToast(`${cardId} moved to ${columnId} at ${index}`, {
              type: "success",
            });
          }}
        />
      </div>
    </PageCard>
  );
};

/** Throws on demand so ErrorBoundary can be demonstrated. */
const CrashDemo = ({ crash }) => {
  if (crash) throw new Error("Demo: this panel failed to render.");
  return (
    <Alert variant="success" title="Panel is healthy">
      Trigger the error above to make this subtree throw; ErrorBoundary swaps it
      for a reset card.
    </Alert>
  );
};

const FeedbackSection = () => {
  const { showToast, confirmBox, alertBox, isBusy, setIsBusy } = useUI();
  const [modalOpen, setModalOpen] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [lastConfirm, setLastConfirm] = useState(null);
  const [crash, setCrash] = useState(false);
  const [boundaryKey, setBoundaryKey] = useState(0);
  const [idleOpen, setIdleOpen] = useState(false);
  const [idleLeft, setIdleLeft] = useState(60);
  const [glassOpen, setGlassOpen] = useState(false);

  // Demo countdown for IdleWarning — ticks down, then "signs out". The tick
  // (and the sign-out it triggers) runs in the interval callback, never
  // synchronously in the effect body.
  useEffect(() => {
    if (!idleOpen) return undefined;
    const deadline = Date.now() + 60_000;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setIdleLeft(remaining);
      if (remaining === 0) {
        window.clearInterval(id);
        setIdleOpen(false);
        showToast("Signed out (demo)", { type: "info" });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [idleOpen, showToast]);

  const demoAction = useExample({
    name: "purchase request PR-1002",
    successMessage: "Purchase request posted",
    request: () =>
      new Promise((resolve) =>
        window.setTimeout(
          () =>
            resolve({
              SUCCESS: true,
              MESSAGE: "PR-1002 posted to the approval queue.",
            }),
          700,
        ),
      ),
  });

  return (
    <PageCard
      id="states"
      title="Feedback & overlays"
      subtitle="Toast, confirm, alert, modal, busy"
    >
      <div className="stack">
        <p className="section-label">Toasts — top center, 5s, dismissible</p>
        <Row>
          <Button
            label="Success"
            variant="success"
            onClick={() => showToast("Saved successfully", { type: "success" })}
          />
          <Button
            label="Error"
            variant="danger"
            onClick={() =>
              showToast("Posting failed", {
                type: "error",
                detail: "Insufficient stock in WH-01",
              })
            }
          />
          <Button
            label="Warning"
            variant="warning"
            onClick={() => showToast("Stock is low", { type: "warning" })}
          />
          <Button
            label="Info"
            variant="info"
            onClick={() => showToast("3 records exported", { type: "info" })}
          />
          <Button
            label="Help"
            variant="help"
            outlined
            onClick={() =>
              showToast("Need a hand?", {
                type: "help",
                detail: "Call extension 4021",
              })
            }
          />
        </Row>

        <p className="section-label">
          Confirm / alert dialogs — both return promises
        </p>
        <Row>
          <Button
            label="Ask to delete"
            variant="danger"
            outlined
            onClick={async () => {
              const ok = await confirmBox({
                title: "Delete PR-1003?",
                message: "This draft and its 4 line items will be removed.",
                confirmText: "Delete",
                cancelText: "Keep",
                variant: "danger",
              });
              setLastConfirm(ok);
              showToast(ok ? "Draft deleted" : "Delete cancelled", {
                type: ok ? "success" : "info",
              });
            }}
          />
          <Button
            label="Show alert"
            variant="info"
            outlined
            onClick={() =>
              alertBox({
                title: "Batch closed",
                message: "The batch record was locked and cannot be edited.",
                variant: "info",
                confirmText: "Got it",
              })
            }
          />
          {lastConfirm !== null && (
            <Chip
              label={`Last confirm: ${String(lastConfirm)}`}
              variant={lastConfirm ? "success" : "neutral"}
              outlined
            />
          )}
        </Row>

        <p className="section-label">
          Busy overlay + full action flow (useExample hook)
        </p>
        <Row>
          <Button
            label="Run confirm → API → toast"
            variant="primary"
            onClick={() => demoAction.run({ variant: "warning" })}
          />
          <Button
            label="Busy overlay"
            variant="neutral"
            outlined
            onClick={() => setIsBusy(!isBusy)}
          />
          <Button
            label="Busy overlay (2s, custom text)"
            variant="neutral"
            outlined
            onClick={() => {
              setBlocking(true);
              window.setTimeout(() => setBlocking(false), 2000);
            }}
          />
          <Button
            label="Add item (no confirm)"
            variant="success"
            outlined
            onClick={() => demoAction.run({ confirm: false })}
          />
        </Row>

        <p className="section-label">Modal — sizes, variants, autoclose</p>
        <Row>
          <Button label="Open modal" onClick={() => setModalOpen(true)} />
        </Row>

        {/* Standalone use of the same veil (no context needed). */}
        <BusyOverlay
          open={blocking}
          message="Posting purchase order"
          detail="PO-2204 · Central warehouse"
        />

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          size="xl"
          icons={<IconEdit size={16} />}
          title="Edit purchase request"
          subtitle="Supplier, remarks and post settings"
          variants="warning"
          autoclose={false}
        >
          <ModalBody>
            <div className="stack">
              <Dropdown
                id="modal-sup"
                label="Supplier"
                options={SUPPLIERS}
                placeholder="Select supplier"
                onChange={() => {}}
              />
              <InputTextArea
                id="modal-remarks"
                label="Remarks"
                rows={3}
                placeholder="Anything the buyer should know"
              />
              <p className="text-muted">
                Outside clicks only close the dialog when{" "}
                <strong>autoclose</strong> is set; press <strong>Esc</strong> to
                dismiss. Focus moves into the dialog and body scroll is locked
                while it is open.
              </p>
            </div>
          </ModalBody>

          <ModalFooter
            left={
              <Button
                label="Reset"
                variant="neutral"
                outlined
                icon={<IconRefresh />}
              />
            }
            right={
              <>
                <Button
                  label="Cancel"
                  variant="neutral"
                  outlined
                  onClick={() => setModalOpen(false)}
                />
                <Button
                  label="Save"
                  variant="primary"
                  icon={<IconSave />}
                  onClick={() => {
                    setModalOpen(false);
                    showToast("Changes saved", { type: "success" });
                  }}
                />
              </>
            }
          />
        </Modal>

        <p className="section-label">
          ErrorBoundary — catches render errors in its subtree
        </p>
        <Row>
          <Button
            label="Trigger a render error"
            variant="danger"
            outlined
            disabled={crash}
            onClick={() => setCrash(true)}
          />
          <Button
            label="Reset boundary"
            variant="neutral"
            outlined
            onClick={() => {
              setCrash(false);
              setBoundaryKey((key) => key + 1);
            }}
          />
        </Row>
        <ErrorBoundary resetKey={boundaryKey}>
          <CrashDemo crash={crash} />
        </ErrorBoundary>

        <p className="section-label">
          IdleWarning — popup shown before an idle sign-out
        </p>
        <Row>
          <Button
            label="Show idle warning"
            variant="warning"
            outlined
            onClick={() => {
              setIdleLeft(60);
              setIdleOpen(true);
            }}
          />
          <span className="text-muted">
            Counts down, then signs out; any dismissal keeps the session.
          </span>
        </Row>
        <IdleWarning
          open={idleOpen}
          secondsLeft={idleLeft}
          onStay={() => setIdleOpen(false)}
          onSignOut={() => {
            setIdleOpen(false);
            showToast("Signed out now (demo)", { type: "warning" });
          }}
        />

        <p className="section-label">
          IdleGlass — the "dim" idle action (Windows 11-style lock screen)
        </p>
        <Row>
          <Button
            label="Dim the screen"
            variant="info"
            outlined
            onClick={() => setGlassOpen(true)}
          />
          <span className="text-muted">
            A frosted lock screen with a large clock and an acrylic account
            panel; click it or press a key to dismiss (mousemove and scroll are
            ignored).
          </span>
        </Row>
        <IdleGlass
          open={glassOpen}
          onDismiss={() => setGlassOpen(false)}
          userName="Kasun Perera"
        />
      </div>
    </PageCard>
  );
};

const NavigationSection = () => {
  const [tab, setTab] = useState("open");
  const [step, setStep] = useState(1);

  return (
    <PageCard
      title="Navigation & structure"
      subtitle="Tabs, stepper, accordion, carousel"
    >
      <div className="stack">
        <p className="section-label">TabPage</p>
        <TabPage
          activeId={tab}
          onChange={setTab}
          tabs={[
            {
              id: "open",
              label: "Open",
              badge: 3,
              content: <p className="text-muted">Open purchase requests.</p>,
            },
            {
              id: "approved",
              label: "Approved",
              icon: <IconCheck size={14} />,
              content: (
                <p className="text-muted">Approved and waiting for GRN.</p>
              ),
            },
            {
              id: "closed",
              label: "Closed",
              content: <p className="text-muted">Closed requests.</p>,
            },
            { id: "audit", label: "Audit", disabled: true, content: null },
          ]}
        />

        <p className="section-label">AccordionCard</p>
        <AccordionCard
          multiple
          defaultActiveKeys={["lines"]}
          items={[
            {
              id: "lines",
              title: "Line items",
              subtitle: "4 products",
              badge: 4,
              content: (
                <p className="text-muted">
                  Rice 120 bag, Sugar 40 bag, Salt 15 bag, Oil 300 L.
                </p>
              ),
            },
            {
              id: "shipping",
              title: "Shipping",
              subtitle: "Partial delivery",
              content: (
                <p className="text-muted">
                  Truck leaves WH-01 on the 12th, remainder on the 20th.
                </p>
              ),
            },
            {
              id: "terms",
              title: "Terms & conditions",
              disabled: true,
              content: null,
            },
          ]}
        />

        <p className="section-label">
          StepPage — wizard with footer navigation
        </p>
        <StepPage
          activeIndex={step}
          onChange={setStep}
          steps={[
            { id: "s1", title: "Supplier", description: "Pick the vendor" },
            { id: "s2", title: "Items", description: "Quantities" },
            { id: "s3", title: "Review", description: "Confirm & post" },
          ]}
          footer={
            <>
              <Button
                label="Back"
                variant="neutral"
                outlined
                disabled={step === 0}
                onClick={() => setStep(step - 1)}
              />
              <Button
                label={step === 2 ? "Post" : "Next"}
                variant="primary"
                icon={step === 2 ? <IconSave /> : undefined}
                onClick={() => (step === 2 ? setStep(0) : setStep(step + 1))}
              />
            </>
          }
        >
          <p className="text-muted">
            Step {step + 1} of 3 — completed steps are ticked and clickable.
          </p>
        </StepPage>

        <p className="section-label">Carousel</p>
        <Carousel interval={0}>
          <div className="stack-sm">
            <h3 className="page-card-title">Today at a glance</h3>
            <Row>
              <Badge value={12} variant="warning" />{" "}
              <span>requests waiting approval</span>
            </Row>
          </div>
          <div className="stack-sm">
            <h3 className="page-card-title">Stock alerts</h3>
            <Row>
              <Badge value={3} variant="danger" />{" "}
              <span>items below reorder level</span>
            </Row>
          </div>
          <div className="stack-sm">
            <h3 className="page-card-title">Dispatches</h3>
            <Row>
              <Badge value={7} variant="success" />{" "}
              <span>trucks loaded today</span>
            </Row>
          </div>
        </Carousel>
      </div>
    </PageCard>
  );
};

const FLYOUT_POSITIONS = [
  { label: "Left", value: "left" },
  { label: "Right", value: "right" },
  { label: "Top", value: "top" },
  { label: "Bottom", value: "bottom" },
];

const FLYOUT_SIZES = [
  { label: "Small (sm)", value: "sm" },
  { label: "Medium (md)", value: "md" },
  { label: "Extra large (xl)", value: "xl" },
  { label: "Extra extra large (xxl)", value: "xxl" },
  { label: "Full", value: "full" },
];

const FlyoutSection = () => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState("right");
  const [size, setSize] = useState("md");
  const { showToast } = useUI();

  return (
    <PageCard
      title="Flyout panel"
      subtitle="Slide-in sidebar from any edge, with sizes"
    >
      <div className="stack">
        <div className="grid">
          <div className="col-span-6">
            <Dropdown
              label="Position"
              options={FLYOUT_POSITIONS}
              value={position}
              onChange={(value) => setPosition(value || "right")}
            />
          </div>
          <div className="col-span-6">
            <Dropdown
              label="Size"
              options={FLYOUT_SIZES}
              value={size}
              onChange={(value) => setSize(value || "md")}
            />
          </div>
        </div>

        <Row>
          <Button label="Open flyout" variant="primary" onClick={() => setOpen(true)} />
          <span className="text-muted">
            Slides in from the {position} at size {size}. Esc or the dimmed area
            also closes it.
          </span>
        </Row>

        <Flyout
          open={open}
          onClose={() => setOpen(false)}
          position={position}
          size={size}
          icons={<IconEdit size={16} />}
          title="Purchase request"
          subtitle={`Sliding in from the ${position} — size ${size}`}
          footer={
            <>
              <Button
                label="Cancel"
                variant="neutral"
                outlined
                onClick={() => setOpen(false)}
              />
              <Button
                label="Save"
                variant="primary"
                icon={<IconSave />}
                onClick={() => {
                  setOpen(false);
                  showToast("Flyout saved", { type: "success" });
                }}
              />
            </>
          }
        >
          <div className="stack">
            <Dropdown
              label="Supplier"
              options={SUPPLIERS}
              placeholder="Select supplier"
              onChange={() => {}}
            />
            <InputTextArea
              label="Remarks"
              rows={4}
              placeholder="Anything the buyer should know"
            />
            <p className="text-muted">
              Close button sits top-right; the body scrolls when the content is
              taller than the panel.
            </p>
          </div>
        </Flyout>
      </div>
    </PageCard>
  );
};

/**
 * Form & feedback primitives added in the P1 batch: RadioGroup, Alert,
 * CurrencyInput, DateRangePicker, ProgressBar, FormActions and Tooltip.
 */
const FormPrimitivesSection = () => {
  const [terms, setTerms] = useState("net30");
  const [amount, setAmount] = useState(125000);
  const [range, setRange] = useState({ from: "2026-09-01", to: "2026-09-26" });
  const [alertOpen, setAlertOpen] = useState(true);

  return (
    <PageCard
      title="Form & feedback primitives"
      subtitle="RadioGroup · Alert · CurrencyInput · DateRangePicker · ProgressBar · FormActions · Tooltip"
    >
      <div className="stack">
        <div className="grid">
          <div className="col-span-6">
            <RadioGroup
              id="ex-terms"
              label="Payment terms"
              value={terms}
              onChange={setTerms}
              options={[
                { label: "Cash on delivery", value: "cod" },
                {
                  label: "Net 30",
                  value: "net30",
                  description: "Due 30 days after the invoice date",
                },
                { label: "Net 60", value: "net60" },
              ]}
            />
          </div>

          <div className="col-span-6">
            <CurrencyInput
              id="ex-amount"
              label="Order value"
              currency="LKR"
              value={amount}
              min={0}
              hint="Groups thousands on blur; onChange reports a number."
              onChange={setAmount}
            />
          </div>

          <div className="col-span-6">
            <DateRangePicker
              value={range}
              min="2026-01-01"
              max="2026-12-31"
              onChange={setRange}
            />
          </div>

          <div className="col-span-6 stack-sm">
            <ProgressBar label="Stock cover" value={68} variant="success" showValue />
            <ProgressBar label="Fulfilment" value={35} variant="warning" showValue />
            <ProgressBar label="Syncing prices…" indeterminate />
          </div>
        </div>

        {alertOpen && (
          <Alert
            variant="warning"
            title="Low stock"
            closable
            onClose={() => setAlertOpen(false)}
            actions={
              <Button label="Review items" size="sm" variant="warning" outlined />
            }
          >
            Three items are at or below their reorder level.
          </Alert>
        )}

        <Alert
          variant="help"
          title="Draft saved"
          icon={<IconInfo size={16} />}
        >
          Colours come from the shared variant map, so alerts match buttons and
          badges.
        </Alert>

        <FormActions
          bordered
          left={<span>Changes are stored on this device.</span>}
        >
          <Button
            label="Discard"
            variant="neutral"
            outlined
            onClick={() => setAmount(125000)}
          />
          <Button label="Save" icon={<IconSave />} />
        </FormActions>

        <Row>
          <Tooltip content="Edit purchase request" placement="top">
            <Button icon={<IconEdit />} aria-label="Edit" />
          </Tooltip>
          <Tooltip content="Preview the document" placement="right">
            <Button icon={<IconEye />} aria-label="Preview" variant="neutral" outlined />
          </Tooltip>
          <span className="text-muted">
            Hover or focus an icon to see its tooltip.
          </span>
        </Row>
      </div>
    </PageCard>
  );
};

/**
 * Toolbar & data primitives added in the P2 batch: PageToolbar, SearchInput,
 * StatusDot, Timeline, DescriptionList, StatCard and SegmentedControl.
 */
const DataPrimitivesSection = () => {
  const [query, setQuery] = useState("");
  const [view, setView] = useState("list");

  return (
    <PageCard
      title="Toolbar & data primitives"
      subtitle="PageToolbar · SearchInput · StatusDot · Timeline · DescriptionList · StatCard · SegmentedControl"
    >
      <div className="stack">
        <div className="grid-3">
          <StatCard
            label="Pending approvals"
            value={12}
            delta="+3"
            trend="up"
            hint="since yesterday"
            icon={<IconCheck />}
            variant="warning"
          />
          <StatCard
            label="Open POs"
            value={48}
            delta="+6"
            trend="up"
            icon={<IconCart />}
          />
          <StatCard
            label="Stock alerts"
            value={7}
            delta="-2"
            trend="down"
            hint="vs last week"
            icon={<IconWarning />}
            variant="danger"
          />
        </div>

        <PageToolbar
          bordered
          left={
            <>
              <SearchInput
                value={query}
                placeholder="Search purchase requests..."
                onChange={(value) => setQuery(value)}
              />
              <SegmentedControl
                value={view}
                onChange={setView}
                options={[
                  { label: "List", value: "list", icon: <IconMenu size={13} /> },
                  { label: "Grid", value: "grid" },
                ]}
              />
            </>
          }
          right={<Button label="New PR" icon={<IconPlus />} />}
        />

        <div className="grid">
          <div className="col-span-6 stack-sm">
            <p className="section-label">DescriptionList & StatusDot</p>
            <DescriptionList
              columns={2}
              items={[
                { label: "Supplier", value: "Acme Traders" },
                { label: "Terms", value: "Net 30" },
                { label: "Reference", value: "PO-2026-0117" },
                { label: "Warehouse", value: "Central" },
              ]}
            />
            <Row>
              <StatusDot variant="success" label="Posted" />
              <StatusDot variant="warning" label="Awaiting" />
              <StatusDot variant="danger" label="Rejected" />
              <StatusDot variant="neutral" pulse label="Syncing" />
            </Row>
          </div>

          <div className="col-span-6 stack-sm">
            <p className="section-label">Timeline</p>
            <Timeline
              items={[
                {
                  title: "Submitted",
                  time: "09:12",
                  variant: "info",
                  description: "PR-1002 raised by K. Perera",
                },
                {
                  title: "Approved",
                  time: "10:40",
                  variant: "success",
                  description: "Signed off by the buyer",
                },
                { title: "Posted", time: "11:05", variant: "primary" },
              ]}
            />
          </div>
        </div>

        <p className="text-muted">
          View: {view} · Query: {query || "(empty)"}
        </p>
      </div>
    </PageCard>
  );
};

/* ------------------------------------------------------------ print demo -- */

const DEMO_PO_NO = "PO-2026-004182";

/**
 * 34 line items, so the table's 30-row page cap has something to break: the
 * first page prints 30 rows, the second the remaining 4.
 */
const DEMO_PO_ITEMS = Array.from({ length: 34 }, (_, index) => {
  const item = ITEM_PRICE_LIST[index % ITEM_PRICE_LIST.length];
  const qty = (index % 9) + 1;

  return {
    id: `${item.code}-${index}`,
    code: item.code,
    item: item.name,
    unit: item.uom,
    qty,
    rate: item.rate,
    amount: qty * item.rate,
  };
});

const DEMO_PO_COLUMNS = [
  { key: "no", header: "#", body: (_row, index) => index + 1 },
  { key: "code", header: "Code" },
  { key: "item", header: "Item" },
  { key: "unit", header: "Unit" },
  { key: "qty", header: "Qty", align: "right" },
  { key: "rate", header: "Rate", align: "right", body: (row) => accNo(row.rate) },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    body: (row) => accNo(row.amount),
  },
];

/**
 * The print system end to end, in the band order the Local PO uses: the
 * letterhead, the running head, the item table (capped at 30 rows a page), the
 * totals, the notes, the sign-off row and the bottom bar. Each band's `repeat`
 * keeps it on every printed page.
 */
const renderPrintDemo = (orientation = "portrait", repeat = {}) => {
  const subtotal = DEMO_PO_ITEMS.reduce((sum, row) => sum + row.amount, 0);
  const vat = subtotal * 0.18;

  return (
    <PrintCard orientation={orientation}>
      {/* Letterhead, page 1 only: the company on the left, the document's name
          and number on the right. */}
      <PrintTopbar>
        <LeftBlock>
          <div className="print-brand">
            <img
              className="print-brand-logo"
              src={`${import.meta.env.BASE_URL}logo-with-slogan.png`}
              alt="MRP Industrial Supplies"
            />
            <p className="print-brand-name">MRP Industrial Supplies</p>
            <p className="print-brand-meta">
              12/A Industrial Estate, Colombo 15 · VAT 114562789-7000
            </p>
          </div>
        </LeftBlock>

        <RightBlock>
          <h1 className="print-title">Purchase Order</h1>
          <p className="print-subtitle">{DEMO_PO_NO}</p>
        </RightBlock>
      </PrintTopbar>

      {/* Running head, on every printed page: supplier left, deliver-to centre,
          the order details right — the same three slots the Local PO fills. */}
      <PrintHeader repeat={repeat.header}>
        <LeftBlock>
          <p className="print-block-label">Supplier</p>
          <p className="print-block-value">Acme Traders</p>
          <p className="print-block-line">Mode: Credit</p>
          <p className="print-block-line">Reference: MRQ-2026-000184</p>
        </LeftBlock>

        <CenterBlock>
          <p className="print-block-label">Deliver to</p>
          <p className="print-block-value">Central warehouse</p>
          <p className="print-block-line">
            12/A Industrial Estate, Colombo 15
          </p>
          <p className="print-block-line">Warehouse: WH-01</p>
        </CenterBlock>

        <RightBlock>
          <PrintKeyValue
            items={[
              { label: "PO date", value: "27-09-2026" },
              { label: "Delivery date", value: "05-10-2026" },
              { label: "MRQ no", value: "MRQ-2026-000184" },
              { label: "Reference date", value: "26-09-2026" },
            ]}
          />
        </RightBlock>
      </PrintHeader>

      <PrintTable
        columns={DEMO_PO_COLUMNS}
        data={DEMO_PO_ITEMS}
        maxRowsPerPages={30}
        repeat={repeat.body}
      />

      <PrintSummary position="right">
        <SummaryRow label="Sub total" value={accNo(subtotal)} />
        <SummaryRow label="Tax" value={accNo(vat)} />
        <SummaryRow label="Total" value={accNo(subtotal + vat)} grand />
      </PrintSummary>

      <PrintNote label="Notes" repeat={repeat.notes}>
        Goods remain our property until paid in full. Quote {DEMO_PO_NO} on any
        return.
      </PrintNote>

      <PrintSignature repeat={repeat.signature}>
        <Signature name="Mr. ABC" date="27-09-2026" text="Prepared by" />
        <Signature name="Mr. XYZ" date="27-09-2026" text="Reviewed by" />
        <Signature name="Mr. YZN" text="Forwarded by" />
        <Signature name="Mr. N. Perera" text="Approved by" />
      </PrintSignature>

      <PrintBottomBar repeat={repeat.bar} />
    </PrintCard>
  );
};

/** Demonstrates the print system from @/components/print. */
const PrintSection = () => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [repeat, setRepeat] = useState({
    header: true,
    body: true,
    notes: false,
    signature: false,
    bar: true,
  });

  const toggleRepeat = (key) => (value) =>
    setRepeat((prev) => ({ ...prev, [key]: value }));

  return (
    <PageCard
      title="Print documents"
      subtitle="Print system — PrintCard / PrintModal from @/components/print"
    >
      <div className="stack">
        <p className="text-muted">
          A document is a <strong>PrintCard</strong> holding its bands in order:
          the letterhead (<strong>PrintTopbar</strong>), which leads page 1 with
          the company and the document's name and number, the running head
          (<strong>PrintHeader</strong>) — supplier, deliver-to and the order
          details, on every page — the items (<strong>PrintTable</strong>,
          capped at <strong>30 rows</strong> a page, so this 34-line list breaks
          after the 30th), the totals (<strong>PrintSummary</strong>), the notes
          (<strong>PrintNote</strong>), the sign-off row
          (<strong>PrintSignature</strong>) and the page bar
          (<strong>PrintBottomBar</strong>), which prints the date on the left
          and the page number on the right.
        </p>

        <p className="section-label">Repeat on every printed page</p>
        <Row>
          <InputSwitch
            checked={repeat.header}
            onChange={toggleRepeat("header")}
            label="Header"
            size="sm"
          />
          <InputSwitch
            checked={repeat.body}
            onChange={toggleRepeat("body")}
            label="Table head"
            size="sm"
          />
          <InputSwitch
            checked={repeat.notes}
            onChange={toggleRepeat("notes")}
            label="Notes"
            size="sm"
          />
          <InputSwitch
            checked={repeat.signature}
            onChange={toggleRepeat("signature")}
            label="Signature"
            size="sm"
          />
          <InputSwitch
            checked={repeat.bar}
            onChange={toggleRepeat("bar")}
            label="Bottom bar"
            size="sm"
          />
        </Row>

        <p className="section-label">PrintCard — the same options as the Local PO</p>
        <div className="print-preview">{renderPrintDemo("portrait", repeat)}</div>

        <Row>
          <Button
            label="Open PrintModal"
            icon={<IconEye />}
            onClick={() => setPreviewOpen(true)}
          />
          <span className="text-muted">
            The modal scales the sheet to the width of its dialog — down to fit,
            never up, and the dialog itself stops at the sheet's life-size width
            — flips portrait / landscape from its header, and prints only the
            document: the app shell and the dialog are hidden on paper.
          </span>
        </Row>

        <PrintModal
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          title="Purchase order"
          subtitle={DEMO_PO_NO}
          document={(orientation) => renderPrintDemo(orientation, repeat)}
        />
      </div>
    </PageCard>
  );
};

const ProfileSection = () => {
  const { displayName, permissions, hasPermission, isAuthenticated } = useApp();

  return (
    <PageCard
      title="Session (AppContext)"
      subtitle="Login state and permissions for any screen"
    >
      <div className="stack-sm">
        <Row>
          <Chip
            label={`User: ${displayName}`}
            variant={isAuthenticated ? "success" : "neutral"}
          />
          <Chip
            label={`Signed in: ${String(isAuthenticated)}`}
            variant={isAuthenticated ? "success" : "warning"}
          />
          <Chip
            label={`Permissions: ${permissions.length || "none (permissive)"}`}
            variant="info"
          />
          <Chip
            label={`PR_APPROVE: ${String(hasPermission("PR_APPROVE"))}`}
            variant="help"
          />
        </Row>
        <p className="text-muted">
          The example pages are open — sign in from the topbar to see the
          profile, roles and permission helpers light up.
        </p>
      </div>
    </PageCard>
  );
};

/**
 * Dashboard — the SVG charts and compact table from `components/dashboard`,
 * driven entirely by mock data. `DemoDashboard` composes BarChart, LineChart,
 * PieChart and Table into a realistic operations overview; the raw widgets
 * below it are documented individually.
 */
const DashboardSection = () => (
  <PageCard
    title="Dashboard"
    subtitle="BarChart · LineChart · PieChart · Table (mock data from demoData.js)"
  >
    <div className="stack">
      <div className="grid">
        <div className="col-span-6">
          <PageCard title="PieChart" subtitle="donut={false} — filled pie, no hole">
            <PieChart
              data={SPEND_BY_CATEGORY}
              donut={false}
              ariaLabel="Spend share by category (pie)"
            />
          </PageCard>
        </div>
        <div className="col-span-6">
          <PageCard title="PieChart" subtitle="donut (default) — ring with a centre hole">
            <PieChart
              data={SPEND_BY_CATEGORY}
              centerValue="100%"
              centerLabel="Categories"
              ariaLabel="Spend share by category (donut)"
            />
          </PageCard>
        </div>
      </div>

      <DemoDashboard />

      <Row>
        <Badge value="BarChart" variant="primary" />
        <Badge value="LineChart" variant="success" />
        <Badge value="PieChart" variant="info" />
        <Badge value="Table" variant="help" />
      </Row>

      <p className="text-muted">
        Every widget is dependency-free SVG reusing the shared colour tokens, so
        they follow the active theme. Pass real rows from an API in place of the
        mock arrays in{" "}
        <code>components/dashboard/demoData.js</code>.
      </p>
    </div>
  </PageCard>
);

/* In-page groups, in render order — the sticky TOC and the anchors below both
   read this list, so a group is added in one place. */
const TOC_GROUPS = [
  { id: "grp-session", label: "Session" },
  { id: "grp-foundations", label: "Foundations" },
  { id: "grp-button", label: "Buttons" },
  { id: "grp-input", label: "Inputs" },
  { id: "grp-data", label: "Data display" },
  { id: "grp-feedback", label: "Feedback" },
  { id: "grp-navigation", label: "Navigation" },
  { id: "grp-flyout", label: "Flyout" },
  { id: "grp-form", label: "Form primitives" },
  { id: "grp-data-primitives", label: "Data primitives" },
  { id: "grp-dashboard", label: "Dashboard" },
  { id: "grp-print", label: "Print" },
];

/**
 * TocNav — sticky table of contents. Links jump to each group's anchor and an
 * IntersectionObserver highlights whichever group is currently in view.
 */
const TocNav = () => {
  const [active, setActive] = useState(TOC_GROUPS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    TOC_GROUPS.forEach(({ id }) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <nav className="example-toc" aria-label="Component groups on this page">
      {TOC_GROUPS.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          className={`example-toc-link${active === id ? " is-active" : ""}`}
          aria-current={active === id ? "true" : undefined}
        >
          {label}
        </a>
      ))}
    </nav>
  );
};

/**
 * ExamplePage — the design-system showcase. Every component in
 * `src/components` is rendered here with working state, so this page doubles
 * as a manual test bed (`/components`). The sticky table of contents jumps
 * between the groups; every section is wrapped in an `.example-section` anchor.
 */
const ExamplePage = () => (
  <div className="stack">
    <Breadcrumb
      items={[
        { label: "Home", to: "/" },
        { label: "Design system", to: "/components" },
        { label: "Components" },
      ]}
    />

    <TocNav />

    <div id="grp-session" className="example-section">
      <ProfileSection />
    </div>
    <div id="grp-foundations" className="example-section">
      <FoundationsSection />
    </div>
    <div id="grp-button" className="example-section">
      <ButtonSection />
    </div>
    <div id="grp-input" className="example-section">
      <InputSection />
    </div>
    <div id="grp-data" className="example-section">
      <DataSection />
    </div>
    <div id="grp-feedback" className="example-section">
      <FeedbackSection />
    </div>
    <div id="grp-navigation" className="example-section">
      <NavigationSection />
    </div>
    <div id="grp-flyout" className="example-section">
      <FlyoutSection />
    </div>
    <div id="grp-form" className="example-section">
      <FormPrimitivesSection />
    </div>
    <div id="grp-data-primitives" className="example-section">
      <DataPrimitivesSection />
    </div>
    <div id="grp-dashboard" className="example-section">
      <DashboardSection />
    </div>
    <div id="grp-print" className="example-section">
      <PrintSection />
    </div>
  </div>
);

export default ExamplePage;
