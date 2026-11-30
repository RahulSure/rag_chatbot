"use client";

/**
 * The free Kundli & Numerology report. For a signed-in sadhak with birth details,
 * it reads the chart and the numbers, shows the pages, and makes the PDF - at once
 * when they arrive from the "your report is ready" prompt (?auto=1), otherwise on
 * the Download button. The PDF is made from a full-size copy of the pages kept
 * off screen, so the scaled preview never affects it.
 */

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, Pencil } from "lucide-react";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { getBirthChart, type BirthChart, type BirthDetails } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { loadBirth } from "@/lib/birth";
import { useLanguage } from "@/lib/i18n";
import { readNumbers } from "@/lib/numerology";
import { PROFILE_SYNCED_EVENT } from "@/lib/profileSync";
import { reportFilename, savePagesAsPdf } from "@/lib/report";
import { track } from "@/lib/track";
import { REPORT_DONE_KEY, birthKey } from "./ReportNudge";
import { ReportPages } from "./ReportPages";

type Status = "idle" | "making" | "saved" | "failed";

export function ReportApp() {
  const { lang, t } = useLanguage();
  const { user, loading } = useAuth();
  const [birth, setBirth] = useState<BirthDetails | null | undefined>(undefined);
  const [chart, setChart] = useState<BirthChart | null>(null);
  const [chartError, setChartError] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [scale, setScale] = useState(1);
  const captureRef = useRef<HTMLDivElement>(null);
  const previewBox = useRef<HTMLDivElement>(null);
  const autoDone = useRef(false);

  useEffect(() => {
    const read = () => setBirth(loadBirth());
    read();
    window.addEventListener(PROFILE_SYNCED_EVENT, read);
    return () => window.removeEventListener(PROFILE_SYNCED_EVENT, read);
  }, []);

  useEffect(() => {
    if (!user || !birth) return;
    setChart(null);
    setChartError(false);
    getBirthChart(birth).then(setChart).catch(() => setChartError(true));
  }, [user, birth]);

  // The pages are 794 px wide; the preview scales them to fit any screen.
  useEffect(() => {
    const fit = () => setScale(Math.min(1, ((previewBox.current?.clientWidth ?? 794)) / 794));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [chart]);

  const name = birth?.name?.trim() || user?.name || "";

  const make = useCallback(async () => {
    const root = captureRef.current;
    if (!root || status === "making") return;
    setStatus("making");
    try {
      await savePagesAsPdf(Array.from(root.querySelectorAll<HTMLElement>(".report-page")), reportFilename(name));
      setStatus("saved");
      track("report_downloaded", { lang });
      try { if (user && birth) localStorage.setItem(REPORT_DONE_KEY, `${user.id}:${birthKey(birth)}`); } catch { /* fine */ }
    } catch {
      setStatus("failed");
    }
  }, [name, status, user, birth]);

  // Arriving from the prompt: make the PDF as soon as the pages are drawn.
  useEffect(() => {
    if (!chart || autoDone.current) return;
    if (new URLSearchParams(window.location.search).get("auto") !== "1") return;
    autoDone.current = true;
    const timer = setTimeout(make, 600);
    return () => clearTimeout(timer);
  }, [chart, make]);

  const intro = (
    <header className="mx-auto max-w-2xl text-center">
      <p className="label-caps">{t("rep.label")}</p>
      <h1 className="mt-4 font-serif text-4xl text-foreground sm:text-5xl">{t("rep.pageTitle")}</h1>
      <p className="mt-4 text-lg leading-relaxed text-cosmic-300">{t("rep.pageLead")}</p>
    </header>
  );

  let body: React.ReactNode;
  if (loading || birth === undefined) {
    body = <p className="text-center text-cosmic-400">{t("rep.loading")}</p>;
  } else if (!user) {
    body = (
      <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="leading-relaxed text-cosmic-200">{t("rep.needSignIn")}</p>
        <div className="mt-5 flex justify-center"><GoogleSignInButton full /></div>
      </div>
    );
  } else if (!birth) {
    body = (
      <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="leading-relaxed text-cosmic-200">{t("rep.needBirth")}</p>
        <Link href="/kundli?next=report" className="btn-gold mt-5">{t("rep.addBirth")}</Link>
      </div>
    );
  } else if (chartError) {
    body = <p role="alert" className="text-center text-cosmic-300">{t("rep.chartError")}</p>;
  } else if (!chart) {
    body = <p className="flex items-center justify-center gap-2 text-cosmic-400"><Loader2 size={16} className="animate-spin" aria-hidden="true" /> {t("rep.loading")}</p>;
  } else {
    const reading = readNumbers(birth.date, name);
    body = (
      <>
        <div className="sticky top-16 z-20 mx-auto flex max-w-[794px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/95 px-4 py-3 backdrop-blur">
          <p role="status" className="text-sm text-cosmic-300">
            {status === "making" ? t("rep.preparing") : status === "saved" ? t("rep.saved") : status === "failed" ? t("rep.failed") : `${name} · ${birth.date}`}
          </p>
          <div className="flex items-center gap-2">
            <Link href="/kundli" className="btn-ghost px-4 py-2 text-sm"><Pencil size={14} aria-hidden="true" /> {t("rep.edit")}</Link>
            <button type="button" onClick={make} disabled={status === "making"} className="btn-gold px-5 py-2 text-sm disabled:opacity-60">
              {status === "making" ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
              {t("rep.download")}
            </button>
          </div>
        </div>

        {/* the preview, scaled to the screen */}
        <div ref={previewBox} className="mx-auto mt-6 w-full max-w-[794px]">
          <div style={{ width: 794, transform: `scale(${scale})`, transformOrigin: "top left", height: 7 * (1123 + 32) * scale }}>
            <ReportPages chart={chart} birth={birth} name={name} reading={reading} />
          </div>
        </div>

        {/* the full-size copy the PDF is made from */}
        <div aria-hidden="true" className="pointer-events-none fixed left-[-10000px] top-0" style={{ width: 794 }}>
          <ReportPages ref={captureRef} chart={chart} birth={birth} name={name} reading={reading} key={lang} />
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-5xl space-y-10">
        {intro}
        {body}
      </div>
    </div>
  );
}
