import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import Modal, { ModalBody, ModalFooter } from "./Modal";
import Button from "./Button";

const ConfirmContext = createContext(null);

/** Imperative confirm/alert API: `const { confirm, alert } = useConfirm();` */
export const useConfirm = () => {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error("useConfirm must be used within <ConfirmProvider>");
  }
  return context;
};

/** Variants both dialogs understand (success / danger / info / warning). */
const DIALOG_VARIANTS = ["primary", "danger", "warning", "success", "info", "help", "neutral"];

const resolveDialogVariant = (variant, fallback = "primary") =>
  DIALOG_VARIANTS.includes(variant) ? variant : fallback;

/**
 * ConfirmProvider — promise-based confirmation + alert dialogs.
 *
 *   const ok = await confirm({ message: "Post this PR?" });   // top-center
 *   alert({ message: "Batch closed", variant: "info" });      // stays until OK
 *
 * Both dialogs close only through their own buttons: an outside click and
 * Escape never decide for the user. Confirm resolves `true` on the accept
 * button and `false` on the reject button; an alert only has an accept button
 * (label defaults to "OK") and always resolves `true`.
 */
export const ConfirmProvider = ({ children }) => {
  const [options, setOptions] = useState(null);
  // The last dialog, kept so the header/message stay on screen while the modal
  // plays its exit animation (Modal keeps itself mounted until then).
  const [lastOptions, setLastOptions] = useState(null);
  const resolveRef = useRef(null);

  const settle = useCallback((result) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setOptions(null);
  }, []);

  const open = useCallback((next) => {
    setOptions(next);
    setLastOptions(next);
    return new Promise((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const confirm = useCallback(
    (config = {}) =>
      open({
        variant: config.variant || "primary",
        header: config.header || "Confirmation",
        message: config.message || "Are you sure?",
        acceptLabel: config.acceptLabel || "Yes",
        rejectLabel: config.rejectLabel || "No",
        isAlert: false,
        ...config,
      }),
    [open],
  );

  const alert = useCallback(
    (config = {}) =>
      open({
        variant: config.variant || "info",
        header: config.header || "Notice",
        message: config.message || "",
        acceptLabel: config.acceptLabel || "OK",
        isAlert: true,
        ...config,
      }),
    [open],
  );

  const value = useMemo(() => ({ confirm, alert }), [confirm, alert]);

  // While open this is the live dialog; while closing it is the dialog that is
  // still fading out.
  const shown = options || lastOptions;
  const isAlert = Boolean(shown?.isAlert);
  const variant = resolveDialogVariant(shown?.variant, isAlert ? "info" : "primary");

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <Modal
        open={Boolean(options)}
        onClose={() => settle(false)}
        size="sm"
        closable={false}
        // Neither dialog closes on an outside click or Escape: only the Yes/No
        // buttons decide (Yes -> true, No -> false). An outside click must not
        // fall back to a default answer.
        autoclose={false}
        closeOnEscape={false}
        variants={variant}
        icons={<span className={`confirm-icon confirm-icon-${variant}`} />}
        title={shown?.header}
      >
        <ModalBody>
          <p className="confirm-message">{shown?.message}</p>
        </ModalBody>
        <ModalFooter
          right={
            <>
              {!isAlert && (
                <Button
                  label={shown?.rejectLabel || "No"}
                  variant="neutral"
                  outlined
                  onClick={() => settle(false)}
                />
              )}
              <Button
                label={shown?.acceptLabel || (isAlert ? "OK" : "Yes")}
                variant={variant}
                onClick={() => settle(true)}
                autoFocus
              />
            </>
          }
        />
      </Modal>
    </ConfirmContext.Provider>
  );
};

export default ConfirmProvider;
