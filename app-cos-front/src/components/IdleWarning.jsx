import Button from "./Button";
import Modal, { ModalBody, ModalFooter } from "./Modal";
import { IconClock, IconRefresh } from "../icons";

/** 60 -> "1:00", 7 -> "0:07". */
const formatCountdown = (total) => {
  const safe = Math.max(0, Math.trunc(Number(total) || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = String(safe % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

/**
 * IdleWarning — popup shown before an idle sign-out, with a live countdown.
 *
 * Dismissing it in any way (close button, mask click, Escape or "Stay signed
 * in") cancels the sign-out; letting the countdown reach zero signs out.
 *
 *   <IdleWarning open={warningOpen} secondsLeft={secondsLeft}
 *     onStay={staySignedIn} onSignOut={signOutNow} />
 *
 * It is a `Modal` and draws nothing of its own, so `hidden` is handed to it.
 */
const IdleWarning = ({
  open = false,
  secondsLeft = 0,
  onStay = null,
  onSignOut = null,
  hidden = false,
}) => (
  <Modal
    open={open}
    onClose={onStay}
    autoclose
    size="sm"
    variants="warning"
    icons={<IconClock size={16} />}
    title="Still there?"
    subtitle="Your session is about to end"
    hidden={hidden}
  >
    <ModalBody>
      <p className="idle-warning-text">
        You have been inactive. You will be signed out automatically in
      </p>

      <p className="idle-warning-timer" role="timer" aria-live="polite">
        {formatCountdown(secondsLeft)}
      </p>
    </ModalBody>

    <ModalFooter
      left={<Button label="Sign out now" variant="neutral" outlined onClick={onSignOut} />}
      right={<Button label="Stay signed in" icon={<IconRefresh />} onClick={onStay} />}
    />
  </Modal>
);

export default IdleWarning;
