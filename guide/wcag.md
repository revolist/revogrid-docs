---
description: RevoGrid Core accessibility guidance, a version-pinned keyboard and ARIA test fixture, and the scope and limits of its verification.
---

# Accessibility in Data Grids

RevoGrid Core provides keyboard navigation, screen-reader-oriented grid semantics, visible cell focus, and configurable sizing and themes. These features help applications implement accessible grid workflows. This guide describes tested component behavior, not a WCAG conformance assessment or a statement of compliance with accessibility laws.

## Accessibility guidance

WCAG 2.1 Level AA is a design target. When evaluating your complete page, use the [WCAG criteria](https://www.w3.org/TR/WCAG22/) applicable to your project, and evaluate your own data, theme, templates, editors, and enabled plugins. See the [Core accessibility reference](https://github.com/revolist/revogrid/blob/v4.35.0/ACCESSIBILITY.md) for implementation details and an integration checklist.

Give each grid a meaningful accessible name with `aria-label` or `aria-labelledby`. Provide clear column headers and document how to enter and leave the grid. Test how your chosen browser and assistive technology handle virtualized rows, custom templates, and editing.

## Keyboard navigation

Once a cell has focus:

- **Arrow keys** move between cells. **Tab** and **Shift+Tab** navigate forward and backward within the grid.
- **Ctrl+Arrow** on Windows/Linux or **Cmd+Arrow** on macOS moves the logical selection to an edge. Verify that browser focus follows for offscreen destinations.
- **Enter** opens the built-in text editor for an editable cell. **Enter** in the editor commits. **Escape** cancels the value. Verify where focus lands after closing the editor.
- With range selection enabled, use **Shift+Arrow** to extend the selection or **Ctrl/Cmd+A** to select all cells. Clipboard shortcuts require clipboard support to be enabled.

See the [keyboard shortcuts reference](/guide/keyboard) and the [Pro next-row focus example](./wcag.next-focus.pro). Test a discoverable keyboard route into and out of the grid in your application rather than assuming ordinary page Tab behavior once a cell has focus.

## RevoGrid Core 4.35.0 verification

Tested the **published npm build**, not an unreleased Core branch: `@revolist/revogrid@4.35.0`, vanilla JavaScript, the default theme, accessibility and cell focus enabled, 60 virtualized data rows plus a header, two text columns, the built-in editor, and no wrappers or Pro plugins. Playback was automated with Playwright 1.62.1 on Debian 13 Linux, viewport 1280 × 800 at default zoom. These results do not cover assistive technology speech, custom configurations, or every browser and operating system.

| Check | Chromium 158.0.8127.0 | WebKit 26.5 |
| --- | --- | --- |
| Named treegrid, row/header/cell roles and logical counts and indices | Pass | Pass |
| Tab from the preceding button to the named grid and onward to the following button, without entering a cell | Pass | Pass |
| Enter on the named grid puts keyboard focus in the first data cell | **Gap:** focus stays on the grid entry | **Gap:** focus stays on the grid entry |
| Arrow and Tab cell navigation, and repeated Down across the virtual viewport, **after clicking the first cell** | Pass | Pass |
| Built-in editor commits with Enter and focuses the same column in the next row | Pass | Pass |
| Built-in editor cancels with Escape and keeps the previous value | Pass | Pass |
| Escape restores focus to the edited cell | **Gap:** focus moves to the page body | **Gap:** focus moves to the page body |
| Ctrl+Down from Person 31 moves browser focus to the offscreen last row | **Gap:** logical focus and scrolling move, but browser focus does not reach Person 60 | **Gap:** logical focus and scrolling move, but browser focus does not reach Person 60 |

Role checks used Playwright ARIA snapshots and DOM assertions. Chromium's accessibility tree was also checked for the named grid and the last row's rendered cell. This is not a substitute for listening to screen-reader announcements.

### Reproduce the checks

Create a clean folder and save this fixture as `core-a11y-4.35.0.html`. Run the following in that folder, then open `http://localhost:8211/core-a11y-4.35.0.html`.

```sh
npm init -y
npm install --save-exact @revolist/revogrid@4.35.0
python3 -m http.server 8211 --bind localhost
```

<<< ./wcag-fixtures/core-a11y-4.35.0.html

1. Reload. From **Before grid**, Tab past the attribution link to the **People** grid. Press Enter. Record whether focus reaches **Person 1**. Tab forward without entering a cell and verify that **After grid** is reachable.
2. Click **Person 1** if needed so the remaining checks are independent of keyboard entry. Press Right/Left and Tab/Shift+Tab to move between **Person 1** and **Porto**. Inspect the first cell's one-based row and column indices (2 and 1; the header is row 1).
3. From **Person 1**, press Down one row at a time until **Person 30**. Check that the viewport follows, the active cell is **Person 30**, and its logical ARIA row index is 31.
4. Press Enter on **Person 30**, replace it with **Sofia**, and press Enter again. Verify the saved value and focus on **Person 31**. Reopen **Sofia**, type another value, press Escape, and check both the preserved value and the active element.
5. Focus **Person 31** and use Ctrl+Down on Windows/Linux or Cmd+Down on macOS. Check that **Person 60** becomes visible and compare visual/logical selection with actual browser focus. The jump in the table above was tested on Linux.

### Manual screen-reader checks

| Setup | Result |
| --- | --- |
| NVDA with Chrome on Windows | Not run |
| VoiceOver with Safari on macOS | Not run |

Run the fixture on the respective desktop with the screen reader enabled. Enable full keyboard navigation, including Safari's option to use Tab to highlight each item on a webpage; interact with the grid or switch from reading/browse mode to the usual grid interaction mode when required. For each setup, record the OS, browser and assistive technology versions, mode, exact keystrokes, and what was announced. Check the grid name, row/column and current value announcements, crossing the virtual boundary, edit commit and cancellation, and focus recovery. Record keyboard entry separately; if it fails, do not count a pointer-assisted start as an entry pass.

### Verify your integration

Core regression tests cover [ARIA and pinned-row indices](https://github.com/revolist/revogrid/blob/v4.35.0/e2e/accessibility.spec.ts), [keyboard navigation](https://github.com/revolist/revogrid/blob/v4.35.0/e2e/navigation.spec.ts), [editing](https://github.com/revolist/revogrid/blob/v4.35.0/e2e/editing.spec.ts), and [themes](https://github.com/revolist/revogrid/blob/v4.35.0/e2e/theme.spec.ts). Those tests, the fixture above, and an assessment of your app are separate scopes. Check zoom, text spacing, contrast, forced colors, and non-drag alternatives independently. Use sizing options such as `rowSize`, column widths, and theme typography to support readable content, and verify that pinned regions and editors stay reachable.
