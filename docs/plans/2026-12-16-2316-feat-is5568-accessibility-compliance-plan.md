---
title: IS 5568 Accessibility Compliance - Plan
type: feat
date: 2026-12-16
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
---

# IS 5568 Accessibility Compliance - Plan

## Goal Capsule

- **Objective:** Every public page of c-g1.com passes the IS 5568 / WCAG 2.0 AA checklist (Israeli accessibility regulations 2013, reg. 35) with no "לא תקין" items. Screen-reader and keyboard users can use the whole ordering flow. Sighted mouse users see the same site as before, apart from the four visible changes the owner approved.
- **Means:** Targeted fixes in the existing React 17 / MUI 5 components. No new dependencies (KTD1).
- **Authority:** The Product Contract requirements (R-IDs) govern behavior. KTDs govern mechanism. Units only add file-local detail.
- **Stop conditions:** Stop and report if a fix cannot be done without a visible change that R19 does not cover, or if a fix needs a dependency upgrade.
- **Execution profile:** U1–U8 touch disjoint files and can run in parallel. Each one is small enough for a Sonnet subagent.
- **Who finishes:** `ce-work` implements and verifies. The LFG pipeline reviews, commits, and opens the PR.

---

## Product Contract

### Summary

Fix the five criteria the audit marked "לא תקין" (1.3.1, 2.2.2, 2.4.1, 3.1.2, 3.3.1/3.3.3) and the auditor's recommendations (2.4.2, 2.4.3, 2.4.6, 2.4.10, 3.2.1, 3.3.2, 4.1.2). Then update the accessibility statement page to describe the new state.

### Problem Frame

Israeli law requires a business site like c-g1.com to meet IS 5568 at level AA. An audit of eight pages (home, weekend menu, product, checkout, about, contact, accessibility statement, privacy) found failures in shared parts of the site, mainly the header, plus page-specific ones. Most of these block screen-reader or keyboard users outright. One example: with no skip link, a keyboard user has to tab through the whole header on every page. Others create legal exposure, like animation that cannot be stopped and English labels the screen reader reads aloud in a Hebrew voice.

### Requirements

**Shared layout (all pages)**

- R1. The desktop main nav (בית / התפריט / עלינו / צור קשר) is a `<ul>`/`<li>` list inside its `<nav>`, and it looks pixel-identical to today.
- R2. A "דלג לתוכן" link is the first focusable element on every page. It is hidden until it receives keyboard focus, and activating it moves focus to the main content.
- R3. After an in-app route change, focus moves to the new page's `<h1>` (or to the main content when the page has no `<h1>`), so screen readers announce the new page. Mouse users see no new focus ring.
- R4. The cart popover is exposed as a modal dialog (`role="dialog"`, `aria-modal="true"`) labelled by its "העגלה" title. The title is a real heading element styled exactly as now. The header cart button declares `aria-haspopup="dialog"`.
- R5. Every page's `<title>` is Hebrew, in the form "קייטרינג גבאי - <שם העמוד>".

**Home page**

- R6. The hero's floating tiles, steam and background blobs stop on their own 5 seconds after the page loads.
- R7. A small pause/play toggle sits in the bottom-right corner of the hero section. It stops all hero animation, or restarts it. Its accessible name reflects its state ("עצירת האנימציה" / "הפעלת האנימציה"), and it shows `aria-pressed`.
- R8. Under `prefers-reduced-motion: reduce`, no hero animation runs, including the steam children (today they keep animating). The toggle is not rendered in that mode, since nothing moves and no control is needed.

**Menu page**

- R9. The menu grid is grouped by category, with a visible `<h2>` above each group that names the category. Headings use the site's existing heading look.

**Product page**

