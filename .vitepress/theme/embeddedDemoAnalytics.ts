import { hasAnalyticsConsent } from './analyticsConsent';
import { trackSiteAnalytics } from './siteAnalytics';

const DOCS_ORIGIN = 'https://rv-grid.com';
const DEMO_ORIGIN = 'https://demo.rv-grid.com';
const CONSENT_TYPE = 'revogrid-demo-widget:analytics-consent';
const ACTION_TYPE = 'revogrid-demo-widget:analytics-action';

type WidgetAction = 'widget_preview_interaction' | 'widget_source_request';
type FollowAction =
  | 'widget_docs_click'
  | 'widget_trial_click'
  | 'widget_pricing_click';

interface FrameOptions {
  getFrame: () => HTMLIFrameElement | undefined;
  getDemo: () => string;
  getOrigin: () => string;
}

const isDemoId = (value: string) => /^[a-z0-9-]{1,60}$/.test(value);

// Only one widget can supply context for a subsequent link activation.
// Reset it, and the deduplication scope, on a new rendered page.
let visitPath = '';
let visitSerial = 0;
let mountedWidgets = 0;
let active: { owner: symbol; demo: string } | undefined;

function updateVisit(target: Window) {
  if (target.location.pathname !== visitPath) {
    visitPath = target.location.pathname;
    visitSerial++;
    active = undefined;
  }
}

export function classifyWidgetFollow(
  href: string,
  currentHref: string,
): FollowAction | undefined {
  try {
    const current = new URL(currentHref);
    const destination = new URL(href, current);
    if (
      destination.origin === current.origin &&
      destination.pathname === current.pathname
    )
      return;
    const path = destination.pathname.replace(/\.html$/, '').replace(/\/$/, '');
    if (destination.origin === DOCS_ORIGIN) {
      if (path === '/trial') return 'widget_trial_click';
      if (path === '/pricing') return 'widget_pricing_click';
      if (/^\/(guide|pro)(?:\/|$)/.test(path)) return 'widget_docs_click';
    }
    if (
      destination.origin === 'https://pro.rv-grid.com' &&
      /^\/(guides|guide|api)(?:\/|$)/.test(path)
    )
      return 'widget_docs_click';
  } catch {
    // Invalid/non-public targets do not qualify.
  }
}

