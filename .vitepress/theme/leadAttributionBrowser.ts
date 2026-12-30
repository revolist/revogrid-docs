import { firstAcquisitionContext } from './acquisitionContext';
import { hasAnalyticsConsent } from './analyticsConsent';
import { createLeadAttribution, type InquiryOrigin } from './leadAttribution';

export function leadAnalyticsAllowed() {
  try {
    return (
      typeof document !== 'undefined' && hasAnalyticsConsent(document.cookie)
    );
  } catch {
    // Sandboxed/blocked cookie access is never permission to track.
    return false;
  }
}

// A bounded wait avoids trapping users in the disabled pending dialog. Use
// AbortController directly for browsers without AbortSignal.timeout.
export async function postLeadRequest(endpoint: string, payload: unknown) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(response.statusText || 'Request failed');
  } finally {
    clearTimeout(timeout);
  }
}

export function currentLeadAttribution(
  origin: InquiryOrigin,
  relativePath: string,
) {
  const analyticsConsent = leadAnalyticsAllowed();
  // Reuse the purchase flow's existing consent-gated first context. Do not
  // open a second tracker or read acquisition data without analytics consent.
  let acquisition: unknown;
  if (analyticsConsent && typeof window !== 'undefined') {
    try {
      acquisition = firstAcquisitionContext(window.location, document.referrer);
    } catch {
      // A blocked/malformed store must not prevent a customer inquiry.
    }
  }
  return createLeadAttribution({
    origin,
    relativePath,
    analyticsConsent,
    acquisition,
  });
}
