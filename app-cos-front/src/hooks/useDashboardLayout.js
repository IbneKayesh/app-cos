import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getDashboardLayout,
  setDashboardLayout,
  subscribeStorage,
} from "@/utils/storage";

/**
 * useDashboardLayout — which blocks a user's dashboard shows and in what order,
 * remembered per user on this device (`dashboard_layout` in the settings).
 *
 *   const { visibleIds, hiddenIds, move, hide, show, reset, isCustomised } =
 *     useDashboardLayout(BLOCK_IDS, user?.USERS_ID);
 *
 * `blockIds` must be a stable array (a module-level constant). Block ids the
 * stored layout does not know about are appended in registry order, and ids
 * that no longer exist are dropped, so changing the registry never breaks a
 * saved layout.
 */
const useDashboardLayout = (blockIds, userId = null) => {
  // The owner is stored next to the layout so the render below can spot a user
  // change (sign in / out) and read that user's own layout statically.
  const [entry, setEntry] = useState(() => ({ userId, layout: getDashboardLayout(userId) }));

  if (entry.userId !== userId) {
    setEntry({ userId, layout: getDashboardLayout(userId) });
  }

  const setLayout = useCallback(
    (layout) => setEntry({ userId, layout }),
    [userId],
  );

  // Follow writes from anywhere else (another tab, the Settings reset).
  useEffect(
    () => subscribeStorage(() => setEntry({ userId, layout: getDashboardLayout(userId) })),
    [userId],
  );

  const layout = entry.layout;

  /** Every known block id, stored order first then any new blocks. */
  const orderedIds = useMemo(() => {
    const stored = layout.order.filter((id) => blockIds.includes(id));
    const added = blockIds.filter((id) => !stored.includes(id));
    return [...stored, ...added];
  }, [blockIds, layout.order]);

  const visibleIds = useMemo(
    () => orderedIds.filter((id) => !layout.hidden.includes(id)),
    [layout.hidden, orderedIds],
  );

  const hiddenIds = useMemo(
    () => orderedIds.filter((id) => layout.hidden.includes(id)),
    [layout.hidden, orderedIds],
  );

  const commit = useCallback(
    (next) => {
      setLayout(next);
      setDashboardLayout(userId, next);
    },
    [setLayout, userId],
  );

  /** Swaps a block with its closest visible neighbour (-1 up, +1 down). */
  const move = useCallback(
    (id, direction) => {
      const index = visibleIds.indexOf(id);
      const neighbour = visibleIds[index + direction];
      if (index < 0 || !neighbour) return;

      const next = [...orderedIds];
      const from = next.indexOf(id);
      const to = next.indexOf(neighbour);
      [next[from], next[to]] = [next[to], next[from]];

      commit({ ...layout, order: next });
    },
    [commit, layout, orderedIds, visibleIds],
  );

  const hide = useCallback(
    (id) => commit({ ...layout, hidden: [...new Set([...layout.hidden, id])] }),
    [commit, layout],
  );

  const show = useCallback(
    (id) => commit({ ...layout, hidden: layout.hidden.filter((hiddenId) => hiddenId !== id) }),
    [commit, layout],
  );

  /** Back to the default blocks in the default order. */
  const reset = useCallback(() => commit({ order: [], hidden: [] }), [commit]);

  return {
    orderedIds,
    visibleIds,
    hiddenIds,
    move,
    hide,
    show,
    reset,
    isCustomised: layout.order.length > 0 || layout.hidden.length > 0,
  };
};

export default useDashboardLayout;
