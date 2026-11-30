"use client";

/**
 * Was this answer helpful? A thumbs up is sent at once; a thumbs down opens a short,
 * optional "what went wrong" note. Sent with the question and the answer, so the
 * trial's feedback can be read against what Sadhak actually said.
 */

import { useId, useState } from "react";
import { Check, ThumbsDown, ThumbsUp } from "lucide-react";
import { sendFeedback } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { track, visitorId } from "@/lib/track";

export function AnswerFeedback({ kind, question, answer }: { kind: "answer" | "remedy"; question: string; answer: string }) {
  const { t, lang } = useLanguage();
  const [rating, setRating] = useState<"up" | "down" | null>(null);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "asking" | "sent">("idle");
  const noteId = useId();

  const send = (r: "up" | "down", message = "") => {
    sendFeedback({ kind, rating: r, message, question, answer, page: window.location.pathname, lang, visitor: visitorId() });
    track(r === "up" ? "answer_liked" : "answer_disliked", { kind });
  };

  const rate = (r: "up" | "down") => {
    if (state === "sent" || rating === r) return;
    setRating(r);
    if (r === "up") {
      send("up");
      setState("sent");
    } else {
      setState("asking");
    }
  };

  const btn = (active: boolean) =>
    `flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
      active ? "border-gold/60 bg-gold/10 text-gold" : "border-line text-cosmic-400 hover:border-gold/40 hover:text-foreground"
    }`;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-cosmic-500">{t("fb.helpful")}</span>
        <button type="button" onClick={() => rate("up")} aria-pressed={rating === "up"} aria-label={t("fb.yes")} className={btn(rating === "up")}>
          <ThumbsUp size={12} aria-hidden="true" /> {t("fb.yes")}
        </button>
        <button type="button" onClick={() => rate("down")} aria-pressed={rating === "down"} aria-label={t("fb.no")} className={btn(rating === "down")}>
          <ThumbsDown size={12} aria-hidden="true" /> {t("fb.no")}
        </button>
        {state === "sent" && (
          <span role="status" className="flex items-center gap-1 text-xs text-cosmic-400">
            <Check size={12} aria-hidden="true" /> {t("fb.thanks")}
          </span>
        )}
      </div>
      {state === "asking" && (
        <form
          className="mt-2 flex max-w-lg flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            send("down", note.trim());
            setState("sent");
          }}
        >
          <label className="sr-only" htmlFor={noteId}>{t("fb.whatWrong")}</label>
          <input
            id={noteId}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={2000}
            autoFocus
            placeholder={t("fb.whatWrong")}
            className="min-w-0 flex-1 rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm text-foreground placeholder:text-cosmic-500 focus:border-gold/60 focus:outline-none"
          />
          <button type="submit" className="btn-gold shrink-0 px-4 py-2 text-sm">{t("fb.send")}</button>
        </form>
      )}
    </div>
  );
}
