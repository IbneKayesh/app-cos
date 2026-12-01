import { useEffect } from "react";
import { useAppNotice } from "@/context/AppNoticeContext";

/**
 * useUnsavedChanges — surface an app-wide "unsaved changes" notice while a form
 * is dirty, and optionally warn on reload / tab close.
 *
 *   const [dirty, setDirty] = useState(false);
 *   useUnsavedChanges(dirty, { message: "You have unsaved settings changes." });
 *
 * The notice is registered in the shared <AppNoticeHost/> (so it shows on top
 * of the whole app) and removed automatically when `dirty` goes false or the
 * component unmounts.
 * Props: dirty (boolean), options { id, message, variant, warnOnUnload }.
 */
const useUnsavedChanges = (
  dirty,
  {
    id = "unsaved-changes",
    message = "You have unsaved changes.",
    variant = "warning",
    warnOnUnload = true,
  } = {},
) => {
  const { addNotice, removeNotice } = useAppNotice();

  // Register / update / remove the app-wide notice.
  useEffect(() => {
    if (!dirty) {
      removeNotice(id);
      return undefined;
    }

    addNotice({ id, variant, message });
    return () => removeNotice(id);
  }, [addNotice, dirty, id, message, removeNotice, variant]);

  // Reload / tab close while dirty gets the browser's own leave-site prompt.
  useEffect(() => {
    if (!dirty || !warnOnUnload) return undefined;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty, warnOnUnload]);
};

export default useUnsavedChanges;
