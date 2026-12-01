/**
 * Components barrel — every UI building block from one import:
 *
 *   import { Button, PageCard, Dropdown } from "@/components";
 *
 * Print parts live in `@/components/print` and are re-exported here too:
 *
 *   import { PrintCard, PrintModal } from "@/components";
 *
 * Non-component helpers that ship beside a component (hooks like `useToast`,
 * date/format utilities) are re-exported as well, so the barrel is the single
 * import surface for the design system.
 */

/* --- Foundations --- */
export { default as Button, VARIANTS, resolveVariant } from "./Button";
export { default as Badge } from "./Badge";
export { default as Chip } from "./Chip";
export { default as Avatar } from "./Avatar";
export { default as Skeleton } from "./Skeleton";
export { default as EmptyState } from "./EmptyState";
export { default as BusyOverlay } from "./BusyOverlay";
export { default as ErrorBoundary } from "./ErrorBoundary";
export { default as Clock } from "./Clock";
export { default as Tooltip } from "./Tooltip";

/* --- Inputs & form controls --- */
export { default as Field } from "./Field";
export { default as InputLabel } from "./InputLabel";
export { default as InputText } from "./InputText";
export { default as InputTextArea } from "./InputTextArea";
export { default as InputNumber } from "./InputNumber";
export { default as InputSwitch } from "./InputSwitch";
export { default as InputSlider } from "./InputSlider";
export { default as InputRating } from "./InputRating";
export { default as InputColor } from "./InputColor";
export {
  default as InputCalendar,
  toISODate,
  fromISODate,
} from "./InputCalendar";
export { default as InputTime } from "./InputTime";
export { default as Checkbox } from "./Checkbox";
export { default as RadioGroup } from "./RadioGroup";
export { default as Dropdown, formatCellValue } from "./Dropdown";
export { default as MultiSelect } from "./MultiSelect";
export { default as CurrencyInput } from "./CurrencyInput";
export { default as DateRangePicker } from "./DateRangePicker";
export { default as DateTime } from "./DateTime";
export { default as SearchInput } from "./SearchInput";
export { default as FileUpload, formatBytes } from "./FileUpload";
export { default as FormActions } from "./FormActions";

/* --- Layout & composition --- */
export {
  default as PageCard,
  PageCardHeader,
  PageCardTitle,
  PageCardActions,
  PageCardBody,
  PageCardFooter,
  PageSection,
} from "./PageCard";
export { default as PageToolbar } from "./PageToolbar";
export { default as TabPage } from "./TabPage";
export { default as StepPage } from "./StepPage";
export { default as AccordionCard, AccordionCardBody } from "./AccordionCard";
export { default as Carousel } from "./Carousel";
export { default as KanbanBoard } from "./KanbanBoard";
export { default as TreeView } from "./TreeView";

/* --- Data display --- */
export { default as DataTable, Row } from "./DataTable";
export { default as BarChart } from "./dashboard/Barchart";
export { default as LineChart } from "./dashboard/LineChart";
export { default as PieChart } from "./dashboard/PieChart";
export { default as DashboardTable } from "./dashboard/Table";
export { default as DemoDashboard } from "./dashboard/DemoDashboard";
export { default as TreeDataTable } from "./TreeDataTable";
export { default as DescriptionList } from "./DescriptionList";
export { default as StatCard } from "./StatCard";
export { default as StatusDot } from "./StatusDot";
export { default as Timeline } from "./Timeline";
export { default as ProgressBar } from "./ProgressBar";
export { default as SegmentedControl } from "./SegmentedControl";

/* --- Navigation --- */
export { default as Breadcrumb } from "./Breadcrumb";

/* --- Overlays & feedback --- */
export { default as Alert } from "./Alert";
export { default as AppNotice } from "./AppNotice";
export { default as AppNoticeHost } from "./AppNoticeHost";
export {
  AppNoticeProvider,
  useAppNotice,
} from "../context/AppNoticeContext";
export { default as useUnsavedChanges } from "../hooks/useUnsavedChanges";
export {
  default as Modal,
  ModalBody,
  ModalFooter,
  ModalFooterLeft,
  ModalFooterRight,
} from "./Modal";
export { ConfirmProvider, useConfirm } from "./Confirm";
export {
  default as Flyout,
  FlyoutBody,
  FlyoutFooter,
} from "./Flyout";
export { default as ToastBox, useToast } from "./ToastBox";
export { default as IdleWarning } from "./IdleWarning";
export { default as IdleGlass } from "./IdleGlass";

/* --- Print documents --- */
export * from "./print";
