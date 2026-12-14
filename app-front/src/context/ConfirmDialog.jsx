import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Button from '@/components/Button.jsx';
import Modal from '@/components/Modal.jsx';
import { IconCheck, IconClose, IconHelp } from '@/icons/index.jsx';

const ConfirmContext = createContext(null);

/**
 * Confirmation dialog built on Modal. Renders nothing while `open` is false.
 * `icon` is a node shown before the title and colored by `variant`; it defaults
 * to the question mark icon. `cancelIcon` and `confirmIcon` set the button
 * icons and default to a cross and a check.
 */
export function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message,
  cancelIcon = <IconClose size={14} />,
  confirmIcon = <IconCheck size={14} />,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  icon = <IconHelp size={16} />,
  size = 'sm',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <Modal
      title={title}
      label={title}
      size={size}
      closable={false}
      className="confirm-dialog"
      icon={
        icon ? <span className={`confirm-icon ${variant}`}>{icon}</span> : undefined
      }
      onClose={onCancel}
      footer={
        <div className="confirm-actions">
          <Button
            variant="secondary"
            icon={cancelIcon}
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant}
            icon={confirmIcon}
            loading={loading}
            onClick={onConfirm}
          >
            {loading ? 'Working...' : confirmLabel}
          </Button>
        </div>
      }
    >
      <p className="confirm-message">{message}</p>
    </Modal>
  );
}

/**
 * Renders one shared confirmation dialog and exposes `confirm(options)` to any
 * descendant. `confirm` returns a promise that resolves to true when the user
 * confirms and false when they cancel.
 *
 *   const confirm = useConfirm();
 *   if (!(await confirm({ title: 'Delete member', message: '...' }))) return;
 */
export function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const resolver = useRef(null);

  const settle = useCallback((result) => {
    const resolve = resolver.current;
    resolver.current = null;
    setRequest(null);
    resolve?.(result);
  }, []);

  const confirm = useCallback((options = {}) => {
    resolver.current?.(false);
    setRequest(options);

    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  // Resolve a pending confirmation if the provider unmounts.
  useEffect(
    () => () => {
      resolver.current?.(false);
      resolver.current = null;
    },
    [],
  );

  const value = useMemo(() => ({ confirm }), [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {request && (
        <ConfirmDialog
          open
          title={request.title}
          message={request.message}
          confirmLabel={request.confirmLabel}
          cancelLabel={request.cancelLabel}
          variant={request.variant}
          icon={request.icon}
          size={request.size}
          onConfirm={() => settle(true)}
          onCancel={() => settle(false)}
        />
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) throw new Error('useConfirm must be used inside ConfirmProvider');
  return context.confirm;
}
