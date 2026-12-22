# eLayout Editor — Developer Handoff Guide

This document is the complete implementation reference for the **eLayout Editor** frontend prototype. The prototype in this archive is preserved **as-is** so you can run it locally and inspect every interaction, state, and visual detail directly.

---

## 1. Quick Start

**Requirements:** Node.js 20+

```bash
npm ci
npm run dev
```

* Opens on `http://localhost:3000`.
* Production build check: `npm run build` (runs `tsc --noEmit && vite build` and outputs to `dist/`).
* All design tokens are also exported in machine-readable format in [`DESIGN_TOKENS.json`](./DESIGN_TOKENS.json).

---

## 2. File Inventory (Active vs. Ignorable)

### Active Application Files
| File | Responsibility |
| --- | --- |
| `src/main.tsx` | Root `App` shell: header, pages sidebar, canvas artboard, floating toolbars, footer, right inspector, and state orchestration. *(See Section 6 for imperative DOM patches inside this file.)* |
| `src/WorkspaceNavigation.tsx` | Far-left collapsible icon rail + hover flyout column + expanded full navigation sidebar with custom scroll thumb. |
| `src/CanvasViewport.tsx` | Zoomable/pannable artboard container with `ResizeObserver` fit-to-viewport scaling and horizontal/vertical mm rulers. |
| `src/FramesLayersTree.tsx` | Hierarchical `Page → Group (Header / Content / Footer) → Frame` tree, visibility/lock toggles, inline rename, reorder (`Bring forward` / `Send backward`), and `Opacity` input inside the 3-dot context menu. |
| `src/PageOptionsMenu.tsx` | Floating 3-dot context menu for rows in the expanded left Pages panel (`Rename page`, `Duplicate page`, `Move earlier` / `Move later`, divider, `Freeze page` / `Unfreeze page`, `Delete page`), including read-only `CHECK OUT THE STORY TO MAKE CHANGES.` state when checked in. |
| `src/DealerHint.tsx` | One-way, field-specific **Dealer Hint** feature: `DealerHintEditor` (`Lightbulb` title icon, `--control` grey when blank with white textarea, logo blue highlight when active, Clear button), `DealerHintTooltip` (portal-rendered read-only logo blue `Lightbulb` popover), and `ArtworkHintOverlay` (fixed-size click-to-open solid logo blue `Lightbulb` badges at the top-right corner of hinted artwork frames, rendered in `CanvasViewport`'s unscaled overlay). |
| `src/TablePopup.tsx` | Floating popover for the **Insert table** tool (table icon next to **Table** title; rows, columns, appearance settings; text-only **Insert table** button). |
| `src/ShapesPopup.tsx` | Floating popover for the **Insert shapes** tool (Lucide `Shapes` icon + **Shapes** title + Rectangle, Ellipse, Polygon, Line, Arrow, Callout). |
| `src/ExportDialog.tsx` | Full multi-step export wizard (Editions list → Format selection → Format options → Preflight acceptance checkboxes → Live progress / Ready state + background export). |
| `src/ImageProperties.tsx` | Inspector panel for image frames (X/Y/W/H/Rot°, Follows above, 3×3 Focal point picker, Replace picture file upload). |
| `src/TypographyControls.tsx` | Inspector typography accordion (typeface, size, color, decoration, lists/indent, alignment, line/letter spacing, link/order). |
| `src/ArrangeIcons.tsx` | Alignment (6 controls) and horizontal/vertical distribution (2 controls) icons for the Arrange accordion. |
| `src/LayoutControls.tsx` | Layout settings popover triggered from the gear icon next to the `Layout` tab (page size presets, W/H, margins, bleed, orientation/rotate). |
| `src/MetadataPanel.tsx` | Slide-over panel for Story metadata (Check in, Release without saving, Archive) and non-persisted `€/mm` price estimate calculator. |
| `src/HistoryPanel.tsx` | Slide-over panel for grouped Change History with "Print editions only" switch and reference cards. |
| `src/EditRightsPanel.tsx` | Slide-over panel for element-level Text/Image & Layout permission switches with thumbnail element picker. |
| `src/style.css` | Primary stylesheet (imports `./colors.css` at line 638). |
| `src/colors.css` | Semantic Light & Dark theme CSS variables. *(Note: lines 79–107 override the earlier palette block at lines 2–51 — use the second block / `DESIGN_TOKENS.json` as source of truth.)* |
| `public/images/automotive-background.png` | Sample artwork image used on the canvas artboard. |
| `vite.config.js` | Vite configuration enabling `@tailwindcss/vite`. |

### Tech Stack
* **Frontend:** React 19 + TypeScript + Vite
* **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with CSS custom properties for design tokens & Light/Dark themes
* **Icons:** Lucide (`lucide-react`)

---

## 3. Design System Summary

Full values are in [`DESIGN_TOKENS.json`](./DESIGN_TOKENS.json).

* **Fonts:**
  * UI & Body: `"Plus Jakarta Sans", Arial, Helvetica, sans-serif` (weights 400, 500, 600, 700)
  * Expanded Navigation Brand: `"Oswald", "Arial Narrow", sans-serif` (19px, weight 400)
  * Numeric Inputs / Measurements: `monospace`
* **Icon Library:** `lucide-react` (default `16px`, stroke width `1.5`; toolbar icons `20px`; Frames & Layers sub-level frame icons `14px`).
  * Key specific icons: `Shapes` (toolbar + Shapes popup header), `Table2` (toolbar + Table popup header — **no icon** inside the "Insert table" button), `MoreHorizontal` (3-dot menu on every layer and group row).
* **Active Light Palette (`.editor-shell`):**
  * Brand: `#1680fb` / Strong: `#0754d8` / Soft tint: `#d6e4fa`
  * Workspace backdrop: `#e9eef5` | Panel: `#ffffff` | Control fill: `#f0f3f7` | Hover: `#e3eaf3` | Selected: `#d5e4fa`
  * Border: `#d8dfe8` | Primary text: `#172438` | Secondary/muted text: `#506078`
  * Navigation rail/sidebar: Background `#1c2733` | Surface `#273746` | Hover `#354b60` | Text `#e5ebf2` | Icon `#b8c5d3`
* **Active Dark Palette (`.editor-shell.dark`):**
  * Workspace backdrop: `#18222c` | Panel: `#1d2935` | Control fill: `#2a3948` | Hover: `#34495b` | Selected: `#294768`
  * Border: `#425466` | Primary text: `#edf3fa` | Secondary/muted text: `#c1cfdd`
  * Navigation: Background `#101820` | Surface `#1b2936` | Hover `#293c4d`
* **Typography Scale (active `:root` overrides at `style.css:681`):**
  * Title: `16px / 22px` | Section: `14px / 20px` | Body: `13px / 20px` | Control: `13px / 19px` | Caption: `12px / 17px` | Overline: `10px / 14px`
  * **Frames & Layers Tree Hierarchy (`style.css:820–843`):**
    * Page row (`.tree-page .tree-name`): `13px / 18px`, weight `600`
    * Group row (`.tree-section .tree-name`): `12px / 18px`, weight `600`
    * Sub-level frame row (`.tree-frame .tree-name`): `10.5px / 15px`, weight `400`, row `min-height: 28px`, icon `14px` at `0.85` opacity.
* **Layout & Breakpoints:**
  * Shell grid: Left Pages rail (`72px` collapsed by default, `200px` expanded) + Fluid Canvas (`minmax(0, 1fr)`) + Right Inspector (`320px`, narrows to `300px` at `max-width: 1350px`).
  * Minimum app container width: `1040px`.

---

## 4. Complete UI States & How to Trigger Them

Use this checklist to verify every designed screen and state in the running prototype:

| Feature / State | How to Trigger in Prototype | Key Design & Behavior Details |
| --- | --- | --- |
| **Page Properties (Default)** | Click empty canvas or a page in the left panel (`selected === -1`) | Shows Page Setup + Columns / Page height subtabs. **Typography, Arrange, and Dealer Hint cards are hidden** in this state. |
| **Dealer Hint (Designer Authoring)** | Click any editable layer on the canvas or in **Frames & Layers** | Shows an optional hint card inside the right-hand inspector with a `Lightbulb` icon (**Add Hint** when empty, **Dealer hint** when populated). Blank cards match the `--control` grey background of **Typography** / **Arrange** with a white text field. When populated, the card highlights in soft logo blue (`--tooltip-surface-active`, `--tooltip-border-active`, `--tooltip-accent`), shows an **Active** indicator, and offers a **Clear** button. Strictly one-way (no replies, threads, resolve states, or comment pins). |
| **Dealer Hint (Read-Only Tooltip)** | Click a logo blue `Lightbulb` badge at the top-right corner of a hinted artwork frame, or hover/click the logo blue `Lightbulb` icon on a hinted layer row (or collapsed group) in **Frames & Layers**, or **Edit Rights** element | Displays a crisp, viewport-clamped read-only popover (`role="tooltip"`) styled with logo blue hint accents. Artwork badges keep a fixed `26px` screen size across all zoom levels. Unhinted layers show **no icon**. Page 1 ships with 3 realistic demo hints: **Title Text Frame**, **Dealer Name Frame**, and **Image 32**. |
| **Text Properties** | Click `AUTO VISION` (`selected === 5`), `Electric driving, redefined.` (`selected === 4`), or `Auto Munich Central` (`selected === 2`) on the canvas | Switches header to *Text Properties* (`TEXT · <FRAME NAME>`), shows X/Y/Width/Height/Rot°, Cap Top/Grows/Follows above checkboxes, Inset mm grid, **Dealer hint** editor, and expands **Typography** + **Arrange** accordions. |
| **Image Properties** | Click top-right image box (`selected === 0`) or canvas background (`selected === 8`) | Switches to *Image Properties* with 3×3 visual **Focal point** grid and **Replace picture…** local upload preview. |
| **Line Properties** | Click the horizontal rule under `AUTO VISION` (`selected === 98`) | Switches to *Line Properties*: geometry, Follows above, Shape stroke color + No stroke toggle, Stroke mm, Start/End markers. Updates the canvas line live. |
| **Table Properties** | Click the sample table at bottom-left of the artboard (`selected === 99`) | Switches to *Table Properties*: Rows/Columns inputs, Add/Remove row & column buttons, disabled stub buttons (Duplicate/Split/Merge), Grid lines, Dashed rules, Padding, Cell text alignment. Updates canvas table live. |
| **Frames & Layers Tab** | Click **Frames & Layers** in the right inspector tab switcher | Shows `Page` → `Header` / `Content` / `Footer` → individual frames. Each row has **Eye** (visibility), **Lock**, and **3-dots (`MoreHorizontal`)** menu. |
| **Layer / Group 3-Dot Context Menu** | Click `…` on any layer, group, or Page row | Opens floating menu with: **Rename frame/group** (turns row label into inline focused input; `Enter` saves, `Escape` cancels), **Bring forward** (disabled on first item), **Send backward** (disabled on last item), divider, and **Opacity** label + text input (`0%–100%`, updates canvas element opacity live). Opens upward for bottom rows to avoid clipping. |
| **Expanded Pages 3-Dot Popup** | Expand left Pages panel (`ChevronLast` toggle) → click `…` on any page row | Opens viewport-clamped `PageOptionsMenu` with: **Rename page** (inline rename input), **Duplicate page**, **Move earlier** (pages 2+), **Move later** (all except last page), divider, **Freeze page / Unfreeze page** (adds subtle `Snowflake` indicator), and destructive red **Delete page** (`var(--status-error)`). Clicking **Check in** in the header switches to read-only mode, displaying `CHECK OUT THE STORY TO MAKE CHANGES.` at the top with all actions disabled. |
| **Insert Table Dropdown** | Click the Table icon (`Table2`) in the left canvas toolbar | Opens `TablePopup`: `Table2` icon to the left of **Table** title, Rows/Columns, Appearance settings, and **Insert table** button (text-only, no icon). |
| **Insert Shapes Dropdown** | Click the Shapes icon (`Shapes`) in the left canvas toolbar | Opens `ShapesPopup`: Lucide `Shapes` icon + **Shapes** header + 6 shape buttons (Rectangle, Ellipse, Polygon, Line, Arrow, Callout). |
| **Insert from Library Modal** | Click the Library icon at the bottom of the left canvas toolbar | Opens centered **Insert media** modal with search input, `YOURS` and `PROJECT` media grids. |
| **Layout Settings Popover** | Click the gear icon (`Settings`) inside the floating `Layout` tab | Opens `LayoutControls`: Page size presets (Custom / Square / A4), W/H mm, Margins (this page), Bleed (whole story), Swap orientation / Rotate CW & CCW. |
| **Preflight Clear → Warnings** | **Automatic 30-second timer** after page load (see footer bottom-left `Preflight` button) | Starts green/clear (`CircleCheck`, disabled). After 30s, switches to amber/blue (`TriangleAlert` + `Info`) and opens the floating Preflight panel with 5 collapsible Warnings, 2 Informations, filter toggle, and "A render will ask you to accept" summary. Auto-hides badge 5 min after closing. |
| **Export Wizard & Progress** | Header **Export** dropdown → choose `Print PDF`, `PNG`, or `JPG` | Opens Editions list (`step === -1`) with format filter pills and "Current version only" toggle → click **New export** to step through: `0` Format → `1` Options (marks/standard for PDF, page scope/quality for PNG/JPG) → `2` Preflight confirmation with single-line, background-free acceptance checkboxes (`Accept stand-in typeface`, `Accept low-resolution images` required before Export is enabled) → `4` Live animated multi-stage progress (with option to **Run in background** and continue editing) → **Ready** completion state with Download button and automatic addition to Editions list. |
| **Slide-Over Workspace Panels** | Floating top tabs: **Metadata**, **History**, **Edit Rights** | Smooth right-hand drawer overlay (`470px` max width). Close via `×` or switching back to **Layout**. |
| **Floating Search** | Circular magnifying-glass button next to the floating top tabs | Expands into a `390px` search/command bar (temporarily hides floating tabs while expanded; `Escape` closes). |
| **Left Workspace Navigation** | Hover icons on far-left dark rail, or click expand chevron | Collapsible icon rail → hover flyout column → full scrollable navigation sidebar with Settings accordion. |
| **Dark Mode & Language** | Header Sun/Moon toggle & `EN` / `DE` dropdown | Toggles `.dark` class on `.editor-shell` and `.app`. Language menu is UI-only in prototype (strings remain English). |

---

## 5. Interaction & Accessibility Conventions

* **Click-outside & `Escape` dismissal:** Every popup, dropdown, popover, context menu, search bar, and modal (`ExportDialog`, `TablePopup`, `ShapesPopup`, `PageOptionsMenu`, `DealerHintTooltip`, `FramesLayersTree` 3-dot menu, `LayoutControls`, Language menu, Export menu, Edit Rights picker) dismisses on `Escape` and outside `pointerdown`.
* **Inline Editing:** Clicking the canvas headline/subtitle/dealer text allows direct `contentEditable` editing in the preview.
* **Custom Controls:** Footer Ruler/Grid toggles, History filter, and Edit Rights permissions use `<input type="checkbox" role="switch">`.

---

## 6. Critical Prototype Caveats (Read Before Implementing)

Because this prototype was built iteratively for design validation, please note these **prototype-only behaviors** that should **not** be copied verbatim into production:

1. **Imperative DOM Patches in `src/main.tsx` (lines 29–69):**
   Several UI elements are injected or modified via `useEffect` + `document.createElement` / `MutationObserver` rather than declarative JSX:
   * **Project status pill** (`line 61`): Replaces `<select aria-label="Project">` with `<button class="project-status-control">Project: Test · ● Checked</button>`.
   * **Floating top tabs** (`line 52`): Clones `.pages > .tabs` into `.floating-tabs` at the top center of the canvas.
   * **Page Setup Columns / Page height subtabs & Top/Bottom fields** (`lines 43–48, 62`): Appends `Top`, `Bottom`, `.columns-note`, `.page-height`, and `.page-subtabs` (`Columns` / `Page height`) into `.inspector section`.
   * **Text Properties panel** (`lines 58–59`): Injects `.text-properties` DOM when `selected === 5` and hides the page setup `<section>`.
   * **Insert Media modal** (`line 53`): Appends `.media-modal` directly to `.app` and binds it to the Library tool button.
   * *Recommendation:* Implement all of these declaratively in your production React/Vue/Blade components while matching the rendered DOM structure and CSS classes from the live preview.

2. **Simulated Timers (Do Not Ship as Real Logic):**
   * **Save Layout auto-cycle (`src/main.tsx:40–42`):** Multiple `setInterval` timers simulate `"Unsaved changes"` (amber) → `"Saved"` (green) → `"Save layout"` every 30s / 120s. In production, drive this state strictly from real dirty/saving/saved document events.
   * **Preflight 30s delay (`src/main.tsx:34–35`):** Triggers mock warnings 30 seconds after load solely to demonstrate both the clear and warning states during reviews. In production, bind to real server/engine preflight results.
   * **Export job simulation (`src/ExportDialog.tsx`):** Stage timings and completion are simulated with `setInterval`/`setTimeout`; replace with real render job polling/WebSockets.

3. **Mocked Backend Placeholders:**
   * Actions displaying a toast (`"requires the document engine"` / `"requires the Laravel backend"` / `"outside this editor preview"`) or saving to `localStorage` (`elayout-draft`) are placeholders for real backend endpoints (Undo/Redo history, Check in / Checkout lock, Table/Shape/Frame creation, Edition downloads, Version restore in `HistoryPanel.tsx` which currently calls `window.alert`, and Command search).
   * `src/colors.css` defines `.editor-shell` twice (lines 2–51 and lines 79–107). **Only the second block (lines 79–107)** is visually active due to CSS cascade order.
