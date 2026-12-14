import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '@/components/layouts/Sidebar.jsx';
import Topbar from '@/components/layouts/Topbar.jsx';
import { getItem, setItem } from '@/lib/storage.js';

/** App shell: sidebar, topbar and the routed page content. */
export default function Layout({ children }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(() =>
    Boolean(getItem('menuOpen', false)),
  );
  const [hidden, setHidden] = useState(() =>
    Boolean(getItem('sidebarHidden', false)),
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    setItem('sidebarHidden', hidden);
  }, [hidden]);

  useEffect(() => {
    setItem('menuOpen', menuOpen);
  }, [menuOpen]);

  return (
    <div className={`app-shell ${hidden ? 'app-shell-sidebar-hidden' : ''}`}>
      <Topbar
        hidden={hidden}
        onOpenMenu={() => setMenuOpen((open) => !open)}
        onToggleSidebar={() => setHidden((value) => !value)}
      />

      <Sidebar
        hidden={hidden}
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
      />

      <div className="main">
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
