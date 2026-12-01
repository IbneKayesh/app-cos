import { useEffect, useMemo, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import PageCard from "@/components/PageCard";
import EmptyState from "@/components/EmptyState";
import Button from "@/components/Button";
import { IconArrowLeft, IconLock } from "@/icons";
import { collectMenuLinks, formatParentChild } from "@/lib/menuTree";
import { isRouteAllowed } from "@/lib/routeAccess";
import { getMenus, subscribeStorage } from "@/utils/storage";

/**
 * RequireMenuAccess — pathless route guard for everything inside the app shell.
 *
 * A page opens only when its URL is one of the menus returned by the Menus API
 * at login (`utils/storage.js` -> `menus`), or on the hand-maintained exception
 * list in `lib/routeAccess.js`. Anything else — a typed URL, an old bookmark, a
 * tampered address — shows a "not in your menu" card instead of the page.
 *
 * Unknown paths never reach this guard: `routes/index.jsx` keeps the `*` route
 * outside it, so a real 404 still reads as 404.
 */
const RequireMenuAccess = () => {
  const location = useLocation();
  const [menus, setMenus] = useState(getMenus);

  // Menus land right after login and are cleared on logout — follow storage so
  // the guard reacts without a reload.
  useEffect(() => subscribeStorage(() => setMenus(getMenus())), []);

  const allowed = useMemo(
    () => isRouteAllowed(location.pathname, collectMenuLinks(formatParentChild(menus))),
    [location.pathname, menus],
  );

  if (allowed) return <Outlet />;

  return (
    <PageCard title="No access" subtitle="You have no right to access this menu">
      <EmptyState
        icon={<IconLock size={20} />}
        title="You have no right to access this menu"
        description="This page is not in your menu. Please contact your IT department to get access."
        action={
          <Link to="/" className="row">
            <Button label="Back to home" icon={<IconArrowLeft />} variant="primary" />
          </Link>
        }
      />
    </PageCard>
  );
};

export default RequireMenuAccess;
