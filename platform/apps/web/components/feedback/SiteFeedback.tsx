"use client";

/**
 * "Send feedback", from anywhere: a quiet tab at the screen's edge on reading pages, and
 * a link in the footer (which opens it with an event). A short form: how it is going,
 * and anything to tell us. Also the way to ask for your data to be deleted.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, Loader2, MessageSquareHeart, X } from "lucide-react";
import { sendFeedback } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { track, visitorId } from "@/lib/track";

export const OPEN_FEEDBACK_EVENT = "sadhak:feedback";

// Full-screen experiences and pages with their own input at the bottom keep the edge clear.
const NO_TAB = ["/ganga", "/chat", "/admin", "/report"];

export function openFeedback() {
  window.dispatchEvent(new Event(OPEN_FEEDBACK_EVENT));
}

export function SiteFeedback() {
  const { t, lang } = useLanguage();
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState<"up" | "down" | null>(null);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_FEEDBACK_EVENT, show);
    return () => window.removeEventListener(OPEN_FEEDBACK_EVENT, show);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      track("feedback_opened");
    }
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => {
    setOpen(false);
    if (state === "sent") {
      setState("idle");
      setNote("");
      setMood(null);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim() && !mood) return;
    setState("sending");
    const ok = await sendFeedback({ kind: "site", rating: mood ?? undefined, message: note.trim(), page: path, lang, visitor: visitorId() });
    setState(ok ? "sent" : "failed");
  };

  const showTab = !NO_TAB.some((p) => path === p || path.startsWith(`${p}/`));

  return (
    <>
      {showTab && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full border border-line bg-surface/95 px-3.5 py-2 text-sm text-cosmic-300 shadow-cosmic backdrop-blur transition-colors hover:border-gold/50 hover:text-foreground print:hidden"
        >
          <MessageSquareHeart size={16} className="text-gold" aria-hidden="true" />
          {t("fb.tab")}
        </button>
      )}

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === dialog.current) close(); }}
        aria-labelledby="fb-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-foreground shadow-cosmic backdrop:bg-black/50"
      >
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2 id="fb-title" className="font-serif text-2xl leading-tight">{t("fb.title")}</h2>
            <button type="button" onClick={close} aria-label={t("fb.close")} className="-mr-2 -mt-1 rounded-lg p-2 text-cosmic-400 hover:bg-gold/10 hover:text-foreground">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {state === "sent" ? (
            <div role="status" className="mt-4 space-y-4">
              <p className="flex items-center gap-2 leading-relaxed text-cosmic-200"><Check size={18} className="text-gold" aria-hidden="true" /> {t("fb.sent")}</p>
              <button type="button" onClick={close} className="btn-ghost px-5 py-2.5">{t("fb.close")}</button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-3 space-y-4">
              <p className="leading-relaxed text-cosmic-300">{t("fb.lead")}</p>
              <fieldset>
                <legend className="text-sm text-cosmic-400">{t("fb.how")}</legend>
                <div className="mt-2 flex gap-2">
                  {(["up", "down"] as const).map((m) => (
                    <button key={m} type="button" onClick={() => setMood(mood === m ? null : m)} aria-pressed={mood === m}
                            className={`rounded-full border px-4 py-2 text-sm transition-colors ${mood === m ? "border-gold/60 bg-gold/10 text-gold" : "border-line text-cosmic-300 hover:border-gold/40"}`}>
                      {t(m === "up" ? "fb.good" : "fb.notGood")}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div>
                <label htmlFor="fb-note" className="text-sm text-cosmic-400">{t("fb.noteLabel")}</label>
                <textarea id="fb-note" value={note} onChange={(e) => setNote(e.target.value)} rows={4} maxLength={2000}
                          placeholder={t("fb.notePlaceholder")}
                          className="mt-2 w-full resize-none rounded-xl border border-line bg-surface-2 px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-cosmic-500 focus:border-gold/60 focus:outline-none" />
              </div>
              {state === "failed" && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t("fb.failed")}</p>}
              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" disabled={state === "sending" || (!note.trim() && !mood)} className="btn-gold px-5 py-2.5 disabled:opacity-60">
                  {state === "sending" && <Loader2 size={15} className="animate-spin" aria-hidden="true" />} {t("fb.send")}
                </button>
                <p className="text-xs leading-relaxed text-cosmic-500">
                  {t("fb.privacyNote")} <Link href="/privacy" onClick={close} className="underline underline-offset-2 hover:text-gold">{t("legal.privacy")}</Link>
                </p>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
