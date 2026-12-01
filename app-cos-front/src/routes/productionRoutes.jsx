import BomManagerPage from "@/pages/prd/bom-manager/BomManagerPage";
import BatchManagerPage from "@/pages/prd/batch-manager/BatchManagerPage";
import BatchOutputPage from "@/pages/prd/batch-output/BatchOutputPage";
import PackManagerPage from "@/pages/prd/pack-manager/PackManagerPage";
import PackSetupPage from "@/pages/prd/pack-setup/PackSetupPage";
import PackReceivePage from "@/pages/prd/pack-receive/PackReceivePage";
import LcSfgPlanPage from "@/pages/prd/lc-sfg-plan/LcSfgPlanPage";
import PackSkuPage from "@/pages/prd/pack-sku/PackSkuPage";

/**
 * Authenticated routes — rendered inside the app shell (Layout).
 */
export const productionRoutes = [
  { path: "/prd/bom-management", element: <BomManagerPage /> },
  { path: "/prd/batch-management", element: <BatchManagerPage /> },
  { path: "/prd/packing-management", element: <PackManagerPage /> },
  { path: "/prd/packing-setup", element: <PackSetupPage /> },
  { path: "/prd/batch-output", element: <BatchOutputPage /> },
  { path: "/prd/packing-receive", element: <PackReceivePage /> },
  { path: "/prd/lc-sfg-plan", element: <LcSfgPlanPage /> },
  { path: "/prd/packing-sku-setup", element: <PackSkuPage /> },
];

export default productionRoutes;
