import { RouterProvider } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { NotificationProvider } from "./context/NotificationContext";
import { UIProvider } from "./context/AppUIContext";
import { AppNoticeProvider } from "./context/AppNoticeContext";
import router from "./routes";
import { getLoggedUser, isLoggedIn } from "./utils/storage";
import "./App.css";

/**
 * App — provider stack + router.
 *
 * Provider order matters:
 *   AppProvider        -> login state (user, session, permissions) + localStorage
 *   UIProvider         -> toasts, confirm/alert dialogs, busy overlay
 *   NotificationProvider -> shared notifications for the topbar panel + page
 *   AppNoticeProvider  -> app-wide notice bar (offline, unsaved, browser hints)
 *
 * Logged-in / logged-out is validated here (single place) and handed to
 * AppProvider, which keeps the session in memory. Every storage read/write
 * goes through `utils/storage.js`.
 */
const App = () => {
  const initialUser = isLoggedIn() ? getLoggedUser() : null;

  return (
    <AppProvider initialUser={initialUser}>
      <UIProvider>
        <NotificationProvider>
          <AppNoticeProvider>
            <RouterProvider router={router} />
          </AppNoticeProvider>
        </NotificationProvider>
      </UIProvider>
    </AppProvider>
  );
};

export default App;
