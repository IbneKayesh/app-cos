import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard, { PageSection } from "@/components/PageCard";
import Button from "@/components/Button";
import InputSwitch from "@/components/InputSwitch";
import InputNumber from "@/components/InputNumber";
import InputSlider from "@/components/InputSlider";
import InputColor from "@/components/InputColor";
import Dropdown from "@/components/Dropdown";
import { IconRefresh, IconSave } from "@/icons";
import { useUI } from "@/context/AppUIContext";
import useUnsavedChanges from "@/hooks/useUnsavedChanges";
import {
  IDLE_ACTION_DIM,
  IDLE_MAX_MINUTES,
  IDLE_MIN_MINUTES,
  IDLE_WARNING_SECONDS,
} from "@/hooks/auth/useIdleLogout";
import { resolveSidebarColor } from "@/lib/colors";
import { THEME_OPTIONS, isMonoTheme } from "@/lib/themes";
import { UI_SCALE_DEFAULT, UI_SCALE_MAX, UI_SCALE_MIN } from "@/lib/uiScale";
import {
  DEFAULT_SETTINGS,
  clearSettingsPreview,
  getAppSettings,
  setAppSettings,
  setSettingsPreview,
  subscribeStorage,
} from "@/utils/storage";

const LAYOUT_OPTIONS = [
  { label: "Full width — uses the whole screen", value: "full" },
  { label: "Boxed — centred, capped width", value: "boxed" },
];

const UI_MODE_OPTIONS = [
  { label: "Web — menus open the page at its URL", value: "web" },
  { label: "Desktop — menus open pages in floating windows", value: "desktop" },
];

const TOAST_POSITION_OPTIONS = [
  { label: "Top right", value: "top-right" },
  { label: "Top center", value: "top-center" },
  { label: "Bottom right", value: "bottom-right" },
];

const IDLE_ACTION_OPTIONS = [
  { label: "Auto sign out — countdown, then end the session", value: "signout" },
  { label: "Dim screen — glass clock until you return", value: "dim" },
];

/* Colour presets offered next to every picker. */
const ACCENT_PRESETS = [
  "#2563eb",
  "#0284c7",
  "#16a34a",
  "#9333ea",
  "#d97706",
  "#dc2626",
  "#334155",
];

const SIDEBAR_PRESETS = [
  "#e9edf3",
  "#f1f5f9",
  "#e2e8f0",
  "#162133",
  "#1f2937",
  "#0f172a",
];

const BACKDROP_PRESETS = [
  "#d32f2f",
  "#1976d2",
  "#0f172a",
  "#7f1d1d",
  "#1e40af",
  "#ffffff",
];

/** The default value of each listed key (used by the section resets). */
const defaultsFor = (keys) =>
  keys.reduce((patch, key) => ({ ...patch, [key]: DEFAULT_SETTINGS[key] }), {});

const SESSION_KEYS = ["idle_enabled", "idle_action", "idle_minutes"];
const APPEARANCE_KEYS = ["theme", "toast_position"];
const LAYOUT_KEYS = [
  "ui_mode",
  "layout",
  "boxed_width",
  "fullscreen",
  "ui_scale",
];
const COLOUR_KEYS = ["accent_color", "sidebar_color", "boxed_from", "boxed_to"];

/**
 * SettingsPage — device-local preferences.
 *
 *   1. Session: what happens when idle (2–15 minutes) — either auto sign out
 *      (a fixed one-minute countdown warning popup appears first and can be
 *      dismissed) or dim the screen with a glass clock. Sign-out is the
 *      default.
 *   2. Appearance: light/dark theme and where toasts appear.
 *   3. Layout: the size of the whole interface (80–100%), full width or boxed
 *      (with the boxed width) and whether to come back full screen after a
 *      reload.
 *   4. Colours: accent, sidebar background and the boxed backdrop gradient.
 *
 * Edits preview live: the draft is overlaid on the stored settings in memory
 * (see `setSettingsPreview`), so the shell reacts immediately while nothing is
 * written to localStorage. `Save` persists the draft, `Discard` drops it, and
 * leaving the page drops any un-saved preview so the shell snaps back to the
 * stored values. While edits are unsaved, reload/tab-close triggers the
 * browser's leave-site prompt and in-app navigation asks for confirmation.
 */
