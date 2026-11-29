"use client";

/**
 * "Your free Kundli report is ready." Appears once a signed-in sadhak has birth
 * details saved - right after they add them, or on any page when they come back -
 * until they have made the PDF for those details or set the prompt aside.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText, X } from "lucide-react";
import type { BirthDetails } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BIRTH_SAVED_EVENT, loadBirth } from "@/lib/birth";
import { useLanguage } from "@/lib/i18n";
import { PROFILE_SYNCED_EVENT } from "@/lib/profileSync";

export const REPORT_DONE_KEY = "sadhak_report_done";
const DISMISSED_KEY = "sadhak_report_later";

/** Identifies one set of birth details, so new details bring the prompt back. */
export const birthKey = (b: BirthDetails) => `${b.date}|${b.time}|${b.place.latitude.toFixed(2)},${b.place.longitude.toFixed(2)}`;

export function ReportNudge() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => {
      const birth = loadBirth();
      if (!user || !birth) return setShow(false);
      const id = `${user.id}:${birthKey(birth)}`;
      let done = false;
      try { done = localStorage.getItem(REPORT_DONE_KEY) === id || localStorage.getItem(DISMISSED_KEY) === id; } catch { /* storage off */ }
      setShow(!done);
    };
    check();
    window.addEventListener(BIRTH_SAVED_EVENT, check);
    window.addEventListener(PROFILE_SYNCED_EVENT, check);
    return () => {
      window.removeEventListener(BIRTH_SAVED_EVENT, check);
      window.removeEventListener(PROFILE_SYNCED_EVENT, check);
    };
  }, [user, pathname]);

  // Not over the report itself, nor over the river's full-screen stage.
  if (!show || pathname.startsWith("/report") || pathname.startsWith("/ganga")) return null;

  const later = () => {
    const birth = loadBirth();
    try { if (user && birth) localStorage.setItem(DISMISSED_KEY, `${user.id}:${birthKey(birth)}`); } catch { /* fine */ }
    setShow(false);
  };

  return (
    <aside role="status" aria-live="polite"
           className="rise-in fixed bottom-4 right-4 z-50 w-[min(92vw,22rem)] rounded-2xl border border-gold/40 bg-surface p-4 shadow-cosmic">
      <button type="button" onClick={later} aria-label={t("rep.nudgeLater")}
              className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-cosmic-500 hover:text-foreground">
        <X size={15} />
      </button>
      <div className="flex gap-3 pr-6">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold"><FileText size={18} aria-hidden="true" /></span>
        <div>
          <p className="font-serif text-lg leading-snug text-foreground">{t("rep.nudgeTitle")}</p>
          <p className="mt-1 text-sm leading-relaxed text-cosmic-400">{t("rep.nudgeBody")}</p>
          <div className="mt-3 flex gap-2">
            <Link href="/report?auto=1" onClick={() => setShow(false)} className="btn-gold px-4 py-2 text-sm">{t("rep.nudgeOpen")}</Link>
            <button type="button" onClick={later} className="px-3 py-2 text-sm text-cosmic-400 hover:text-foreground">{t("rep.nudgeLater")}</button>
          </div>
        </div>
      </div>
    </aside>
  );
}
