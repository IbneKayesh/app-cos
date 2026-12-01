/**
 * Pages barrel — every screen from one import:
 *
 *   import { HomePage, LocalPOPage, Layout } from "@/pages";
 *
 * Route-level screens and the app shell are all re-exported here, along with
 * helper utilities that ship beside a page, so this is the single import
 * surface for src/pages.
 */

/* --- Route pages --- */
export { default as HomePage } from "./HomePage";
export { default as ExamplePage } from "./ExamplePage";
export { default as SettingsPage } from "./SettingsPage";
export { default as NotificationPages } from "./NotificationPages";
export { default as NotFoundPage } from "./NotFoundPage";

/* --- Auth --- */
export { default as LoginPage } from "./auth/LoginPage";
export { default as ChangePasswordPage } from "./auth/ChangePasswordPage";

/* --- Layout & app shell --- */
export { default as Layout } from "./layout/Layout";
export { default as Sidebar } from "./layout/Sidebar";
export { default as Topbar } from "./layout/Topbar";

/* --- SCM --- */
export { default as LocalPOPage } from "./scm/local-po/LocalPOPage";
export { default as LocalPORFQPage } from "./scm/local-po-rfq/LocalPORFQPage";
export { default as LocalPOForm } from "./scm/local-po/LocalPOForm";
export { default as LocalPRList } from "./scm/local-po/LocalPRList";
export { default as ItemList } from "./scm/local-po/ItemList";
export { default as ItemListPR } from "./scm/local-po/ItemListPR";
export { default as PrintLocalPO } from "./scm/local-po/PrintLocalPO";

/* --- RFQ --- */
export { default as ScmEventPage } from "./rfq/scm-event/ScmEventPage";



/* --- PRD --- */
export { default as BatchManagerPage } from "./prd/batch-manager/BatchManagerPage";