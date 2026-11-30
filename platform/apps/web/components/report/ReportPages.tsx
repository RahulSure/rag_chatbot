"use client";

/**
 * The Kundli & Numerology report as A4 pages (794 x 1123 px): a cover, the birth
 * chart with what it means, the birth nakshatra and dashas, the Navamsa with the
 * Ishta Devata and Mangal dosha, house strengths with career and marriage
 * pointers, the numbers, and questions to take to Sadhak. Every page is ink on
 * cream paper in any theme; savePagesAsPdf photographs them one by one.
 */

import { forwardRef } from "react";
import type { BirthChart, BirthDetails } from "@/lib/api";
import { useLanguage, type Key, type Lang } from "@/lib/i18n";
import { DEITY, KARAKAS, graha, say, sign } from "@/lib/jyotish-text";
import { NAKSHATRAS, GANA_HI } from "@/lib/nakshatras";
import { DASHA_THEME, LAGNA_NATURE, MOON_NATURE } from "@/lib/nature";
import { LOSHU_LAYOUT, NUMBERS, PERSONAL_YEAR, PLANES, pick, type Reading } from "@/lib/numerology";
import { NorthIndianChart } from "@/components/kundli/NorthIndianChart";

const SIGN_ORDER = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio",
  "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const SIGN_LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
const lordOf = (s: string) => SIGN_LORD[SIGN_ORDER.indexOf(s)];
const last = (chain: number[]) => chain[chain.length - 1];

function fmtDate(iso: string, lang: Lang) {
  return new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });
}
const deg = (d: number) => `${Math.floor(d)}°${String(Math.round((d % 1) * 60)).padStart(2, "0")}′`;

function Page({ n, total, title, children }: { n: number; total: number; title: string; children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <section className="report-paper report-page">
      <header className="mb-7 flex items-baseline justify-between border-b border-[#d9c39a] pb-3">
        <span className="font-serif text-[15px] font-semibold uppercase tracking-[0.32em] text-gold">Sadhak</span>
        <span className="text-[11px] uppercase tracking-[0.2em] text-cosmic-500">{title}</span>
      </header>
      {children}
      <footer className="absolute inset-x-[60px] bottom-[26px] flex items-center justify-between border-t border-[#e3d2b4] pt-2.5 text-[10.5px] text-cosmic-500">
        <span>sadhak.ai · {t("v4.heroLabel")}</span>
        <span>{t("rep.page")} {n} / {total}</span>
      </footer>
    </section>
  );
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="font-serif text-foreground">{children}</h2>;
const Lead = ({ children }: { children: React.ReactNode }) => <p className="mt-2 text-[13px] leading-relaxed text-cosmic-300">{children}</p>;
const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-gold">{children}</p>
);

function Fact({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface px-3.5 py-3">
      <Label>{label}</Label>
      <p className="mt-1 font-serif text-[19px] leading-snug text-foreground lining-nums">{value}</p>
      {sub && <p className="mt-0.5 text-[11.5px] text-cosmic-500">{sub}</p>}
    </div>
  );
}

export interface ReportData {
  chart: BirthChart;
  birth: BirthDetails;
  name: string;
  reading: Reading;
}

