# Embedded demo journey

The legacy `DemoWidgetFrame` embeds `https://demo.rv-grid.com/demo.html` on
the first-party docs at `https://rv-grid.com`. This small optional bridge
requires **both** the hosted demos and docs changes. It does not instrument
customer RevoGrid installations or third-party iframe hosts. Existing iframe
height messages remain display metadata only.

- The docs parent checks its own CookieYes analytics consent, the exact child
  origin/window, the configured demo ID and a fixed message schema. It sends a
  boolean consent grant to the trusted demo origin; the child validates the
  actual parent window and exact docs origin. The frame sends no analytic
  action before the grant and never loads a separate analytics client.
- The child reports only two explicit, trusted UI intents. Loading, resizing,
  opening an iframe, hovering, Tab traversal and programmatic clicks do not
  produce an event. No row, cell, typed key, source file, referrer, URL,
  credentials, identity or prompt is read into an event. No extra storage,
  identifier or network request is introduced by this bridge.
- The parent remembers the last engaged widget on its current page. A
  subsequent trusted activation of a recognized documentation, Trial, or
  Pricing link is a **follow-on request**, not a proven visit or conversion.
  Disabled/download controls do not qualify. Only the matching actual click
  after a pointer or keyboard action is emitted, even if the VitePress
  router already started navigation. The parent rereads consent at emission.
  Unmounting the widget, changing pages and withdrawing consent clear the
  applicable context. Cookie changes in other tabs are rechecked on focus,
  visibility/page restoration and subsequent eligible input; the parent
  forwards the updated grant without emitting a passive analytics event. Each
  demo/action emits once per page visit, even after repeated gestures or frame
  reloads.

## Reporting contract

Use the existing regular `demo_action` event (do not mark it a key event).
The payload uses existing `demo_id`, `action_id`, and the local
`placement=embedded_widget` label. The registered GA4 event dimensions
`demo_id` and `action_id` are sufficient; the five action IDs uniquely
identify this bridge. Do not sum alongside generic `feature_interest` or
`demo_trial_click` as additional conversions.

| action_id | Meaning |
| --- | --- |
| `widget_preview_interaction` | First deliberate pointer/keyboard interaction in the visible demo preview, not a confirmed edit. |
| `widget_source_request` | First request to open the source panel (source loading may fail). |
| `widget_docs_click` | Later link activation to first-party docs. |
| `widget_trial_click` | Later link activation to the Trial page. |
| `widget_pricing_click` | Later link activation to Pricing. |

In GA4 Explore, filter Event name to `demo_action` and Evaluation action to
the IDs above. Group by Demo ID and Evaluation action; use distinct users or
sessions and finalized complete periods, not summed event counts. Compare
sessions with a widget interaction/request and a later follow-on action in
the same session. For an actual arrival additionally require a subsequent
matching destination page view; a blocked/canceled click is never an
arrival. Actual installs, checkout and payment remain separately defined
events (e.g. `trial_install_click`, `begin_checkout`, `purchase`).
Use ordered event export if available; do not infer path-level conversion
from aggregate counts.

There is deliberately no passive widget-view event; page visits with a widget
are exposure opportunity, not evidence that the lazy iframe loaded. Multiple
widgets may be on one page; attribution is to the most recently engaged
widget, not causality. This cannot identify cross-device use, denied consent,
blocked tracking, separate browser sessions, arbitrary third-party embed
hosts, iframe-private actions outside the preview, or unobserved visits. It is
not an authorization or billing mechanism: a user can edit the demo source
and no client-side analytics report is cryptographic evidence.

## Rollout and validation

1. Deploy both reviewed changes; without the new consent handshake on both
   sides, the bridge fails closed. No GTM configuration is changed. The demo
   HTML also omits its unconditional noscript GTM iframe because that detail
   entry serves widget URLs; its existing JavaScript widget guard and
   standalone catalog fallback remain.
2. In GTM Preview (not production), use a first-party docs widget with
   denied consent, then grant consent and interact. Confirm one
   `demo_action` with the exact fields above; test repeat actions, a
   source request, then actual docs/Trial/Pricing navigation. Revoke consent
   and confirm no further bridge events. Verify that the existing GTM demo
   tag forwards these parameters and that processed GA4 results expose the
   action IDs before relying on them.
3. No live event sending or GTM/account changes are required for local tests.
   The browser test intercepts all network except the local docs replay
   and synthetic cross-origin protocol peers. Set
   `QA_WIDGET_CHILD_SCRIPT` to a locally compiled version of the hosted
   demo's `widgetAnalytics.ts` to verify both implementations together.

The new bridge does not add direct widget analytics requests. Independently
check hosting/CDN-injected scripts and consent settings; this is not a
claim that the hosted demo has zero third-party network requests.
