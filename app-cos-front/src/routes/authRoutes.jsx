import { LoginPage } from "@/pages";

/**
 * Public routes — reachable without a session.
 */
export const authRoutes = [{ path: "/login", element: <LoginPage /> }];

export default authRoutes;
