import AppNotice from "./AppNotice";
import { useAppNotice } from "@/context/AppNoticeContext";

/**
 * AppNoticeHost — renders the app-wide notices owned by <AppNoticeProvider/>.
 *
 * Render it at the very top of the app shell and the login page (both routes
 * are mutually exclusive, so the bar appears once):
 *
 *   <AppNoticeHost />
 *
 * It renders the bar rather than an element of its own, so `hidden` is handed
 * to the `AppNotice` it draws.
 */
const AppNoticeHost = ({ hidden = false }) => {
  const { notices } = useAppNotice();

  return <AppNotice notices={notices} hidden={hidden} />;
};

export default AppNoticeHost;