export function installEmbeddedDemoAnalytics(
  options: FrameOptions,
  target: Window = window,
) {
  // A partner/third-party host, alternate portal origin, or local preview
  // never participates in this first-party analytics bridge.
  const owner = Symbol('embedded-demo');
  mountedWidgets++;
  let stopped = false;
  let ready = false;
  let lastConsent = '';
  let lastWindow: Window | null = null;
  let pending:
    | {
        anchor: HTMLAnchorElement;
        demo: string;
        action: FollowAction;
        visit: number;
        sourcePath: string;
      }
    | undefined;

  const getWidget = () => {
    const frame = options.getFrame();
    const demo = options.getDemo();
    try {
      if (
        target.location.origin === DOCS_ORIGIN &&
        new URL(options.getOrigin()).origin === DEMO_ORIGIN &&
        frame?.contentWindow &&
        new URL(frame.src).origin === DEMO_ORIGIN &&
        isDemoId(demo)
      )
        return { demo, window: frame.contentWindow };
    } catch {
      // Ignore a missing or invalid frame source.
    }
  };

  const readConsent = () => {
    const enabled = hasAnalyticsConsent(target.document.cookie);
    if (!enabled) {
      pending = undefined;
      if (active?.owner === owner) active = undefined;
    }
    return enabled;
  };

  const syncConsent = (force = false, enabled = readConsent()) => {
    const widget = getWidget();
    if (!widget || stopped) return;
    const key = `${widget.demo}:${enabled}`;
    if (!force && lastWindow === widget.window && lastConsent === key) return;
    lastWindow = widget.window;
    lastConsent = key;
    widget.window.postMessage(
      {
        source: 'revogrid-docs',
        type: CONSENT_TYPE,
        demo: widget.demo,
        enabled,
      },
      DEMO_ORIGIN,
    );
  };

  // The consent cookie can change in another tab without a CookieYes event
  // in this document. Whenever we observe a change, also update the child.
  const consent = () => {
    const enabled = readConsent();
    syncConsent(false, enabled);
    return enabled;
  };

  const emit = (
    demo: string,
    action: WidgetAction | FollowAction,
    visit = visitSerial,
  ) => {
    if (!consent()) return;
    trackSiteAnalytics(
      'demo_action',
      { demo_id: demo, action_id: action, placement: 'embedded_widget' },
      `embedded_widget:${visit}:${demo}:${action}`,
      target,
    );
  };

  const receive = (event: MessageEvent) => {
    const widget = getWidget();
    const data = event.data;
    if (
      !widget ||
      event.source !== widget.window ||
      event.origin !== DEMO_ORIGIN ||
      !data ||
      typeof data !== 'object' ||
      data.source !== 'revogrid-demos' ||
      data.demo !== widget.demo
    )
      return;

    // Existing resize notifications announce a mounted widget. Respond with
    // consent, but never count a resize or initial load as an interaction.
    if (
      data.type === 'revogrid-demo-widget:resize' &&
      typeof data.height === 'number' &&
      Number.isFinite(data.height)
    ) {
      syncConsent(!ready);
      ready = true;
      return;
    }
    if (
      data.type !== ACTION_TYPE ||
      Object.keys(data).length !== 4 ||
      (data.action !== 'widget_preview_interaction' &&
        data.action !== 'widget_source_request') ||
      !consent()
    )
      return;

    updateVisit(target);
    active = { owner, demo: widget.demo };
    // Never use arbitrary message data, iframe URL, or user input as payload.
    emit(widget.demo, data.action);
  };

  const activatedAnchor = (event: Event) => {
    if (
      !event.isTrusted ||
      !(event.target instanceof Element) ||
      event.target.closest('button')
    )
      return;
    const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
    if (
      !anchor ||
      anchor.getAttribute('aria-disabled') === 'true' ||
      anchor.hasAttribute('download')
    )
      return;
    return anchor;
  };

  const prepareFollow = (event: PointerEvent | KeyboardEvent) => {
    pending = undefined;
    updateVisit(target);
    if (
      'key' in event
        ? event.key !== 'Enter'
        : event.button !== 0 && event.button !== 1
    )
      return;
    const widget = getWidget();
    if (
      !widget ||
      !consent() ||
      active?.owner !== owner ||
      active.demo !== widget.demo
    )
      return;
    const anchor = activatedAnchor(event);
    if (!anchor) return;
    const action = classifyWidgetFollow(anchor.href, target.location.href);
    if (action)
      pending = {
        anchor,
        demo: widget.demo,
        action,
        visit: visitSerial,
        sourcePath: visitPath,
      };
  };

  const follow = (event: MouseEvent) => {
    const prepared = pending;
    pending = undefined;
    if (
      (event.type === 'click' ? event.button !== 0 : event.button !== 1) ||
      !consent()
    )
      return;
    const anchor = activatedAnchor(event);
    if (!anchor) return;
    // VitePress captures internal clicks and may update the URL before this
    // handler. Capture context on the preceding pointer/Enter, but emit only
    // for the matching actual click. This is a link request, not a conversion.
    if (
      prepared?.anchor === anchor &&
      classifyWidgetFollow(anchor.href, DOCS_ORIGIN + prepared.sourcePath) ===
        prepared.action
    ) {
      emit(prepared.demo, prepared.action, prepared.visit);
      return;
    }
    updateVisit(target);
    const widget = getWidget();
    if (!widget || active?.owner !== owner || active.demo !== widget.demo)
      return;
    const action = classifyWidgetFollow(anchor.href, target.location.href);
    if (action) emit(widget.demo, action);
  };

  const cancelFollow = () => {
    pending = undefined;
  };

  const consentChanged = () => syncConsent(true);
  const refreshConsent = () => syncConsent();
  target.addEventListener('message', receive);
  target.document.addEventListener('cookieyes_consent_update', consentChanged);
  target.addEventListener('focus', refreshConsent);
  target.document.addEventListener('visibilitychange', refreshConsent);
  target.addEventListener('pageshow', refreshConsent);
  target.addEventListener('pointerdown', prepareFollow, true);
  target.addEventListener('pointercancel', cancelFollow, true);
  target.addEventListener('keydown', prepareFollow, true);
  target.addEventListener('click', follow, true);
  target.addEventListener('auxclick', follow, true);
  syncConsent();

  return {
    onLoad() {
      ready = false;
      syncConsent(true);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      mountedWidgets--;
      if (mountedWidgets === 0) {
        visitPath = '';
        active = undefined;
      }
      const widget = getWidget();
      if (widget) {
        widget.window.postMessage(
          {
            source: 'revogrid-docs',
            type: CONSENT_TYPE,
            demo: widget.demo,
            enabled: false,
          },
          DEMO_ORIGIN,
        );
      }
      if (active?.owner === owner) active = undefined;
      target.removeEventListener('message', receive);
      target.document.removeEventListener(
        'cookieyes_consent_update',
        consentChanged,
      );
      target.removeEventListener('focus', refreshConsent);
      target.document.removeEventListener('visibilitychange', refreshConsent);
      target.removeEventListener('pageshow', refreshConsent);
      pending = undefined;
      target.removeEventListener('pointerdown', prepareFollow, true);
      target.removeEventListener('pointercancel', cancelFollow, true);
      target.removeEventListener('keydown', prepareFollow, true);
      target.removeEventListener('click', follow, true);
      target.removeEventListener('auxclick', follow, true);
    },
  };
}
