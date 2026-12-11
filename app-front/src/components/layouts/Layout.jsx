import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar, { NAV_GROUPS } from '@/components/layouts/Sidebar.jsx';
import Topbar from '@/components/layouts/Topbar.jsx';

const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

/** App shell: sidebar, topbar and the routed page content. */
export default function Layout({ children }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(
    () => localStorage.getItem('sidebar-hidden') === 'true',
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    localStorage.setItem('sidebar-hidden', String(hidden));
  }, [hidden]);

  const current =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    )?.label || 'Society';

  return (
    <div className={`app-shell ${hidden ? 'app-shell-sidebar-hidden' : ''}`}>
      <Sidebar
        hidden={hidden}
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
      />

      <div className="main">
        <Topbar
          title={current}
          hidden={hidden}
          onOpenMenu={() => setMenuOpen((open) => !open)}
          onToggleSidebar={() => setHidden((value) => !value)}
        />
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
