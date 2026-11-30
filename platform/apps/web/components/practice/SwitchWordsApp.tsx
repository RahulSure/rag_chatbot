"use client";

/**
 * Remedies for what you're going through. The user describes their situation in
 * their own words and Sadhak answers from its remedy library - switch words,
 * Bach flower remedies, sacred sounds, Reiki - choosing what suits them, with
 * how to use it. A follow-up keeps the conversation's context. Below, what the
 * library offers and how switch words are used.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Copy, HeartPulse, Loader2, RotateCcw, Send, ShieldCheck, Sparkles } from "lucide-react";
import { RateLimitError, streamRemedy } from "@/lib/api";
import { useLanguage, type Key } from "@/lib/i18n";
import { track } from "@/lib/track";
import { AnswerFeedback } from "@/components/feedback/AnswerFeedback";

const NEEDS = ["confidence", "money", "job", "marriage", "family", "study", "fear", "sleep", "health"] as const;
const STAGES: Record<"searching" | "writing" | "checking", Key> = {
  searching: "sw2.wait2",
  writing: "sw2.wait1",
  checking: "sw2.wait3",
};
const OFFERS = [1, 2, 3, 4, 5] as const;

interface Turn { who: "you" | "sadhak"; text: string; question?: string }

// A switch word or combination as Sadhak writes it: capitals inside quotes.
const SWITCH = /(["“‘]\s*[A-Z][A-Z0-9 ,\-–]*[A-Z0-9]\s*["”’])/g;
const IS_SWITCH = /^["“‘]\s*[A-Z][A-Z0-9 ,\-–]*[A-Z0-9]\s*["”’]$/; // not global: .test() keeps no state

/** Sadhak's answer as paragraphs, with every switch word set as a pill you can tap to copy. */
function Answer({ text }: { text: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (w: string) => {
    navigator.clipboard?.writeText(w);
    setCopied(w);
    setTimeout(() => setCopied(null), 1500);
  };
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-3 leading-relaxed text-cosmic-200">
      {blocks.map((block, b) => {
        const lines = block.split("\n");
        // A short first line without a full stop reads as a heading.
        const heading = lines.length > 1 && lines[0].length < 70 && !/[.।?!]$/.test(lines[0].trim());
        return (
          <div key={b}>
            {heading && <p className="font-serif text-lg text-foreground">{lines[0]}</p>}
            {(heading ? lines.slice(1) : lines).map((line, i) => (
              <p key={i} className={i > 0 || heading ? "mt-1" : undefined}>
                {line.split(SWITCH).map((part, j) => {
                  if (!IS_SWITCH.test(part)) return <span key={j}>{part}</span>;
                  const word = part.replace(/^["“‘\s]+|["”’\s]+$/g, "");
                  return (
                    <button key={j} type="button" onClick={() => copy(word)} title={t("sw2.copyHint")}
                            className="mx-0.5 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 align-baseline font-mono text-[0.85em] font-semibold tracking-wide text-gold transition-colors hover:bg-gold/20">
                      {word}
                      {copied === word ? <Check size={12} aria-label={t("sw2.copied")} /> : <Copy size={12} aria-hidden="true" />}
                    </button>
                  );
                })}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function SwitchWordsApp() {
  const { t } = useLanguage();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState<keyof typeof STAGES>("searching");
  const [live, setLive] = useState<string | null>(null); // the answer so far, as Sadhak writes it
  const [error, setError] = useState<Key | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (turns.length) endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns.length, busy]);

  const ask = async (question: string) => {
    const q = question.trim();
    if (q.length < 3 || busy) return;
    const history = turns.map((x) => `${x.who === "you" ? "User" : "Sadhak"}: ${x.text}`).join("\n\n");
    setTurns((cur) => [...cur, { who: "you", text: q }]);
    setDraft("");
    setError(null);
    setBusy(true);
    setLive(null);
    setStage("searching");
    track("remedy_asked");
    let answer: string | null = null;
    try {
      await streamRemedy(q, history, (e) => {
        if (e.type === "status") setStage(e.stage);
        else if (e.type === "text") setLive(e.text);
        else if (e.type === "done") answer = e.answer;
      });
      if (answer === null) throw new Error("cut off");
      const text: string = answer;
      setTurns((cur) => [...cur, { who: "sadhak", text, question: q }]);
    } catch (e) {
      setError(e instanceof RateLimitError ? "sw2.limit" : "sw2.error");
      setTurns((cur) => cur.slice(0, -1));
      setDraft(q);
    } finally {
      setLive(null);
      setBusy(false);
    }
  };

  const started = turns.length > 0 || busy;
  const lastQuestion = [...turns].reverse().find((x) => x.who === "you")?.text ?? "";

  return (
    <div className="space-y-16">
      {/* the conversation */}
      <section aria-label={t("sw2.ask")} className="mx-auto max-w-3xl">
        {started && (
          <ol className="mb-5 space-y-4">
            {turns.map((turn, i) => (
              <li key={i} className={turn.who === "you" ? "flex justify-end" : undefined}>
                {turn.who === "you" ? (
                  <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-gold/15 px-4 py-3 leading-relaxed text-foreground">{turn.text}</p>
                ) : (
                  <article className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                    <p className="label-caps mb-3 flex items-center gap-2 text-[0.68rem]"><Sparkles size={13} aria-hidden="true" /> {t("sw2.sadhak")}</p>
                    <Answer text={turn.text} />
                    <div className="mt-5 border-t border-line pt-4">
                      <AnswerFeedback kind="remedy" question={turn.question ?? ""} answer={turn.text} />
                    </div>
                  </article>
                )}
              </li>
            ))}
            {busy && (
              <li className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <p className="label-caps mb-3 flex items-center gap-2 text-[0.68rem]"><Sparkles size={13} aria-hidden="true" /> {t("sw2.sadhak")}</p>
                {live && <Answer text={live} />}
                {(!live || stage === "checking") && (
                  <div role="status" className={live ? "mt-4" : undefined}>
                    <p className="flex items-center gap-2.5 text-foreground"><Loader2 size={16} className="animate-spin text-gold" aria-hidden="true" /> {t(STAGES[stage])}</p>
                    {!live && <p className="mt-1.5 text-sm text-cosmic-500">{t("sw2.waitNote")}</p>}
                  </div>
                )}
              </li>
            )}
          </ol>
        )}
        <div ref={endRef} />

        <form onSubmit={(e) => { e.preventDefault(); ask(draft); }}
              className="rounded-2xl border border-line bg-surface p-4 shadow-cosmic sm:p-5">
          {!started && <label htmlFor="sw-ask" className="block font-serif text-2xl text-foreground">{t("sw2.ask")}</label>}
          <textarea id="sw-ask" value={draft} onChange={(e) => setDraft(e.target.value)} rows={started ? 2 : 3} maxLength={1500}
                    aria-label={started ? t("sw2.followUp") : undefined}
                    placeholder={started ? t("sw2.followUp") : t("sw2.placeholder")}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(draft); } }}
                    className={`${started ? "" : "mt-3 "}w-full resize-none rounded-xl border border-line bg-surface-2 px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-cosmic-500 focus:border-gold/60 focus:outline-none`} />
          {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{t(error)}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="submit" disabled={busy || draft.trim().length < 3} className="btn-gold px-5 py-2.5 disabled:opacity-60">
              <Send size={16} aria-hidden="true" /> {t("sw2.send")}
            </button>
            {started && !busy && (<>
              <button type="button" onClick={() => { setTurns([]); setError(null); }} className="btn-ghost px-4 py-2.5 text-sm">
                <RotateCcw size={14} aria-hidden="true" /> {t("sw2.newTopic")}
              </button>
              <Link href={`/chat?q=${encodeURIComponent(lastQuestion)}`} className="ml-auto inline-flex items-center gap-1.5 text-sm text-gold hover:underline">
                {t("sw2.inChat")} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </>)}
          </div>
        </form>
        <p className="mt-3 px-1 text-xs leading-relaxed text-cosmic-500">
          {t("legal.answerNote")} <Link href="/terms" className="underline underline-offset-2 hover:text-gold">{t("legal.terms")}</Link>
        </p>

        {!started && (
          <div className="mt-6">
            <p className="label-caps text-[0.68rem]">{t("sw2.starters")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {NEEDS.map((n) => (
                <button key={n} type="button" onClick={() => ask(t(`sw2.need.${n}` as Key))}
                        className="rounded-full border border-line px-4 py-2 text-sm text-cosmic-300 transition-colors hover:border-gold/50 hover:text-foreground">
                  {t(`sw2.need.label.${n}` as Key)}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* what the library offers */}
      <section aria-labelledby="sw-offer" className="mx-auto max-w-5xl">
        <p className="label-caps">{t("sw2.offerLabel")}</p>
        <h2 id="sw-offer" className="mt-3 max-w-3xl font-serif text-3xl leading-tight text-foreground sm:text-4xl">{t("sw2.offerLead")}</h2>
        <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {OFFERS.map((n) => (
            <li key={n} className="bg-surface p-6">
              <p className="font-serif text-2xl text-gold lining-nums">{String(n).padStart(2, "0")}</p>
              <h3 className="mt-2 font-serif text-xl text-foreground">{t(`sw2.o${n}.title` as Key)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cosmic-300">{t(`sw2.o${n}.body` as Key)}</p>
            </li>
          ))}
          <li className="flex flex-col justify-center bg-surface p-6">
            <button type="button" onClick={() => document.getElementById("sw-ask")?.focus()}
                    className="btn-ghost self-start px-5 py-2.5"><Send size={15} aria-hidden="true" /> {t("sw2.send")}</button>
          </li>
        </ol>
      </section>

      {/* how they work, and what to keep in mind */}
      <section className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="label-caps">{t("sw2.howLabel")}</p>
          <div className="mt-4 space-y-4 text-lg leading-relaxed text-cosmic-200">
            <p>{t("sw2.how1")}</p>
            <p>{t("sw2.how2")}</p>
            <p>{t("sw2.how3")}</p>
          </div>
        </div>
        <aside className="rounded-2xl border border-line bg-surface p-6">
          <p className="label-caps flex items-center gap-2"><ShieldCheck size={14} aria-hidden="true" /> {t("sw2.careLabel")}</p>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-cosmic-300">
            <li className="flex gap-2.5"><HeartPulse size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />{t("sw2.care1")}</li>
            <li className="flex gap-2.5"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />{t("sw2.care2")}</li>
            <li className="flex gap-2.5"><Sparkles size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />{t("sw2.care3")}</li>
          </ul>
        </aside>
      </section>
    </div>
  );
}
