"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { PRIVACY, TERMS } from "@/lib/legal";
import { openFeedback } from "@/components/feedback/SiteFeedback";

/** The privacy policy or the terms, in the reader's language, set for reading. */
export function LegalDocView({ which }: { which: "privacy" | "terms" }) {
  const { lang, t } = useLanguage();
  const doc = (which === "privacy" ? PRIVACY : TERMS)[lang === "hi" ? "hi" : "en"];
  const other = which === "privacy" ? { href: "/terms", label: t("legal.terms") } : { href: "/privacy", label: t("legal.privacy") };

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="label-caps">{t("legal.label")}</p>
      <h1 className="mt-4 font-serif text-4xl leading-tight text-foreground sm:text-5xl">{doc.title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-cosmic-200">{doc.lead}</p>
      <p className="mt-3 text-sm text-cosmic-500">{doc.updated}</p>

      <div className="mt-12 space-y-10">
        {doc.sections.map((s) => (
          <section key={s.h} aria-labelledby={`l-${s.h}`}>
            <h2 id={`l-${s.h}`} className="font-serif text-2xl text-foreground">{s.h}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-cosmic-200">
              {s.p.map((para) => <p key={para.slice(0, 40)}>{para}</p>)}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-line pt-8">
        <button type="button" onClick={openFeedback} className="btn-gold px-5 py-2.5">{t("fb.tab")}</button>
        <Link href={other.href} className="btn-ghost px-5 py-2.5">{other.label}</Link>
      </div>
    </article>
  );
}
