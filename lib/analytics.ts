export const ANALYTICS_CHOICE_KEY = "immrsv-analytics-choice";

const reportingHosts = new Set([
  "immrsv-exp.vercel.app",
  "immrsv-exp.com",
  "www.immrsv-exp.com",
]);

export function analyticsEnabled(measurementId: string, hostname: string) {
  return /^G-[A-Z0-9]+$/.test(measurementId) && reportingHosts.has(hostname);
}

export function publicPagePath(pathname: string) {
  return pathname === "/" || /^\/work\/[a-z0-9-]+\/?$/.test(pathname);
}

// Query strings, fragments, and outside referring-page paths can contain PII.
export function reportingUrl(value: string, originOnly = false) {
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol)) return "";
    return originOnly ? url.origin : `${url.origin}${url.pathname}`;
  } catch {
    return "";
  }
}
