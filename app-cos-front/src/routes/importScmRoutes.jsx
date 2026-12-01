import ImportPRPage from "@/pages/scm/import-pr/ImportPRPage";
import ImportPOPage from "@/pages/scm/import-po/ImportPOPage";
import ImportPIPage from "@/pages/scm/import-pi/ImportPIPage";
import ImportTIPage from "@/pages/scm/import-ti/ImportTIPage";
import ScmLcItemPage from "@/pages/scm/scm-lc-item/ScmLcItemPage";
import PRLCTrackPage from "@/pages/scm/pr-lc-track/PRLCTrackPage";
import ImportSupplierPage from "@/pages/prd/import-supplier/ImportSupplierPage";
import MvLcAssignPage from "@/pages/scm/mv-lc-assign/MvLcAssignPage";
import MvLcPoViewPage from "@/pages/scm/mv-lc-po-view/MvLcPoViewPage";

/**
 * Authenticated routes — rendered inside the app shell (Layout).
 */
export const importScmRoutes = [
  { path: "/scm/import-pr", element: <ImportPRPage /> },
  { path: "/scm/import-po", element: <ImportPOPage /> },
  { path: "/scm/import-pi", element: <ImportPIPage /> },
  { path: "/scm/import-ti", element: <ImportTIPage /> },
  { path: "/scm/scm-lc-item", element: <ScmLcItemPage /> },
  { path: "/scm/reports/pr-lc-tracking", element: <PRLCTrackPage /> },
  { path: "/prd/supplier-management", element: <ImportSupplierPage /> },
  { path: "/scm/mv-lc-assign", element: <MvLcAssignPage /> },
  { path: "/scm/mv-lc-po-view", element: <MvLcPoViewPage /> },
];

export default importScmRoutes;
