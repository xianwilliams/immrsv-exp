"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ANALYTICS_CHOICE_KEY,
  analyticsEnabled,
  publicPagePath,
  reportingUrl,
} from "@/lib/analytics";
import "./site-analytics.css";

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";
type Choice = "granted" | "denied" | null;
type Gtag = (command: string, ...values: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const AnalyticsContext = createContext<(() => void) | null>(null);

export function AnalyticsChoices() {
  const open = useContext(AnalyticsContext);
  if (!open) return null;
  return (
    <button type="button" className="analytics-choices mono" onClick={open}>
      Cookie settings
    </button>
  );
}

function clearAnalyticsCookies() {
  const hostname = window.location.hostname;
  const parts = hostname.split(".");
  const domains = ["", ...parts.map((_, i) => parts.slice(i).join("."))];
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.trim().split("=")[0];
    if (name !== "_ga" && !name.startsWith("_ga_")) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/;${domain ? ` Domain=${domain};` : ""} SameSite=Lax`;
    }
  }
}

export function SiteAnalytics({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);
  const [choice, setChoice] = useState<Choice>(null);
  const [showChoices, setShowChoices] = useState(false);
  const initialized = useRef(false);
  const lastPage = useRef("");
  const trigger = useRef<HTMLElement | null>(null);
  const declineButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!analyticsEnabled(measurementId, window.location.hostname)) return;
    setEnabled(true);
    let saved: string | null = null;
    try { saved = localStorage.getItem(ANALYTICS_CHOICE_KEY); } catch {}
    const known = saved === "granted" || saved === "denied";
    setChoice(saved === "granted" || saved === "denied" ? saved : null);
    setShowChoices(!known);
  }, []);

  useEffect(() => {
    if (!enabled || choice !== "granted" || !publicPagePath(pathname)) return;
    if (!initialized.current) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer!.push(arguments); };
      window.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      window.gtag("js", new Date());
      window.gtag("config", measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: reportingUrl(window.location.href),
        page_referrer: reportingUrl(document.referrer, true),
      });
      initialized.current = true;
    }
    const location = `${window.location.origin}${pathname}`;
    if (lastPage.current === location) return;
    window.gtag!("event", "page_view", {
      send_to: measurementId,
      page_location: location,
      page_referrer: lastPage.current || reportingUrl(document.referrer, true),
      // Use a stable label, never a title built from visitor-supplied input.
      page_title: pathname === "/" ? "IMMRSV" : `IMMRSV — ${pathname.slice(6).replaceAll("-", " ")}`,
    });
    lastPage.current = location;
  }, [choice, enabled, pathname]);

  function choose(value: Exclude<Choice, null>) {
    try { localStorage.setItem(ANALYTICS_CHOICE_KEY, value); } catch {}
    setChoice(value);
    setShowChoices(false);
    trigger.current?.focus();
    if (value === "denied" && initialized.current) {
      // Stop collection immediately, clear GA cookies, then unload the tag.
      Object.assign(window, { [`ga-disable-${measurementId}`]: true });
      clearAnalyticsCookies();
      window.location.reload();
    }
  }

  function openChoices() {
    trigger.current = document.activeElement as HTMLElement;
    setShowChoices(true);
    requestAnimationFrame(() => declineButton.current?.focus());
  }

  return (
    <AnalyticsContext.Provider value={enabled ? openChoices : null}>
      {children}
      {enabled && choice === "granted" && publicPagePath(pathname) && (
        <Script
          id="immrsv-google-analytics"
          src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
          strategy="afterInteractive"
        />
      )}
      {enabled && showChoices && (
        <section className="analytics-notice" role="region" aria-label="Analytics cookie choice">
          <div>
            <p className="analytics-notice-title mono">A little insight.</p>
            <p>Allow Google Analytics cookies to help us understand visits and popular pages? We don’t send your form entries. You can change this in the footer.</p>
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses this data ↗</a>
          </div>
          <div className="analytics-notice-actions">
            <button ref={declineButton} type="button" onClick={() => choose("denied")}>Decline</button>
            <button type="button" onClick={() => choose("granted")}>Allow analytics</button>
          </div>
        </section>
      )}
    </AnalyticsContext.Provider>
  );
}