const SettingsPage = () => {
  const { showToast, confirmBox } = useUI();
  const [saved, setSaved] = useState(getAppSettings);
  const [draft, setDraft] = useState(getAppSettings);
  const [dirty, setDirty] = useState(false);

  // Un-saved edits also show in the app-wide notice bar (this page handles its
  // own reload + navigation prompts, so skip the extra beforeunload guard).
  useUnsavedChanges(dirty, {
    id: "settings-unsaved",
    message: "You have unsaved settings changes.",
    warnOnUnload: false,
  });

  // Follow changes made elsewhere, but never while there are unsaved edits.
  useEffect(
    () =>
      subscribeStorage(() => {
        if (dirty) return;
        const next = getAppSettings();
        setSaved(next);
        setDraft(next);
      }),
    [dirty],
  );

  // Live-preview the draft across the shell — no storage write until Save.
  useEffect(() => {
    if (dirty) setSettingsPreview(draft);
  }, [draft, dirty]);

  // Leaving the page drops any un-saved preview (storage still has the saved
  // values, so the shell snaps back to them).
  useEffect(() => () => clearSettingsPreview(), []);

  // A reload, tab close or external link leaves the SPA and needs the browser's
  // own "leave site?" prompt.
  useEffect(() => {
    if (!dirty) return undefined;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  // In-app navigation (sidebar, breadcrumb, ...) never fires beforeunload, so
  // block it too and ask with the app's own confirm dialog.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );
  // Only prompt once per blocked navigation, even if the router re-renders.
  const promptedRef = useRef(false);

  useEffect(() => {
    if (blocker.state !== "blocked") {
      promptedRef.current = false;
      return;
    }
    if (promptedRef.current) return;
    promptedRef.current = true;

    confirmBox({
      title: "Discard unsaved changes?",
      message:
        "You have unsaved settings changes. Leaving this page will discard them.",
      confirmText: "Discard",
      cancelText: "Stay",
      variant: "danger",
    }).then((ok) => (ok ? blocker.proceed() : blocker.reset()));
  }, [blocker, confirmBox]);

  const patch = (values) => {
    setDraft((current) => ({ ...current, ...values }));
    setDirty(true);
  };

  const setField = (key) => (value) => patch({ [key]: value });

  /** Number inputs only accept whole, in-range values. */
  const setNumber = (key, min, max) => (value) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return;
    patch({ [key]: Math.min(Math.max(Math.trunc(numeric), min), max) });
  };

  const save = async () => {
    // Turning Desktop mode off closes every open window. The shell owns those
    // windows, so count them on the page and ask before discarding their state.
    if (saved.ui_mode === "desktop" && draft.ui_mode === "web") {
      const openWindows = document.querySelectorAll(".desktop-window").length;

      if (openWindows > 0) {
        const ok = await confirmBox({
          title: "Switch to Web mode?",
          message: `Switching to Web mode will close ${
            openWindows === 1 ? "the open window" : `all ${openWindows} open windows`
          }. Unsaved changes inside them will be lost.`,
          confirmText: "Switch to Web",
          cancelText: "Cancel",
          variant: "warning",
        });

        if (!ok) return;
      }
    }

    // Persist first, then drop the preview: storage now holds the draft, so the
    // shell keeps the values it was already showing.
    const next = setAppSettings(draft);
    clearSettingsPreview();
    setSaved(next);
    setDraft(next);
    setDirty(false);
    showToast("Settings saved", { type: "success" });
  };

  const discard = () => {
    setDraft(saved);
    setDirty(false);
    clearSettingsPreview();
    showToast("Changes discarded", { type: "info" });
  };

  const sectionDefaults = (keys) => (
    <Button
      label="Defaults"
      size="sm"
      variant="neutral"
      outlined
      onClick={() => patch(defaultsFor(keys))}
    />
  );

  const isMono = isMonoTheme(draft.theme);
  const sidebarDefault = resolveSidebarColor("", draft.theme);

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Settings" }]} />

      <PageCard
        title="Application settings"
        subtitle="Stored locally on this device"
        className="has-sticky-footer"
        actions={
          <Button
            label="Restore defaults"
            icon={<IconRefresh />}
            variant="neutral"
            outlined
            onClick={() => patch({ ...DEFAULT_SETTINGS })}
          />
        }
        footer={
          <>
            <Button
              label="Discard"
              variant="neutral"
              outlined
              disabled={!dirty}
              onClick={discard}
            />
            <Button label="Save" icon={<IconSave />} disabled={!dirty} onClick={save} />
          </>
        }
      >
        <div className="page-wrap">
          <PageSection title="Session" actions={sectionDefaults(SESSION_KEYS)}>
            <div className="grid">
              <div className="col-span-6">
                <InputSwitch
                  label="React when idle"
                  hint="Applies the idle time and behaviour below."
                  checked={draft.idle_enabled}
                  onLabel="On"
                  offLabel="Off"
                  onChange={setField("idle_enabled")}
                />
              </div>

              <div className="col-span-6">
                <Dropdown
                  id="settings-idle-action"
                  label="When idle"
                  hint={
                    draft.idle_action === IDLE_ACTION_DIM
                      ? "Dims the screen and shows a glass clock; a click or key press clears it."
                      : "Shows a countdown warning, then ends the session."
                  }
                  options={IDLE_ACTION_OPTIONS}
                  value={draft.idle_action}
                  disabled={!draft.idle_enabled}
                  onChange={(value) => setField("idle_action")(value || "signout")}
                />
              </div>

              <div className="col-span-12">
                <InputSlider
                  id="settings-idle-minutes"
                  label="Idle time"
                  hint={
                    draft.idle_action === IDLE_ACTION_DIM
                      ? `${IDLE_MIN_MINUTES}–${IDLE_MAX_MINUTES} minutes. The screen then dims with a live clock until you return.`
                      : `${IDLE_MIN_MINUTES}–${IDLE_MAX_MINUTES} minutes. A ${IDLE_WARNING_SECONDS}-second countdown popup appears before the sign-out and can be dismissed.`
                  }
                  min={IDLE_MIN_MINUTES}
                  max={IDLE_MAX_MINUTES}
                  step={1}
                  marks={[IDLE_MIN_MINUTES, 5, 10, IDLE_MAX_MINUTES]}
                  showValue
                  formatValue={(value) => `${value} min`}
                  disabled={!draft.idle_enabled}
                  value={draft.idle_minutes}
                  onChange={(value) => patch({ idle_minutes: value })}
                />
              </div>
            </div>
          </PageSection>

          <PageSection title="Appearance" actions={sectionDefaults(APPEARANCE_KEYS)}>
            <div className="grid">
              <div className="col-span-6">
                <Dropdown
                  id="settings-theme"
                  label="Theme"
                  hint={isMono
                    ? "Black & white ignores the custom colours below."
                    : "Dark dims the whole shell, not just the sidebar."}
                  options={THEME_OPTIONS}
                  value={draft.theme}
                  onChange={setField("theme")}
                />
              </div>

              <div className="col-span-6">
                <Dropdown
                  id="settings-toast-position"
                  label="Toast position"
                  hint="Where floating notifications appear."
                  options={TOAST_POSITION_OPTIONS}
                  value={draft.toast_position}
                  onChange={setField("toast_position")}
                />
              </div>

            </div>
          </PageSection>

          <PageSection title="Layout" actions={sectionDefaults(LAYOUT_KEYS)}>
            <div className="grid">
              <div className="col-span-12">
                <InputSlider
                  id="settings-ui-scale"
                  label="UI scale"
                  hint={`${UI_SCALE_MIN}–${UI_SCALE_MAX}% — shrinks the whole interface (text, spacing and controls) the way a browser's zoom-out does. ${UI_SCALE_DEFAULT}% is the normal size.`}
                  min={UI_SCALE_MIN}
                  max={UI_SCALE_MAX}
                  step={1}
                  marks={[UI_SCALE_MIN, 90, UI_SCALE_MAX]}
                  showValue
                  formatValue={(value) => `${value}%`}
                  value={draft.ui_scale}
                  onChange={(value) => patch({ ui_scale: value })}
                />
              </div>

              <div className="col-span-6">
                <Dropdown
                  id="settings-ui-mode"
                  label="UI mode"
                  hint={
                    draft.ui_mode === "desktop"
                      ? "Sidebar menus open pages in floating windows — the address bar stays on the current page. Windows can be minimized, maximized, restored and closed. Applies after saving."
                      : "Sidebar menus navigate to the page URL, like a normal website. Applies after saving."
                  }
                  options={UI_MODE_OPTIONS}
                  value={draft.ui_mode}
                  onChange={setField("ui_mode")}
                />
              </div>

              <div className="col-span-6">
                <Dropdown
                  id="settings-layout"
                  label="Screen size"
                  options={LAYOUT_OPTIONS}
                  value={draft.layout}
                  onChange={(value) => setField("layout")(value || "full")}
                />
              </div>

              <div className="col-span-6">
                <InputNumber
                  id="settings-boxed-width"
                  label="Boxed width (px)"
                  hint="Only used by the boxed layout — wider screens show the backdrop."
                  min={800}
                  max={2400}
                  step={20}
                  disabled={draft.layout !== "boxed"}
                  value={draft.boxed_width}
                  onChange={setNumber("boxed_width", 800, 2400)}
                />
              </div>

              <div className="col-span-6">
                <InputSwitch
                  label="Resume full screen after reload"
                  hint="Browsers only allow full screen from a click, so it re-applies on your first interaction (Esc still exits)."
                  checked={draft.fullscreen}
                  onLabel="On"
                  offLabel="Off"
                  onChange={setField("fullscreen")}
                />
              </div>
            </div>
          </PageSection>

          <PageSection title="Colours" actions={sectionDefaults(COLOUR_KEYS)}>
            <div className="grid">
              <div className="col-span-6">
                <InputColor
                  id="settings-accent"
                  label="Accent colour"
                  hint="Buttons, links, active menus and focus rings."
                  disabled={isMono}
                  value={draft.accent_color}
                  presets={ACCENT_PRESETS}
                  onChange={setField("accent_color")}
                />
              </div>

              <div className="col-span-6">
                <InputColor
                  id="settings-sidebar"
                  label="Sidebar background"
                  hint={isMono
                    ? "Fixed to the grayscale default while the black & white theme is on."
                    : `Dimmed by default. Theme default is ${sidebarDefault} — pick a colour to override it.`}
                  disabled={isMono}
                  value={resolveSidebarColor(draft.sidebar_color, draft.theme)}
                  presets={SIDEBAR_PRESETS}
                  onChange={setField("sidebar_color")}
                />
              </div>

              <div className="col-span-6">
                <InputColor
                  id="settings-boxed-from"
                  label="Boxed backdrop — start"
                  hint="Shown behind the centred shell in the boxed layout."
                  disabled={isMono}
                  value={draft.boxed_from}
                  presets={BACKDROP_PRESETS}
                  onChange={setField("boxed_from")}
                />
              </div>

              <div className="col-span-6">
                <InputColor
                  id="settings-boxed-to"
                  label="Boxed backdrop — end"
                  hint="Gradient end colour (135° corner to corner)."
                  disabled={isMono}
                  value={draft.boxed_to}
                  presets={BACKDROP_PRESETS}
                  onChange={setField("boxed_to")}
                />
              </div>
            </div>
          </PageSection>
        </div>
      </PageCard>
    </div>
  );
};

export default SettingsPage;
