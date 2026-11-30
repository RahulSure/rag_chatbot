"use client";

/**
 * The trial at a glance: who came, who came back, what they used, and everything
 * they told us. Reads /admin/usage and /admin/feedback with the admin secret.
 */

import { useCallback, useEffect, useState } from "react";
import { Loader2, ThumbsDown, ThumbsUp } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Usage {
  days: number;
  visitors: number;
  returning: number;
  signed_in: number;
  per_day: { day: string; visitors: number }[];
  pages: { path: string; views: number }[];
  actions: { name: string; count: number }[];
}

interface FeedbackItem {
  id: string;
  kind: "answer" | "remedy" | "site";
  rating: "up" | "down" | null;
  message: string;
  page: string;
  question: string;
  answer: string;
  who: string;
  ts: string;
}

const ACTION_LABELS: Record<string, string> = {
  sadhak_asked: "Questions to Sadhak",
  remedy_asked: "Remedy questions",
  kundli_made: "Kundlis made",
  report_downloaded: "Reports downloaded",
  diya_floated: "Diyas floated",
  signed_in: "Sign-ins",
  answer_liked: "Answers liked",
  answer_disliked: "Answers disliked",
  feedback_opened: "Feedback form opened",
};

const KIND_LABELS = { answer: "Chat answer", remedy: "Remedy answer", site: "About the site" } as const;

export function TrialPanel({ secret }: { secret: string }) {
  const [days, setDays] = useState(14);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [feedback, setFeedback] = useState<{ items: FeedbackItem[]; up: number; down: number } | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const headers = { "X-Admin-Secret": secret };
      const [u, f] = await Promise.all([
        fetch(`${API}/admin/usage?days=${days}`, { headers }),
        fetch(`${API}/admin/feedback?limit=200`, { headers }),
      ]);
      if (!u.ok || !f.ok) throw new Error();
      setUsage(await u.json());
      setFeedback(await f.json());
    } catch {
      setFailed(true);
    }
  }, [secret, days]);

  useEffect(() => { load(); }, [load]);

  if (failed) return <p role="alert" className="text-sm text-red-700 dark:text-red-400">Couldn&apos;t load the trial data. Check the admin secret and that the API is running.</p>;
  if (!usage || !feedback) return <p className="flex items-center gap-2 text-sm text-cosmic-400"><Loader2 size={14} className="animate-spin" /> Loading…</p>;

  const returnRate = usage.visitors ? Math.round((usage.returning / usage.visitors) * 100) : 0;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="trial-days" className="text-sm text-cosmic-400">Period</label>
        <select id="trial-days" value={days} onChange={(e) => setDays(Number(e.target.value))}
                className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-foreground">
          {[7, 14, 30, 60].map((d) => <option key={d} value={d}>Last {d} days</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Visitors", value: usage.visitors, sub: `${usage.signed_in} signed in` },
          { label: "Came back another day", value: usage.returning, sub: `${returnRate}% of visitors` },
          { label: "Helpful answers", value: feedback.up, sub: "thumbs up, all time" },
          { label: "Unhelpful answers", value: feedback.down, sub: "thumbs down, all time" },
        ].map(({ label, value, sub }) => (
          <div key={label} className="cosmic-card p-6">
            <div className="mb-1 font-serif text-3xl text-gold">{value.toLocaleString()}</div>
            <div className="text-sm font-medium text-foreground">{label}</div>
            <div className="mt-1 text-xs text-cosmic-500">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <section>
          <h2 className="mb-3 font-serif text-xl text-foreground">Visitors by day</h2>
          <table className="w-full text-sm">
            <tbody>
              {[...usage.per_day].reverse().map((d) => (
                <tr key={d.day} className="border-b border-line">
                  <td className="py-1.5 text-cosmic-300">{d.day}</td>
                  <td className="py-1.5 text-right tabular-nums text-foreground">{d.visitors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2 className="mb-3 font-serif text-xl text-foreground">What they did</h2>
          {usage.actions.length === 0 ? <p className="text-sm text-cosmic-500">Nothing yet.</p> : (
            <table className="w-full text-sm">
              <tbody>
                {usage.actions.map((a) => (
                  <tr key={a.name} className="border-b border-line">
                    <td className="py-1.5 text-cosmic-300">{ACTION_LABELS[a.name] ?? a.name}</td>
                    <td className="py-1.5 text-right tabular-nums text-foreground">{a.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section>
          <h2 className="mb-3 font-serif text-xl text-foreground">Most opened pages</h2>
          {usage.pages.length === 0 ? <p className="text-sm text-cosmic-500">Nothing yet.</p> : (
            <table className="w-full text-sm">
              <tbody>
                {usage.pages.map((p) => (
                  <tr key={p.path} className="border-b border-line">
                    <td className="py-1.5 font-mono text-xs text-cosmic-300">{p.path}</td>
                    <td className="py-1.5 text-right tabular-nums text-foreground">{p.views}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <section>
        <h2 className="mb-4 font-serif text-2xl text-foreground">Feedback ({feedback.items.length})</h2>
        {feedback.items.length === 0 ? <p className="text-sm text-cosmic-500">No feedback yet.</p> : (
          <ul className="space-y-3">
            {feedback.items.map((f) => (
              <li key={f.id} className="cosmic-card p-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cosmic-500">
                  {f.rating === "up" && <ThumbsUp size={14} className="text-green-700 dark:text-green-400" aria-label="Helpful" />}
                  {f.rating === "down" && <ThumbsDown size={14} className="text-red-700 dark:text-red-400" aria-label="Not helpful" />}
                  <span className="font-medium text-cosmic-300">{KIND_LABELS[f.kind]}</span>
                  <span>{new Date(f.ts).toLocaleString()}</span>
                  {f.page && <span className="font-mono">{f.page}</span>}
                  <span>{f.who || "Not signed in"}</span>
                </div>
                {f.message && <p className="mt-2 whitespace-pre-wrap font-devanagari text-foreground">{f.message}</p>}
                {f.question && (
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer text-cosmic-400">Question: <span className="font-devanagari text-cosmic-200">{f.question}</span></summary>
                    <p className="mt-2 whitespace-pre-wrap font-devanagari text-cosmic-300">{f.answer}</p>
                  </details>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
