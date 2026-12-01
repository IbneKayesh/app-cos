import { LocalPOPage, LocalPORFQPage } from "@/pages";

/**
 * Authenticated routes — rendered inside the app shell (Layout).
 */
export const localScmRoutes = [
  { path: "/scm/local-po", element: <LocalPOPage /> },
  { path: "/scm/local-po-rfq", element: <LocalPORFQPage /> },
];

export default localScmRoutes;
