# UI/UX and CSS review

Date: 2026-12-14. Scope: `app-front/src`.
This is a list of possible fixes. No code was changed for it.
Pick the IDs you want to fix later.

Files that matter most: `src/App.css` (3525 lines), `src/index.css`, `src/components/*`, `src/components/layouts/*`, `src/context/*`, `src/pages`.

---

## P1 — Accessibility

- [x] **A1. Modal does not close on Escape.** `components/Modal.jsx` has no key handler. Drawer and Dropdown do have one. Users expect Escape to close a dialog.
- [x] **A2. Modal and Drawer do not lock the page.** The page behind can still scroll, and focus can move to it. Move focus into the panel when it opens, keep Tab inside, and return focus to the button that opened it.
- [x] **A3. No focus ring on most controls.** Only `.switch-input:focus-visible` has a ring. Add one shared `:focus-visible` style for buttons, links, inputs and table rows.
- [x] **A4. Table markup.** `components/DataTable.jsx`: header cells have no `scope="col"`. The search box has a placeholder only, no `aria-label`. The export button shows an icon only and has no label or `title`.
- [x] **A5. Table rows work with the mouse only.** `onRowClick` sits on `<tr>`, so a keyboard user cannot open a row. Use a link or button in the first cell.
- [x] **A6. Field errors are not tied to inputs.** `InputText`, `InputPassword`, `Dropdown`, `InputFile` show a red message, but the input has no `id` and no `aria-describedby`. Screen readers will not read the error.
- [x] **A7. Profile card is a menu by name only.** `Topbar.jsx` uses `role="menu"` but has no arrow-key handling. Either add it or drop the menu role.
- [x] **A8. Sidebar group buttons** have `aria-expanded` but no `aria-controls`. Low risk.
- [x] **A9. Confirm dialog width.** `context/ConfirmDialog.jsx` uses the `md` modal (680px) by default. A short "Delete this row?" question looks too wide. Default it to `sm` (420px).

## P2 — Look and feel consistency

- [x] **C1. Two summary card designs.** Old `.stat-card` (left color bar) is used by `Dashboard.jsx` and `MemberGroupDetailPage.jsx`. New `.metric-card` (icon tile) is used by `StatCard.jsx`. Keep one.
- [x] **C2. Teal colors outside the tokens.** `#0b2724`, `#0a3f3a`, `#0d5a52`, `#17857b`, `#14a08f`, `#5fe3c9` appear in `index.css` (`--chrome`) and `App.css` (login panel, brand mark, nav dot, avatars). Move them to named tokens so the theme changes in one place.
- [ DONE ] **C3. Sign out appears twice.** Sidebar footer button and topbar profile card. Remove one. (keep both)
- [ DONE ] **C4. Demo login is always visible.** `pages/Login.jsx` shows "ADM-0001 / admin123". Show it only in dev. (keep both)
- [ DONE ] **C5. Grid background is written twice.** Same lines in `.login-panel::before` and the `--chrome` token. Extract one shared pattern. (keep both)
- [x] **C6. Login aside is hidden under 900px.** Phones show only the card, with no brand and no short product line. Add a small brand row to the card for small screens.

## P3 — Bugs and edge cases

- [x] **B1. Line chart fills can use the wrong gradient.** `components/LineChart.jsx` builds the gradient id from the color only (`line-fill-<hex>`). Two charts with the same color share an id. Use React `useId`.
- [x] **B2. Table row keys.** `DataTable` uses `key={row.id}`. Rows without `id` get `undefined` keys and React warnings. Fall back to the row index or a configurable key.
- [x] **B3. Page size does not follow the prop.** `DataTable` starts `size` from `pageSize` once. A later change to `pageSize` does nothing.
- [x] **B4. Alert and toast can touch.** Alert is top center, toast stack is top right. Both at `top: 18px`. On a narrow screen they overlap.
- [x] **B5. Login error stays after typing.** It clears only on the next submit. Clear it when a field changes.
- [x] **B6. Chart edge cases.** BarChart with all zero values shows a flat row with no hint. Negative values and one-item data are not handled in BarChart or LineChart.
- [x] **B7. Long society name pushes the topbar.** `.topbar-title h1` has `white-space: nowrap` and no `overflow` or `text-overflow`. Add ellipsis and a `title`.
- [x] **B8. Dashboard grid overflow.** `.dash-grid` uses `minmax(320px, 1fr)`; it overflows on a 320px screen.
- [x] **B9. No route for an unknown path.** (Route `*` → `/` already exists in `App.jsx`.) `App.jsx` has no catch-all, so a bad link shows an empty page.

## P4 — CSS health

- [x] **D1. One large CSS file.** (Contents header added; one file kept.) `App.css` is 3525 lines with over 100 repeated selectors. Split by component, or at least add a table of contents and remove copies.
- [x] **D2. Unused selectors.** `.pagination`, `.pagination-controls`, `.table-card`, `.page-toolbar` are not used in any JSX file. Remove or use them.
- [x] **D3. Old hardcoded shapes.** Some older blocks still use raw px radii and rgba shadows instead of `--radius`, `--shadow`. Normalise.
- [x] **D4. No reduced motion.** The toast, alert, modal, drawer and profile card animations ignore `prefers-reduced-motion`.
- [x] **D5. Font is named but not loaded.** (Inter removed; system stack kept.) `index.css` asks for `Inter`, but `index.html` has no font link, so Windows uses Segoe UI. Add the font or drop the name.
- [x] **D6. Two `!important` rules.** `App.css` lines 2972 and 3000. Remove them and fix the cause.
- [x] **D7. Examples page is live.** (Route and menu item only in dev.) `/examples` is in `App.jsx` and in the sidebar for every user. Put it behind a dev flag.

## P5 — UX polish

- [x] **E1. Plain empty and loading states.** Tables show "Loading..." and "No records found" as text only. Add a small skeleton and an empty state with a next action.
- [x] **E2. Buttons have no spinner.** Only the label changes ("Signing in..."). A small spinner reads better.
- [x] **E3. Sidebar footer repeats the topbar user.** Name, role and branch show in both places.
- [x] **E4. Charts are thin.** Bar chart has no grid or axis; labels cut off. Legends use 12px text. Check contrast of the 8 chart colors on white.
- [x] **E5. No page titles.** The browser tab always shows "Samriddhi Co-operative Society". Set `document.title` per route.
- [x] **E6. Print only covers the member statement.** Reports do not have print styles.
- [x] **E7. Mobile topbar.** Under 640px the brand, divider and user name hide. Check that the society name and branch still fit and read well.

## Notes

- Build check used for the review: `cd app-front && npx vite build` (passes).
- No visual check was done in a browser for this list. Items about spacing and overlap need a look at wide and narrow widths.
