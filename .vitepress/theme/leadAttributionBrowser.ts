import { firstAcquisitionContext } from './acquisitionContext';
import { hasAnalyticsConsent } from './analyticsConsent';
import { createLeadAttribution, type InquiryOrigin } from './leadAttribution';

export const leadAnalyticsAllowed = () =>
  typeof document !== 'undefined' && hasAnalyticsConsent(document.cookie);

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
