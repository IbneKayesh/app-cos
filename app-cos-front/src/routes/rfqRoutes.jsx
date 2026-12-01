import VendorManagerPage from "@/pages/rfq/vendor-manager/VendorManagerPage";
import ScmEventPage from "@/pages/rfq/scm-event/ScmEventPage";

/**
 * Authenticated routes — rendered inside the app shell (Layout).
 */
export const rfqRoutes = [
  { path: "/rfq/vendors", element: <VendorManagerPage /> },
  { path: "/rfq/events", element: <ScmEventPage /> },
];

export default rfqRoutes;