export const ReportPages = forwardRef<HTMLDivElement, ReportData>(function ReportPages({ chart, birth, name, reading }, ref) {
  const { lang, t } = useLanguage();
  const hi = lang === "hi";
  const total = 8;
  const md = chart.dasha.mahadasha;
  const ad = chart.dasha.antardasha;
  const moon = chart.planets.find((p) => p.name === "Moon")!;
  const nak = NAKSHATRAS[moon.nakshatra_index];
  const ishta = chart.ishta_devata;
  const deity = DEITY[ishta.significator];
  const mangal = chart.mangal_dosha;
  const mangalStatus = !mangal.manglik ? t("kt.notManglik") : mangal.effective ? t("kt.manglik") : t("kt.cancelled");
  const d9 = chart.vargas.D9;
  const m = last(reading.moolank);
  const b = last(reading.bhagyank);
  const nm = reading.name ? last(reading.name) : null;
  const houseOf = (p: string) => chart.planets.find((x) => x.name === p)?.house ?? 0;
  const list = (ps: string[]) => (ps.length ? ps.map((p) => graha(p, lang)).join(", ") : t("kt.none"));
  const lagnaIdx = SIGN_ORDER.indexOf(chart.ascendant.sign);
  const sav = Array.from({ length: 12 }, (_, h) => ({ house: h + 1, sign: SIGN_ORDER[(lagnaIdx + h) % 12], points: chart.ashtakavarga.sav[(lagnaIdx + h) % 12] }));
  const lagnaNature = LAGNA_NATURE[chart.ascendant.sign];
  const moonNature = MOON_NATURE[chart.moon_sign.sign];
  const tenth = chart.houses[9];
  const seventh = chart.houses[6];

  const questions = [
    hi ? `मेरा लग्न ${chart.ascendant.sign_hi}, चंद्र राशि ${chart.moon_sign.sign_hi} है और ${md?.lord_hi ?? ""} महादशा चल रही है। मेरे लिए कौन सी साधना उपयुक्त है?`
       : `My Lagna is ${chart.ascendant.sign}, my Moon sign ${chart.moon_sign.sign}, and I am in ${md?.lord ?? ""} mahadasha. Which sadhana suits me now?`,
    hi ? `मेरा जन्म नक्षत्र ${nak.hi} है। इसके लिए कौन सा मंत्र और साधना उपयुक्त है?`
       : `My birth nakshatra is ${nak.name}. Which mantra and practice suit it?`,
    hi ? `मेरे इष्ट देवता ${deity.deity[1]} हैं। उनकी साधना कैसे आरम्भ करूँ?`
       : `My Ishta Devata points to ${deity.deity[0]}. How do I begin their sadhana?`,
    pick(NUMBERS[m].ask, lang),
    ...(chart.sade_sati.sade_sati ? [hi ? "साढ़ेसाती के समय कौन सी शनि साधना सहायक है?" : "Which Shani sadhana helps during Sade Sati?"] : []),
  ];

  const birthRows: [string, string][] = [
    [t("rep.date"), fmtDate(birth.date, lang)],
    [t("rep.time"), birth.timeUnknown ? t("rep.timeUnknown") : birth.time],
    [t("rep.place"), [birth.place.name, birth.place.region].filter(Boolean).join(", ")],
  ];

  return (
    <div ref={ref} className="space-y-8">
      {/* 1 · cover */}
      <Page n={1} total={total} title={t("rep.title")}>
        <div className="pt-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">{t("rep.subtitle")}</p>
          <h1 className="mx-auto mt-5 max-w-[560px] font-serif text-[40px] leading-[1.1] text-foreground">{t("rep.title")}</h1>
          <div className="mx-auto mt-6 h-px w-24 bg-[#c9a46a]" />
          <p className="mt-7 text-[12px] uppercase tracking-[0.2em] text-cosmic-500">{t("rep.preparedFor")}</p>
          <p className="mt-1 font-serif text-[34px] text-gold">{name}</p>
        </div>
        <dl className="mx-auto mt-8 grid max-w-[520px] grid-cols-[10rem_1fr] gap-y-2 text-[13.5px]">
          {birthRows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-cosmic-500">{k}</dt>
              <dd className="text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10">
          <Label>{t("rep.glance")}</Label>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <Fact label={t("kundli.lagna")} value={sign(chart.ascendant.sign, lang)} sub={deg(chart.ascendant.degree_in_sign)} />
            <Fact label={t("kundli.rashi")} value={sign(chart.moon_sign.sign, lang)} />
            <Fact label={t("kundli.nakshatra")} value={hi ? chart.birth_nakshatra.name_hi : chart.birth_nakshatra.name} sub={`${t("kundli.pada")} ${chart.birth_nakshatra.pada}`} />
            <Fact label={t("kundli.dasha")} value={md ? `${graha(md.lord, lang)}${ad ? ` / ${graha(ad.lord, lang)}` : ""}` : "—"} sub={ad ? `${t("rep.until")} ${fmtDate(ad.end, lang)}` : undefined} />
            <Fact label={t("rep.moolank")} value={String(m)} sub={pick(NUMBERS[m].graha, lang)} />
            <Fact label={t("rep.bhagyank")} value={String(b)} sub={pick(NUMBERS[b].graha, lang)} />
          </div>
        </div>
        <p className="mt-8 text-[13px] leading-relaxed text-cosmic-300">{t("rep.intro")}</p>
        <p className="mt-6 text-[11.5px] text-cosmic-500">{t("rep.generated")}: {fmtDate(new Date().toISOString(), lang)}</p>
      </Page>

      {/* 2 · who you are: Lagna, Moon, nakshatra, and what this dasha asks */}
      <Page n={2} total={total} title={t("rep.natureTitle")}>
        <H2>{t("rep.natureTitle")}</H2>
        <Lead>{t("rep.natureLead")}</Lead>

        <div className="mt-5">
          <Label>{t("rep.natureOuter")} · {t("kundli.lagna")} {sign(chart.ascendant.sign, lang)}</Label>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground">{say(lagnaNature.nature, lang)}</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {([["rep.strengths", lagnaNature.strengths], ["rep.challenges", lagnaNature.challenges]] as const).map(([k, items]) => (
              <div key={k} className="rounded-lg border border-line bg-surface px-4 py-3">
                <Label>{t(k)}</Label>
                <ul className="mt-1.5 space-y-1 text-[12.5px] text-cosmic-200">
                  {items.map((it) => <li key={it[0]} className="flex gap-2"><span className="text-gold" aria-hidden="true">•</span>{say(it, lang)}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <dl className="mt-3 space-y-1.5 text-[12.5px] leading-relaxed">
            <div><dt className="inline font-medium text-foreground">{t("rep.work")}: </dt><dd className="inline text-cosmic-200">{say(lagnaNature.work, lang)}</dd></div>
            <div><dt className="inline font-medium text-foreground">{t("rep.love")}: </dt><dd className="inline text-cosmic-200">{say(lagnaNature.love, lang)}</dd></div>
          </dl>
        </div>

        <div className="mt-6">
          <Label>{t("rep.natureInner")} · {t("kundli.rashi")} {sign(chart.moon_sign.sign, lang)}</Label>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground">{say(moonNature.mind, lang)}</p>
          <dl className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed">
            <div><dt className="inline font-medium text-foreground">{t("rep.unsettles")}: </dt><dd className="inline text-cosmic-200">{say(moonNature.unsettles, lang)}</dd></div>
            <div><dt className="inline font-medium text-foreground">{t("rep.steadies")}: </dt><dd className="inline text-cosmic-200">{say(moonNature.steadies, lang)}</dd></div>
          </dl>
        </div>

        <div className="mt-6">
          <Label>{t("rep.natureDeep")} · {hi ? nak.hi : nak.name}</Label>
          <p className="mt-1.5 text-[13px] leading-relaxed text-cosmic-200">{say(nak.traits, lang)}</p>
        </div>

        {md && (
          <div className="mt-6 rounded-lg border border-[#c9a46a] bg-[#f3e4c4] px-4 py-3">
            <Label>{t("rep.natureNow")} · {graha(md.lord, lang)} {hi ? "महादशा" : "mahadasha"}</Label>
            <p className="mt-1 text-[13px] leading-relaxed text-foreground">{say(DASHA_THEME[md.lord], lang)}</p>
          </div>
        )}
        <p className="mt-4 text-[11px] leading-relaxed text-cosmic-500">{t("rep.natureNote")}</p>
      </Page>

      {/* 3 · the birth chart */}
      <Page n={3} total={total} title={t("rep.chartTitle")}>
        <H2>{t("rep.chartTitle")}</H2>
        <Lead>{t("rep.chartHow")}</Lead>
        <div className="mt-4 grid grid-cols-[280px_1fr] gap-6">
          <div className="rounded-xl border border-line bg-surface p-3"><NorthIndianChart chart={chart} lang={lang} /></div>
          <div className="space-y-3">
            {([
              [t("kundli.lagna"), sign(chart.ascendant.sign, lang), t("rep.lagnaAbout")],
              [t("kundli.rashi"), sign(chart.moon_sign.sign, lang), t("rep.rashiAbout")],
              [t("kundli.nakshatra"), `${hi ? chart.birth_nakshatra.name_hi : chart.birth_nakshatra.name} · ${t("kundli.pada")} ${chart.birth_nakshatra.pada}`, t("rep.nakAbout")],
            ] as const).map(([k, v, about]) => (
              <div key={k}>
                <Label>{k}</Label>
                <p className="font-serif text-[18px] text-foreground">{v}</p>
                <p className="text-[12px] leading-snug text-cosmic-400">{about}</p>
              </div>
            ))}
          </div>
        </div>
        <h3 className="mt-5 font-serif text-foreground">{t("rep.planetsTitle")}</h3>
        <table className="mt-2 w-full text-left text-[12.5px]">
          <thead className="text-[10.5px] uppercase tracking-wider text-cosmic-500">
            <tr className="border-b border-line">
              <th className="py-1.5 font-medium">{t("kundli.colPlanet")}</th>
              <th className="py-1.5 font-medium">{t("kundli.colSign")}</th>
              <th className="py-1.5 font-medium">{t("kundli.colDegree")}</th>
              <th className="py-1.5 font-medium">{t("kundli.colNakshatra")}</th>
              <th className="py-1.5 text-right font-medium">{t("kundli.colHouse")}</th>
            </tr>
          </thead>
          <tbody>
            {chart.planets.map((p) => (
              <tr key={p.name} className="border-b border-[#ece0cb]">
                <td className="py-1 font-medium text-foreground">{hi ? p.name_hi : p.name}{p.retrograde && !["Rahu", "Ketu"].includes(p.name) ? " *" : ""}</td>
                <td className="py-1 text-cosmic-200">{sign(p.sign, lang)}</td>
                <td className="py-1 tabular-nums text-cosmic-200">{deg(p.degree_in_sign)}</td>
                <td className="py-1 text-cosmic-200">{hi ? p.nakshatra_hi : p.nakshatra} · {p.pada}</td>
                <td className="py-1 text-right tabular-nums text-cosmic-200">{p.house}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3 className="mt-5 font-serif text-foreground">{t("rep.housesTitle")}</h3>
        <ol className="mt-2 grid grid-cols-2 gap-x-8 gap-y-1 text-[12.5px]">
          {Array.from({ length: 12 }, (_, i) => (
            <li key={i} className="flex gap-2">
              <span className="w-5 shrink-0 text-right font-semibold text-gold tabular-nums">{i + 1}</span>
              <span className="text-cosmic-200">{t(`rep.h${i + 1}` as Key)} <span className="text-cosmic-500">· {sign(chart.houses[i].sign, lang)}</span></span>
            </li>
          ))}
        </ol>
      </Page>

      {/* 3 · nakshatra, dashas, sade sati */}
      <Page n={4} total={total} title={t("rep.dashaTitle")}>
        <H2>{t("rep.nakTitle")}: {hi ? nak.hi : nak.name}</H2>
        <div className="mt-4 grid grid-cols-4 gap-3">
          <Fact label={t("rep.nakLord")} value={graha(nak.lord, lang)} />
          <Fact label={t("kundli.pada")} value={String(moon.pada)} />
          <Fact label={t("rep.nakGana")} value={hi ? GANA_HI[nak.gana] : nak.gana} />
          <Fact label={t("rep.nakSymbol")} value={say(nak.symbol, lang)} />
        </div>
        <dl className="mt-4 space-y-2.5 text-[13px]">
          <div><dt className="inline font-medium text-foreground">{t("rep.nakDeity")}: </dt><dd className="inline text-cosmic-200">{say(nak.deity, lang)}</dd></div>
          <div><dt className="inline font-medium text-foreground">{t("rep.nakNature")}: </dt><dd className="inline text-cosmic-200">{say(nak.traits, lang)}</dd></div>
          <div><dt className="inline font-medium text-foreground">{t("rep.nakPractice")}: </dt><dd className="inline text-cosmic-200">{say(nak.practice, lang)}</dd></div>
        </dl>

        <h2 className="mt-8 font-serif text-foreground">{t("rep.dashaTitle")}</h2>
        <Lead>{t("rep.dashaAbout")}</Lead>
        {md && (
          <p className="mt-3 rounded-lg border border-[#c9a46a] bg-[#f3e4c4] px-4 py-2.5 text-[13.5px] text-foreground">
            <span className="font-semibold">{t("rep.dashaNow")}:</span> {graha(md.lord, lang)} {hi ? "महादशा" : "mahadasha"}
            {ad && <> · {graha(ad.lord, lang)} {hi ? "अंतर्दशा" : "antardasha"} {t("rep.until")} {fmtDate(ad.end, lang)}</>}
          </p>
        )}
        <table className="mt-3 w-full text-[12.5px]">
          <tbody>
            {chart.dasha.sequence.map((p) => {
              const now = md && p.start === md.start;
              return (
                <tr key={p.start} className={`border-b border-[#ece0cb] ${now ? "bg-[#f3e4c4] font-semibold text-foreground" : "text-cosmic-200"}`}>
                  <td className="px-2 py-1.5">{graha(p.lord, lang)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{fmtDate(p.start, lang)} – {fmtDate(p.end, lang)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <h3 className="mt-7 font-serif text-foreground">{t("rep.sadeTitle")}</h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-cosmic-200">
          {chart.sade_sati.sade_sati ? t("rep.sadeActive") : t("rep.sadeInactive")}
          {chart.sade_sati.sade_sati && chart.sade_sati.phase && <span className="text-cosmic-500"> · {chart.sade_sati.phase}</span>}
        </p>
      </Page>

      {/* 4 · navamsa, ishta devata, karakas, mangal dosha */}
      <Page n={5} total={total} title={t("rep.ishtaTitle")}>
        <div className="grid grid-cols-[270px_1fr] gap-6">
          <div>
            <H2>{t("rep.d9Title")}</H2>
            <div className="mt-3 rounded-xl border border-line bg-surface p-3">
              <NorthIndianChart chart={{ ...chart, houses: d9.houses }} lang={lang} />
            </div>
            <p className="mt-2 text-[12px] leading-snug text-cosmic-400">{t("rep.d9About")}</p>
          </div>
          <div>
            <H2>{t("rep.ishtaTitle")}</H2>
            <p className="mt-2 font-serif text-[30px] leading-tight text-gold">{say(deity.deity, lang)}</p>
            <p className="text-[12.5px] text-cosmic-400">{say(deity.also, lang)}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-[12.5px]">
              {([
                [say(KARAKAS.Atmakaraka.name, lang), graha(ishta.atmakaraka, lang)],
                [t("kt.karakamsha"), hi ? ishta.karakamsha_hi : ishta.karakamsha],
                [t("kt.twelfth"), hi ? ishta.twelfth_hi : ishta.twelfth],
                [t("kt.significator"), graha(ishta.significator, lang)],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="rounded-md border border-line bg-surface px-2.5 py-1.5">
                  <dt className="text-[10.5px] uppercase tracking-wider text-cosmic-500">{k}</dt>
                  <dd className="font-serif text-[15px] text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[12px] leading-snug text-cosmic-400">{t("kt.ishtaHow")}</p>
          </div>
        </div>

        <h3 className="mt-7 font-serif text-foreground">{t("rep.karakasTitle")}</h3>
        <p className="mt-1 text-[12px] text-cosmic-400">{t("kt.karakasLead")}</p>
        <ul className="mt-2 grid grid-cols-2 gap-x-8 gap-y-1.5 text-[12.5px]">
          {chart.karakas.map((k) => (
            <li key={k.karaka} className="border-b border-[#ece0cb] pb-1">
              <span className="font-medium text-foreground">{say(KARAKAS[k.karaka].name, lang)}</span>
              <span className="text-gold"> · {graha(k.planet, lang)}</span>
              <span className="block text-[11px] text-cosmic-500">{say(KARAKAS[k.karaka].about, lang)}</span>
            </li>
          ))}
        </ul>

        <h3 className="mt-7 font-serif text-foreground">{t("rep.mangalTitle")}: <span className={mangal.effective ? "text-[#8f2a1c]" : "text-gold"}>{mangalStatus}</span></h3>
        <p className="mt-1 text-[12.5px] leading-relaxed text-cosmic-300">{t("kt.mangalLead")}</p>
        <div className="mt-2 grid grid-cols-3 gap-3 text-[12.5px]">
          {([["kt.fromLagna", mangal.from_lagna], ["kt.fromMoon", mangal.from_moon], ["kt.fromVenus", mangal.from_venus]] as [Key, { house: number; dosha: boolean }][]).map(([k, r]) => (
            <div key={k} className={`rounded-md border px-3 py-2 ${r.dosha ? "border-[#c97a6a]" : "border-line"}`}>
              <p className="text-[10.5px] uppercase tracking-wider text-cosmic-500">{t(k)}</p>
              <p className="text-foreground">{t("kundli.colHouse")} {r.house} · {r.dosha ? t("kt.manglik") : t("kt.notManglik")}</p>
            </div>
          ))}
        </div>
        {mangal.cancellations.length > 0 && (
          <ul className="mt-2 text-[12px] text-cosmic-300">{mangal.cancellations.map((c) => <li key={c}>✓ {t(`kt.c_${c}` as Key)}</li>)}</ul>
        )}
      </Page>

      {/* 5 · house strength, career and marriage */}
      <Page n={6} total={total} title={t("rep.ashtakaTitle")}>
        <H2>{t("rep.ashtakaTitle")}</H2>
        <Lead>{t("kt.ashtakaLead")}</Lead>
        <p className="mt-1 text-[12px] text-cosmic-500">{t("rep.ashtakaKey")} · Σ {chart.ashtakavarga.total}</p>
        <ol className="mt-4 grid grid-cols-2 gap-x-10 gap-y-2.5">
          {sav.map((h) => (
            <li key={h.house} className="text-[12.5px]">
              <div className="flex items-baseline justify-between">
                <span className="text-cosmic-200"><span className="font-semibold text-gold">{h.house}</span> · {t(`rep.h${h.house}` as Key)}</span>
                <span className={`font-serif text-[16px] tabular-nums ${h.points >= 28 ? "text-gold" : "text-cosmic-400"}`}>{h.points}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-[#ece0cb]">
                <div className={`h-full rounded-full ${h.points >= 28 ? "bg-[#b8862f]" : "bg-[#b8a892]"}`} style={{ width: `${Math.min(100, (h.points / 40) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ol>

        <h2 className="mt-9 font-serif text-foreground">{t("rep.lifeTitle")}</h2>
        <div className="mt-3 grid grid-cols-2 gap-5">
          {([
            [t("kt.career"), [
              [t("kt.tenth"), `${sign(tenth.sign, lang)} · ${t("kt.lordIn")} ${graha(lordOf(tenth.sign), lang)}, ${t("kt.house")} ${houseOf(lordOf(tenth.sign))}`],
              [t("kt.planetsThere"), list(tenth.planets)],
              ["D10", `${t("kt.lagna")} ${sign(chart.vargas.D10.lagna, lang)} · 10: ${list(chart.vargas.D10.houses[9].planets)}`],
              [say(KARAKAS.Amatyakaraka.name, lang), graha(chart.karakas[1].planet, lang)],
            ]],
            [t("kt.marriage"), [
              [t("kt.seventh"), `${sign(seventh.sign, lang)} · ${t("kt.lordIn")} ${graha(lordOf(seventh.sign), lang)}, ${t("kt.house")} ${houseOf(lordOf(seventh.sign))}`],
              [t("kt.planetsThere"), list(seventh.planets)],
              ["D9", `${t("kt.lagna")} ${sign(d9.lagna, lang)} · 7: ${list(d9.houses[6].planets)}`],
              [say(KARAKAS.Darakaraka.name, lang), graha(chart.karakas[6].planet, lang)],
            ]],
          ] as [string, [string, string][]][]).map(([title, rows]) => (
            <div key={title} className="rounded-xl border border-line bg-surface p-4">
              <h3 className="font-serif text-foreground">{title}</h3>
              <dl className="mt-2 space-y-1.5 text-[12.5px]">
                {rows.map(([k, v]) => (
                  <div key={k}><dt className="text-[10.5px] uppercase tracking-wider text-cosmic-500">{k}</dt><dd className="text-foreground">{v}</dd></div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[12px] text-cosmic-400">{t("kt.reportLead")}</p>
      </Page>

      {/* 6 · numerology */}
      <Page n={7} total={total} title={t("rep.numTitle")}>
        <H2>{t("rep.numTitle")}</H2>
        <Lead>{t("rep.numAbout")}</Lead>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {([[t("rep.moolank"), m, reading.moolank], [t("rep.bhagyank"), b, reading.bhagyank], ...(nm ? [[t("rep.nameNumber"), nm, reading.name!]] : [])] as [string, number, number[]][]).map(([label, n, chain]) => (
            <div key={label} className="rounded-xl border border-line bg-surface p-3.5">
              <Label>{label}</Label>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-serif text-[40px] text-gold lining-nums">{n}</span>
                {chain.length > 1 && <span className="text-[11px] text-cosmic-500 lining-nums">{chain.join(" → ")}</span>}
              </div>
              <p className="mt-1.5 text-[12px] text-cosmic-200">{t("rep.ruler")}: {pick(NUMBERS[n].graha, lang)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-line bg-surface p-4 text-[12.5px]">
          <p className="font-serif text-[16px] text-foreground">{t("rep.moolank")} {m} · {pick(NUMBERS[m].graha, lang)}</p>
          <p className="mt-1 text-cosmic-200">{pick(NUMBERS[m].traits, lang)}</p>
          <p className="mt-2 text-cosmic-400">
            {t("rep.deity")}: {pick(NUMBERS[m].deity, lang)} · {t("rep.day")}: {pick(NUMBERS[m].day, lang)} · {t("rep.colour")}: {pick(NUMBERS[m].colour, lang)}
          </p>
          <p className="mt-1.5 text-cosmic-200"><span className="font-medium text-foreground">{t("rep.remedy")}:</span> {pick(NUMBERS[m].remedy, lang)}</p>
          {b !== m && (<>
            <p className="mt-3 font-serif text-[16px] text-foreground">{t("rep.bhagyank")} {b} · {pick(NUMBERS[b].graha, lang)}</p>
            <p className="mt-1 text-cosmic-200">{pick(NUMBERS[b].traits, lang)}</p>
          </>)}
        </div>

        <div className="mt-5 grid grid-cols-[180px_1fr] gap-6">
          <div>
            <Label>{t("rep.loshuTitle")}</Label>
            <div className="mt-2 grid grid-cols-3 border border-[#c9a46a]">
              {LOSHU_LAYOUT.map((n) => (
                <div key={n} className="relative flex h-[56px] items-center justify-center border border-[#e3d2b4] font-serif text-[18px] text-foreground">
                  <span className="absolute left-1 top-0.5 text-[9px] text-cosmic-500">{n}</span>
                  {reading.grid[n].length ? String(n).repeat(reading.grid[n].length) : ""}
                </div>
              ))}
            </div>
          </div>
          <div className="text-[12.5px]">
            <p className="text-cosmic-300">{t("rep.loshuAbout")}</p>
            <p className="mt-3 font-medium text-foreground">{t("rep.missing")}</p>
            {reading.missing.length === 0 ? (
              <p className="text-cosmic-200">{t("rep.noneMissing")}</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {reading.missing.map((n) => (
                  <li key={n} className="text-cosmic-200"><span className="font-semibold text-gold">{n}</span> · {pick(NUMBERS[n].missing, lang)} <span className="text-cosmic-400">{pick(NUMBERS[n].remedy, lang)}</span></li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <p className="mt-5 font-medium text-foreground">{t("rep.planes")}</p>
        <ul className="mt-1 grid grid-cols-2 gap-x-8 gap-y-1 text-[12px]">
          {PLANES.filter((p) => !p.yoga || reading.planes.find((x) => x.id === p.id)?.complete).map((p) => {
            const done = reading.planes.find((x) => x.id === p.id)!.complete;
            return (
              <li key={p.id} className="text-cosmic-200">
                <span className="font-medium text-foreground">{pick(p.name, lang)}</span> ({done ? t("rep.complete") : t("rep.incomplete")}): {pick(done ? p.complete : p.missing, lang)}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-[12.5px] text-cosmic-200">
          <span className="font-medium text-foreground">{t("rep.personalYear")} {reading.personalYear.year}: {last(reading.personalYear.chain)}</span> · {pick(PERSONAL_YEAR[last(reading.personalYear.chain)], lang)}
        </p>
      </Page>

      {/* 7 · questions to take to Sadhak */}
      <Page n={8} total={total} title={t("rep.askTitle")}>
        <H2>{t("rep.askTitle")}</H2>
        <Lead>{t("rep.askLead")}</Lead>
        <ol className="mt-5 space-y-3">
          {questions.map((q, i) => (
            <li key={i} className="flex items-baseline gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-[13.5px] leading-relaxed text-foreground">
              <span className="w-4 shrink-0 font-semibold text-gold tabular-nums">{i + 1}.</span>
              <span>{q}</span>
            </li>
          ))}
        </ol>
        <div className="mx-auto mt-14 max-w-[520px] text-center">
          <div className="mx-auto h-px w-24 bg-[#c9a46a]" />
          <p className="mt-6 font-serif text-[22px] text-gold">sadhak.ai</p>
          <p className="mt-1 text-[12.5px] text-cosmic-400">{t("v4.heroLabel")}</p>
        </div>
        <p className="absolute inset-x-[60px] bottom-[64px] text-[10.5px] leading-relaxed text-cosmic-500">{t("rep.disclaimer")}</p>
      </Page>
    </div>
  );
});
