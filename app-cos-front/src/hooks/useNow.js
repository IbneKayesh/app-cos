import { useEffect, useState } from "react";

/**
 * useNow — the current time, re-rendering on an interval so clocks tick.
 *
 *   const now = useNow();          // once a second
 *   const now = useNow(30_000);    // once every 30 seconds
 *
 * Components only format it (see `utils/datetime.js`), so the ticking lives in
 * one place.
 */
const useNow = (intervalMs = 1000) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return now;
};

export default useNow;
