import { useCallback } from "react";
import { useUI } from "../context/AppUIContext";

/**
 * useExample — reference implementation of the standard "action" flow used
 * across the app: confirm -> busy -> API call -> alert -> toast.
 *
 *   const { run, isBusy } = useExample({
 *     name: "purchase request",
 *     request: () => apiRequest("v1/pr/post", { body: { id } }),
 *   });
 *
 *   <Button label="Post" loading={isBusy} onClick={() => run({ variant: "danger" })} />
 *
 * The hook owns no UI of its own: it drives AppUIContext (toasts, dialogs,
 * busy overlay) so every screen behaves the same way.
 */
const useExample = ({
  request,
  name = "record",
  successMessage = "Done",
  onDone = null,
} = {}) => {
  const { showToast, confirmBox, alertBox, isBusy, setIsBusy } = useUI();

  const run = useCallback(
    async ({ confirm = true, message = null, variant = "primary", title = "Confirm" } = {}) => {
      if (confirm) {
        const confirmed = await confirmBox({
          title,
          message: message || `Are you sure you want to continue with "${name}"?`,
          confirmText: "Continue",
          cancelText: "Cancel",
          variant,
        });
        if (!confirmed) return null;
      }

      setIsBusy(true);
      try {
        const response = await request();

        alertBox({
          title: response?.SUCCESS ? "Done" : "Error",
          message: response?.MESSAGE || (response?.SUCCESS ? successMessage : "Request failed."),
          variant: response?.SUCCESS ? "success" : "danger",
          confirmText: response?.SUCCESS ? "Done" : "Close",
        });

        if (response?.SUCCESS) {
          showToast(response.MESSAGE || successMessage, { type: "success" });
        }

        onDone?.(response);
        return response;
      } catch (error) {
        alertBox({
          title: "Error",
          message: error?.message || "Something went wrong. Please try again.",
          variant: "danger",
        });
        return null;
      } finally {
        setIsBusy(false);
      }
    },
    [
      alertBox,
      confirmBox,
      name,
      onDone,
      request,
      setIsBusy,
      showToast,
      successMessage,
    ],
  );

  return { run, isBusy };
};

export default useExample;