- R10. Pressing "הוסף לעגלת הקניות" with no quantity chosen announces the message to screen readers immediately. The button is linked to the quantity hint with `aria-describedby`.
- R11. Changes to the quantity hint or total ("נא לבחור כמות…" ↔ "סה"כ …") are announced politely.

**Checkout**

- R12. The date picker exposes only Hebrew labels: open button, previous/next month, view switch.
- R13. The terms dialog close button and the snackbar close button have Hebrew accessible names.
- R14. The terms checkbox label reads "קראתי ואני מאשר/ת את התקנון".
- R15. The checkout fields carry `autocomplete` tokens: given-name, family-name, email, tel, address-level2 (city), street-address.

**Content pages**

- R16. The Google Map on the about page loads its controls in Hebrew.
- R17. The accessibility coordinator's `mailto:` link on the statement page does not open a new window. The privacy page's Google link announces that it opens in a new window.
- R18. The accessibility statement lists the adjustments this work adds and shows an updated date (16.12.2026).

**Visual constraint**

- R19. The only visible changes are R2's skip link (visible on focus only), R7's toggle, R9's category headings, and R14's label text. Two more follow from the failed 3.1.2 item: the Google Map control text switches to Hebrew (R16), and the checkout date picker's labels do too (R12). Anything else must look identical, at desktop and mobile widths.

### Key Decisions

- **Hero animation gets auto-stop and a toggle together.** (session-settled: user-directed — chosen over a toggle only or an auto-stop only: the owner picked both and placed the toggle in the bottom-right corner of the hero section.) Governs R6, R7.
- **Skip link visible on focus.** (session-settled: user-directed — chosen over relying on landmarks only: IS 5568 auditors expect a visible-on-focus skip link.) Governs R2.
- **Visible category headings on the menu.** (session-settled: user-directed — chosen over visually hidden headings: the owner approved visible headings that match the site's heading style.) Governs R9.
- **New terms label text.** (session-settled: user-directed — chosen over keeping "תקנון": a clearer label for 2.4.6.) Governs R14.
- **No other visual changes.** (session-settled: user-directed — chosen over freely restyling: the owner must approve any visible change first.) Governs R19.

### Scope Boundaries

- 3.3.4 (error prevention for the order submission): no change. The form already validates every field and lets the user correct errors before sending, which satisfies the "Checked" option of 3.3.4. A confirmation dialog would be a visible change the owner has not approved.
- "פלאפון נוסף" stays required. That is a business decision, recorded here for the owner.
- Contact page emojis are already `aria-hidden="true"` in the code, so no change is needed. The audit's 1.1.1 note on them is already met.
- The PDF menu pages (`/menu/tishray` and the holiday lock screen) show the menu as page images, with alt text such as "תפריט X — עמוד N מתוך M" and no text version of dishes and prices. Giving them a text alternative needs content from the owner, so it is out of this change and recorded for the owner to decide.
- The admin pages (`/adminPage`, `/login`) are out of scope. They were not audited and the public does not use them.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **No new dependencies.** `@mui/x-date-pickers` 6.20.2 already ships the `heIL` locale, `google-map-react` accepts a `language` bootstrap key, and `@reach/visually-hidden` is installed. Upgrades are out of scope.
- KTD2. **The skip link targets a wrapper in `App.js`.** The link points at the `<div className="App">` wrapper, which gets an id (e.g. `main-content`) and `tabIndex={-1}`, not at each page's `<main>`. Every route renders inside that wrapper, including pages without a `<main>` such as TishrayMenu, so one target serves all of them. The PDF-menu lock screen is the exception: `SiteLockGate` renders `PdfMenuLock` in place of the whole app tree. That screen has no header or other repeated block, so 2.4.1 does not apply there and it gets no skip link. Activation uses an `onClick` that focuses the target and prevents the default hash navigation, so react-router history is untouched.
- KTD3. **Route-change focus goes to the first `<h1>` inside the App wrapper.** A small component inside the router watches `location.pathname`, skips the first render, and then focuses that `<h1>` (given `tabIndex=-1`). It falls back to the wrapper. Pages load data asynchronously (Menu is `react-loadable`), so it retries briefly (a few animation frames or about 1s) until an `<h1>` appears, then gives up and uses the fallback. Changes to the query string alone, such as menu search, do not move focus. Focus also does not move when `document.activeElement` is an editable field (input, textarea, select, contenteditable), because the header search navigates to `/menu/weekend?q=…` after a 400 ms debounce while the visitor is still typing. Focus is moved with `focus({ preventScroll: true })`, so scroll behavior stays exactly as today. A `:focus:not(:focus-visible) { outline: none }` rule on those programmatic targets keeps mouse users from seeing a ring.
- KTD4. **Hero pause uses `animation-play-state`, and the class lives in HomePage's JSS.** The hero animations are inline `animation` styles. A paused class on the hero container plus a nested JSS rule with `animation-play-state: paused !important` on `.gbAnim` and every descendant pauses the tiles, blobs and steam without touching the inline styles. Auto-stop is a 5-second timer that sets the paused state. The toggle flips the state. The reduced-motion media query in the same JSS block also covers descendants, which fixes the steam gap. The two steam bars are white and only look faint because their keyframes fade them, so a frozen or un-animated bar would show as a solid white stripe. Give them a class and set `opacity: 0 !important` on them under both the paused class and the reduced-motion query, rather than pausing them. Keeping this in `src/pages/HomePage/HomePage.jsx` avoids touching `src/styles/design.css`, which U1 owns.
- KTD5. **The cart keeps MUI `Menu` and gets dialog semantics.** Use `PaperProps` (`role="dialog"`, `aria-modal`, `aria-labelledby`) and `MenuListProps` with `role="presentation"`. Every child of the `<ul>` is already presentational, so `role="list"` would trip axe `aria-required-children`. Also replace the MenuList's `onKeyDown` through `MenuListProps`. MUI 5.18 `Menu` calls `onClose(event, 'tabKeyDown')` on every Tab, so without the override the close button, the remove buttons and 'להזמנה' cannot be reached by keyboard. With it, the Popover's focus trap keeps Tab cycling inside the dialog and Esc still closes it. Replace the title `<span>` with an `<h2>` that reuses the `title` class plus `margin: 0` and inherited weight. Swapping to MUI `Drawer` would risk visual drift.
- KTD6. **Date-picker strings come from the `heIL` locale.** Pass `heIL.components.MuiLocalizationProvider.defaultProps.localeText` to the existing `LocalizationProvider` in `src/cmps/Controls/DatePicker.js`. Two invisible fixes are also needed in the same file. First, remove `role="button"`, `tabIndex` and `onKeyDown` from the wrapper `div` and keep its `onClick`: the wrapper nests interactive controls (axe `nested-interactive`) and flattens the Hebrew open-button name. Second, drop the positive `tabIndex={isSelected ? 1 : 0}` override on `PickersDay`.
- KTD7. **Quantity announcements use a live region on the existing hint row plus a page-level alert.** Each `PriceFor*` component's total row becomes `aria-live="polite"`. That total row also carries the stable `hintId` passed in from `ProductPreview`. It exists in every state, whereas the hint spans render conditionally. `ProductPreview` puts `aria-describedby` on the add button and, on a click with no quantity, writes the message into a visually hidden `role="alert"` node. The existing snackbar dispatch stays.
- KTD8. **Shared screen-reader-only and skip-link CSS goes in `src/styles/design.css`.** Add a global `.gb-sr-only` class there. Existing per-component `srOnly` JSS classes stay as they are, since refactoring them is out of scope.

### Assumptions

- The hero section the owner pointed at (`jss538 gbFade` in the live DOM) is the `<section className={`${classes.heroSection} gbFade`}>` in `src/pages/HomePage/HomePage.jsx`. Its positioned inner box is `classes.hero`, which is where the toggle is anchored.
- Category heading text comes from the category name products already carry (`p.Category`). Groups follow the order of the category chips (the `categories` memo in `src/pages/Menu/Menu.jsx`, built by `categoriesPresent`). When one category chip is active, the single group still shows its heading.
- The page title for the 404 page is "קייטרינג גבאי - העמוד לא נמצא" and for NotEnable "קייטרינג גבאי - התפריט אינו זמין".

### Sequencing

U1–U8 have no dependencies between them and touch disjoint files, so they can run in parallel. Verification (Verification Contract) runs after all of them land.

---

## Implementation Units

### U1. Skip link, main-content target, and route-change focus

- **Goal:** Give every page a skip link and announce in-app page changes.
- **Requirements:** R2, R3
- **Dependencies:** none
- **Files:**
  - `src/App.js` (modify: render the skip link and focus manager, give the `App` wrapper its id and `tabIndex`)
  - `src/cmps/SkipLink/SkipLink.jsx` (create)
  - `src/cmps/RouteFocus/RouteFocus.jsx` (create)
  - `src/styles/design.css` (modify: `.gb-sr-only`, skip-link styles, focus-ring suppression for programmatic targets)
  - `src/cmps/SkipLink/__tests__/SkipLink.test.js` (create)
  - `src/cmps/RouteFocus/__tests__/RouteFocus.test.js` (create)
- **Approach:**
  1. Render `SkipLink` as the first child inside `SiteLockGate`, before `AppHeader`, so it comes first in the tab order.
  2. Style the skip link off-screen by default. On `:focus` it appears in the top-right corner (RTL start) in the site's existing button colours (`colors.greenDeep` background, white text, `radii` rounding, and an outline that meets 3:1). It uses `position: fixed` with a `zIndex` above the sticky header's 50 (e.g. 100), so the focused link is never painted behind the header.
  3. Mechanism per KTD2 and KTD3. Add `.gb-sr-only` per KTD8.
- **Patterns to follow:** `colors` and `radii` from `src/styles/designTokens`. The `srOnly` JSS in `src/pages/Menu/Menu.jsx` for the visually hidden recipe.
- **Test scenarios:**
  - Rendering `SkipLink` gives a link named "דלג לתוכן" that is the first focusable element.
  - Clicking the skip link focuses the element with the target id, and `history.length` / location stays unchanged.
  - With an `<h1>` in the target, `RouteFocus` focuses it after a `MemoryRouter` navigation from `/` to `/about`.
  - `RouteFocus` does not move focus on the initial render.
  - With no `<h1>`, focus falls back to the wrapper after the retry window.
  - A change to the search query alone does not move focus.
  - Navigating from `/` to `/menu/weekend?q=xx` while a text input has focus leaves focus in that input.
  - `RouteFocus` focuses with `preventScroll: true`, so the scroll position is unchanged.
- **Verification:** In the production build, Tab from page load shows the skip link fully visible over the header at 1280px and 390px, and Enter moves focus to the content. Clicking a nav link puts focus on the new page's heading with no visible ring after a mouse click.

### U2. Header nav as a list, cart button popup type

- **Goal:** Make the desktop nav semantic (1.3.1) with no visual change.
- **Requirements:** R1, R4 (the button part)
- **Dependencies:** none
- **Files:**
  - `src/cmps/AppHeader/AppHeader.jsx` (modify)
- **Approach:**
  1. Inside the existing `<nav>`, wrap the `NavLink`s in a `<ul>`/`<li>`.
  2. Move the flex/gap styling (`navLinks`) onto the `<ul>`. Do not use `display: contents`, which drops the list from the accessibility tree in older Safari/VoiceOver. Reset `list-style`, `margin` and `padding` so the layout stays identical. The `gb-navlinks` hide rule at ≤900px must still hide the nav.
  3. Change the cart button's `aria-haspopup` from `"true"` to `"dialog"`. The mobile nav already uses `<ul>`/`<li>`, so it stays as is.
- **Patterns to follow:** `mobileList` styles in the same file.
- **Test expectation:** none -- markup and styling only. Proven by the visual and DOM check in the Verification Contract.
- **Verification:** At 1280px the header screenshot matches the one before the change. The DOM shows `nav > ul > li > a` × 4.

### U3. Cart popover as a modal dialog

- **Goal:** Expose the cart as a labelled dialog with a heading (4.1.2).
- **Requirements:** R4
- **Dependencies:** none
- **Files:**
  - `src/cmps/Cart/Cart.jsx` (modify)
  - `src/cmps/Cart/__tests__/Cart.test.js` (create)
- **Approach:** Per KTD5. Give the title heading a stable id (e.g. `gb-cart-title`) and reference it from `aria-labelledby`. The list items keep their current roles.
- **Patterns to follow:** existing `classes.title`.
- **Test scenarios:**
  - With `anchorEl` set and one cart item, the paper has `role="dialog"`, `aria-modal="true"`, and an accessible name of "העגלה".
  - The title renders as a heading at level 2.
  - The `<ul>` has `role="presentation"` (no `menu` or `list` role).
  - Pressing Tab inside the open cart does not call `setAnchorEl(null)`, so the cart stays open.
  - The empty cart still renders "אין מוצרים בעגלה" inside the dialog.
- **Execution note:** `cartService` and `eventBus` will probably need mocks. Check how `src/services/__tests__/orderDates.test.js` sets up mocks.
- **Verification:** The cart looks identical. VoiceOver/axe reports a dialog named "העגלה". With the cart open, axe has no serious or critical violations, and Tab reaches the close button, each remove button and 'להזמנה'.

### U4. Hero animation auto-stop and pause/play toggle

- **Goal:** Satisfy 2.2.2 with the owner's chosen behavior.
- **Requirements:** R6, R7, R8
- **Dependencies:** none
- **Files:**
  - `src/pages/HomePage/HomePage.jsx` (modify)
  - `src/pages/HomePage/__tests__/HeroMotion.test.js` (create)
- **Approach:**
  1. Mechanism per KTD4. State starts as playing, or paused when `matchMedia('(prefers-reduced-motion: reduce)')` matches. A 5-second timeout started on mount sets it to paused. It is cleared on unmount and by any toggle click, so a user's choice is never overridden. Under reduced motion the toggle is not rendered (R8).
  2. The toggle is a `<button type="button">`, about 36px visually with a 44×44 hit area, absolutely positioned at `bottom`/`right` ≈16px inside `classes.hero`, above the blobs and tiles (`zIndex`).
  3. Toggle styling: translucent white background with the `colors.text` icon, matching the hero's soft palette. Pause (two bars) / play (triangle) icons are inline SVG with `aria-hidden`. Focus-visible outline as in the existing `ctaPrimary` style.
  4. `.gb-float` tiles are hidden at ≤820px. Check that the toggle and its 44×44 hit area do not overlap `heroContent` (the CTA row and `heroFacts`) at 360px, 390px and 820px, or the bottom-right tile (`bottom: 56, right: 128`) above 820px. Adjust only the toggle's offset if they do.
  5. Extracting the toggle and its state into a small hook or component inside the HomePage folder is fine if it makes the test easier.
- **Patterns to follow:** the hit-area helper (`hitArea()`) and focus-visible styles already used in `src/cmps/AppHeader/AppHeader.jsx`.
- **Test scenarios:**
  - On mount (fake timers), the hero is not paused and the toggle is named "עצירת האנימציה" with `aria-pressed="false"`.
  - After advancing 5000 ms, the hero carries the paused class and the toggle is named "הפעלת האנימציה".
  - Clicking the toggle while paused removes the paused class, and the auto-stop does not fire again.
  - With a `matchMedia` mock that reports reduced motion, the hero starts paused and no toggle is rendered.
  - Clicking the toggle at 2 s, then advancing to 6 s, leaves the state the user chose (the auto-stop was cancelled).
  - In the paused state, the steam elements carry the class that hides them.
  - Unmounting before 5 s clears the timer with no state update warning.
- **Verification:** In the browser the bubbles stop after about 5 s. The toggle in the bottom-right restarts and stops them, and it is reachable by Tab.

### U5. Hebrew titles, Hebrew map, statement and privacy links

- **Goal:** Close 3.1.2 and 2.4.2 on titles and the map, the 3.2.1 recommendations, and the statement update.
- **Requirements:** R5, R16, R17, R18
- **Dependencies:** none
- **Files:**
  - `src/pages/Contact/Contact.jsx` (title → "קייטרינג גבאי - צור קשר")
  - `src/pages/About/About.jsx` (title → "קייטרינג גבאי - אודות")
  - `src/pages/CheckoutOrder/CheckoutOrder.jsx` (title → "קייטרינג גבאי - סיום הזמנה")
  - `src/pages/NotFound/NotFound.jsx` (title per Assumptions)
  - `src/pages/NotEnable/NotEnable.jsx` (title per Assumptions)
  - `src/pages/AccessibilityAnnouncement/AccessibilityAnnouncement.jsx` (title → "קייטרינג גבאי - הצהרת נגישות", remove `target`/`rel` from the mailto link, statement text)
  - `src/pages/PrivacyPolicy/PrivacyPolicy.jsx` (new-window notice on the Google link)
  - `src/cmps/GoogleMaps/GoogleMaps.jsx` (`language: 'he', region: 'IL'` in `bootstrapURLKeys`)
- **Approach:**
  1. In the statement, add bullets to the existing lists: a skip link, stopping animation, Hebrew labels on interactive controls, page-change announcements, and form fields with autofill.
  2. Replace "אינטרנט אקספלורר (EDGE)" with "מיקרוסופט אדג'".
  3. Change the date line to "21.08.2023" → "16.12.2026". Do not touch the WEB-A copyright line or the coordinator details.
  4. On the privacy page, the notice is a `.gb-sr-only` span "(נפתח בחלון חדש)" inside the link. The class comes from U1. If U1 has not landed, use an inline visually hidden style or `@reach/visually-hidden`, which needs no CSS.
- **Patterns to follow:** existing `<Helmet><title>` usage in `src/pages/PrivacyPolicy/PrivacyPolicy.jsx`.
- **Test expectation:** none -- static strings and attributes. Proven by the grep and browser checks in the Verification Contract.
- **Verification:** `rg "Catering Gabay" src` returns nothing outside `src/pages/AdminPage`, `src/pages/LoginPage` and code comments. The map controls render in Hebrew.

### U6. Checkout form: Hebrew picker, labels, autocomplete

- **Goal:** Close the 3.1.2 checkout failure and the 2.4.6 / 3.3.2 / 4.1.2 recommendations on the form.
- **Requirements:** R12, R13, R14, R15
- **Dependencies:** none
- **Files:**
  - `src/cmps/Controls/DatePicker.js` (heIL `localeText`, wrapper role/tabIndex removal and `PickersDay` tabIndex fix per KTD6)
  - `src/cmps/Controls/Checkbox.js` (new default label text, or a prop for it)
  - `src/cmps/UserDetailsForm/UserDetailsForm.jsx` (Hebrew dialog close label, `autoComplete` props)
  - `src/cmps/Snackbar/Snackbar.jsx` (close label → "סגירת ההודעה")
  - `src/cmps/Controls/__tests__/DatePicker.test.js` (extend)
  - `src/cmps/Controls/__tests__/Checkbox.test.js` (create)
- **Approach:**
  1. Find every caller of `src/cmps/Controls/Checkbox.js`. If an admin caller depends on the "תקנון" default, add a `termsLabel`-style prop and pass the new text only from `UserDetailsForm`. Otherwise change the default text.
  2. The label keeps its current style (`fontWeight: 600`). It may wrap onto two lines on narrow screens, which is acceptable under R14.
  3. Pass `autoComplete` through the existing `...other` spread in `src/cmps/Controls/Input.js`: firstName → `given-name`, lastName → `family-name`, email → `email`, mobile → `tel`, mobileTow → `tel`, city → `address-level2`, street → `street-address`, idPersonal → `off`.
- **Test scenarios:**
  - The DatePicker renders an open button whose accessible name starts with "בחירת תאריך", exposed as its own button (the wrapper has no `role="button"`).
  - The existing DatePicker test that clicks the wrapper still opens the picker.
  - Opening the calendar shows "חודש קודם" / "חודש הבא" buttons.
  - The checkbox renders a checkbox whose accessible name is "קראתי ואני מאשר/ת את התקנון".
  - Toggling the checkbox calls `onChange` with `{ target: { name, value: true } }`, so the existing behavior is kept.
- **Verification:** The checkout page in the browser has no English accessible names (axe, or an a11y-tree scan for `Choose date|Previous month|Next month|close`).

### U7. Product page quantity announcements

- **Goal:** Close 3.3.1 / 3.3.3 on the product page.
- **Requirements:** R10, R11
- **Dependencies:** none
- **Files:**
  - `src/pages/ProductPreview/ProductPreview.jsx` (modify)
  - `src/cmps/PriceForUnit/PriceForUnit.jsx` (modify)
  - `src/cmps/PriceForBox/PriceForBox.jsx` (modify)
  - `src/cmps/PriceForWeight/PriceForWeight.jsx` (modify)
  - `src/pages/ProductPreview/__tests__/AddToCartAnnounce.test.js` (create)
- **Approach:**
  1. Mechanism per KTD7. Each `PriceFor*` accepts an optional `hintId` prop and puts it on the total row (`id` plus `aria-live="polite"`), per KTD7. `ProductPreview` passes the same id and sets `aria-describedby` on the add button.
  2. In `addToCart`'s no-quantity branch, set an alert message state that renders inside a visually hidden `role="alert"` element. Clear it, then set it again on repeat clicks so the message is re-announced.
  3. The `PriceFor*` components are also used by `src/cmps/design/QuickAddModal`. The new prop is optional, so that usage is unaffected.
- **Test scenarios:**
  - On a product page with zero quantity, clicking "הוסף לעגלת הקניות" makes a `role="alert"` with the quantity message appear.
  - The add button's `aria-describedby` resolves to the total row, whose text is the visible hint while no quantity is chosen.
  - After choosing a quantity, the hint row text changes to the total and the row keeps `aria-live="polite"`.
  - `PriceForUnit` without `hintId` renders as before, with no `id` attribute.
- **Execution note:** `ProductPreview` reads redux and the router. A focused test of the `PriceFor*` prop contract plus a light `ProductPreview` render with a mocked store is acceptable if the full page is heavy to mount.
- **Verification:** VoiceOver announces the message on the click. No visual change.

### U8. Menu category headings

- **Goal:** Add visible per-category `<h2>` headings to the menu grid (2.4.10).
- **Requirements:** R9
- **Dependencies:** none
- **Files:**
  - `src/pages/Menu/Menu.jsx` (modify)
  - `src/pages/Menu/__tests__/groupByCategory.test.js` (create)
- **Approach:**
  1. Derive groups from `visible` in chip order (the existing `categories` memo). Render each group as a `<section aria-labelledby>` with an `<h2>` and its own `gb-grid4` grid.
  2. Heading style: `fonts.display`, about 26px desktop / 22px mobile, `colors.text`, `fontWeight: 400`, margin to match the spacing between the existing chips and grid. This mirrors the page title style at a smaller size.
  3. Keep `showCat` on cards unchanged. Products with no category fall into a final "מנות נוספות" group.
  4. The polite result-count region stays.
  5. Pull the grouping into a pure helper so it can be tested.
- **Patterns to follow:** `classes.title` in the same file. `categoriesPresent` from the existing services.
- **Test scenarios:**
  - Given products in categories A, B, A, the grouping returns [A: 2, B: 1] in chip order.
  - A product with no category lands in the trailing group.
  - An empty input returns no groups.
  - A search result that matches only category B returns only group B.
- **Verification:** `/menu/weekend` shows a heading above each category block. The VoiceOver rotor lists the H1 plus one H2 per category.

---

## Verification Contract

| Gate | Command / method | Applies to |
|---|---|---|
| Unit tests | `CI=true npm test -- --watchAll=false` | U1, U3, U4, U6, U7, U8 |
| Production build | `npm run build` (must succeed with no new warnings in the touched files) | all |
| Visual parity | Serve `build/` locally (e.g. `npx serve -s build`) and compare header, cart, checkout and home at 1280px and 390px against the live site | R19 |
| Browser a11y | In the served build, run axe-core (inject `axe.min.js` from `node_modules/axe-core`) on `/`, `/menu/weekend`, a `/product/:id`, `/checkout` (add one product to the cart first, or the form does not render), `/about`, `/contact`, `/AccessibilityAnnouncement`, `/privacy`, plus with the cart open and with the menu's quick-add modal open. Zero serious or critical violations. If a pre-existing violation the plan does not name shows up, fix it when the fix is invisible; otherwise record it as a residual, without stopping. | all |
| Keyboard pass | Tab from load: skip link first, hero toggle reachable, cart opens as a dialog, Tab cycles through its buttons without closing it, and Esc closes it. Typing in the header search on `/about` keeps focus in the search box after it navigates. | R2, R3, R4, R7 |
| Title check | `rg "Catering Gabay" src` returns no public-page titles | R5 |

`npm start` renders blank on `main` because of a pre-existing HMR issue, so verify UI only through the production build.

## Definition of Done

- Every R-ID is met and verified by its gate above.
- The four approved visible changes appear, and nothing else looks different (R19).
- New tests pass along with the existing suite. The build succeeds.
- No leftover experimental code, unused imports or debugging output in the diff.
