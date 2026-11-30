"use client";

/**
 * The river as the interface. The day's diyas drift by on the water — tap one to
 * lift it out and read it. Write your own, and it waits lit on the ghat steps
 * until you drag it onto the river and let go. Letters and your own diyas slide
 * in from the edge, so you never leave the ghat.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { HelpCircle, Mail, ScrollText, Volume2, VolumeX } from "lucide-react";
import { gangaApi, type CaughtDiya, type DiyaKind, type GangaProfile } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { track } from "@/lib/track";
import { AboutRiver } from "../AboutRiver";
import { Letters } from "../Letters";
import { MyDiyas } from "../MyDiyas";
import { ErrorNote, codeOf, fill } from "../shared";
import { useGangaUnread } from "../unread";
import { sfx, startAmbience, stopAmbience } from "./ambience";
import { ChitRoll, type RollPath } from "./ChitRoll";
import { ComposeOverlay } from "./ComposeOverlay";
import { DiyaOverlay } from "./DiyaOverlay";
import { RiverFlow } from "./RiverFlow";
import { DiyaSprite } from "./DiyaSprite";
import { LampOnWater } from "./LampOnWater";
import { Panel } from "./Panel";
import { useIsDark } from "./RiverVideo";
import { SceneBackdrop } from "./SceneBackdrop";
import { Splash } from "./Splash";

const SOUND_KEY = "sadhak_ganga_sound";
// Where your dona waits: a spot on the stone in each backdrop photograph (1696 x 960), measured in
// the photo itself so it stays on the stone however the picture is cropped to the screen.
const PHOTO = { w: 1696, h: 960 };
const GHAT_SPOT = { night: { u: 0.36, v: 0.845 }, dawn: { u: 0.205, v: 0.815 } };

/** A point of the backdrop photo on the stage, through the same object-cover crop the browser applies. */
function photoPoint(spot: { u: number; v: number }, w: number, h: number, narrow: boolean) {
  const s = Math.max(w / PHOTO.w, h / PHOTO.h);
  const dw = PHOTO.w * s;
  const dh = PHOTO.h * s;
  const posX = narrow ? 0.2 : 0.5; // STAGE_FIT: object-[20%_center] on phones, centred from 640 px up
  return { x: (w - dw) * posX + spot.u * dw, y: (h - dh) * 0.5 + spot.v * dh };
}

const ACTION_MARK: Record<string, string> = { blessed: "🙏", replied: "✉️" };

export function RiverStage({ profile, onEdit, onLeft }: { profile: GangaProfile; onEdit: () => void; onLeft: () => void }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const still = useReducedMotion() ?? false;
  const unread = useGangaUnread(true, pathname);
  const stageRef = useRef<HTMLDivElement>(null);

  const [narrow, setNarrow] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const dark = useIsDark();
  const [splash, setSplash] = useState<{ left: string; top: string; key: number } | null>(null);
  const [data, setData] = useState<{ diyas: CaughtDiya[]; share: number; left: number } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [flowOpen, setFlowOpen] = useState(false); // a diya is held: the HUD steps back
  const [compose, setCompose] = useState<{ initial: { kind: DiyaKind; text: string } | null; error: string | null } | null>(null);
  const [pending, setPending] = useState<{ kind: DiyaKind; text: string } | null>(null);
  const [rollIn, setRollIn] = useState<{ path: RollPath; next: { kind: DiyaKind; text: string } } | null>(null);
  const [ghatKey, setGhatKey] = useState(0); // remounts the ghat diya so a missed drop springs back
  const [sail, setSail] = useState<{ x: number; y: number; entry: { x: number; y: number } | null; end: number } | null>(null);
  const [floated, setFloated] = useState(0);
  const [panel, setPanel] = useState<"mine" | "letters" | "about" | null>(null);
  const [thread, setThread] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [sound, setSound] = useState(false);
  const busyRef = useRef(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  useEffect(() => {
    gangaApi.catch().then(setData).catch((e) => setLoadError(codeOf(e)));
  }, []);

  useEffect(() => {
    const measure = () => {
      const w = stageRef.current?.clientWidth ?? window.innerWidth;
      setNarrow(w < 640);
      setBox({ w, h: stageRef.current?.clientHeight ?? window.innerHeight });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // The river remembers whether this visitor likes its sound; audio may only start on a tap.
  useEffect(() => {
    let wants = false;
    try { wants = localStorage.getItem(SOUND_KEY) === "1"; } catch { /* no storage */ }
    if (!wants) return;
    const begin = () => { startAmbience(); setSound(true); };
    window.addEventListener("pointerdown", begin, { once: true });
    return () => window.removeEventListener("pointerdown", begin);
  }, []);
  useEffect(() => stopAmbience, []);

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    if (next) startAmbience(); else stopAmbience();
    try { localStorage.setItem(SOUND_KEY, next ? "1" : "0"); } catch { /* fine */ }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selected) setSelected(null);
      else if (compose) setCompose(null);
      else if (panel) setPanel(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, compose, panel]);

  const say = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }, []);

  const ghat = photoPoint(dark === false ? GHAT_SPOT.dawn : GHAT_SPOT.night, box.w, box.h, narrow);

  async function floatNow(drop?: { px: number; py: number }) {
    if (!pending || busyRef.current) return;
    busyRef.current = true;
    const rect = stageRef.current?.getBoundingClientRect();
    try {
      await gangaApi.float(pending.kind, pending.text);
      track("diya_floated");
      try { navigator.vibrate?.(30); } catch { /* no haptics */ }
      setPending(null);
      setFloated((n) => n + 1);
      if (rect && !still) {
        if (drop) {
          // carried onto the water: it is already there
          const at = { x: drop.px * rect.width, y: drop.py * rect.height };
          setSail({ ...at, entry: null, end: rect.width + 160 });
          setSplash({ left: `${at.x}px`, top: `${at.y}px`, key: Date.now() });
          sfx("plip");
        } else {
          // tapped on the stone: it steps off the ghat into the river, then the current takes it
          const entry = { x: Math.min(rect.width * 0.92, ghat.x + rect.width * 0.14), y: Math.max(rect.height * 0.6, ghat.y - rect.height * 0.08) };
          setSail({ x: ghat.x, y: ghat.y, entry, end: rect.width + 160 });
          setTimeout(() => { setSplash({ left: `${entry.x}px`, top: `${entry.y}px`, key: Date.now() }); sfx("plip"); }, 1100);
        }
      }
      say(t("ganga.stage.floated"));
    } catch (e) {
      setCompose({ initial: pending, error: codeOf(e) });
      setPending(null);
      setGhatKey((k) => k + 1);
    } finally {
      busyRef.current = false;
    }
  }

  // The river's queue: unanswered diyas arrive one by one; answered ones rest at the ghat.
  const queue = (data?.diyas ?? []).filter((d) => !d.action);
  const acted = (data?.diyas ?? []).filter((d) => d.action === "blessed" || d.action === "replied");
  const selectedDiya = acted.find((d) => d.id === selected) ?? null;
  const merge = (next: CaughtDiya) =>
    setData((cur) => cur && { ...cur, diyas: cur.diyas.map((x) => (x.id === next.id ? next : x)) });

  const openThread = (id: string) => {
    setSelected(null);
    setThread(id);
    setPanel("letters");
  };

  return (
    <div
      ref={stageRef}
      className="ganga-scene relative h-[calc(100dvh-4rem)] min-h-[34rem] w-full overflow-hidden"
      onPointerMove={(e) => {
        const r = stageRef.current?.getBoundingClientRect();
        if (!r) return;
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        my.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
    >
      <SceneBackdrop mx={mx} my={my} still={still} narrow={narrow} />

      {/* the river brings the day's diyas one at a time */}
      {data && (
        <RiverFlow queue={queue} holdsMore={Math.max(0, queue.length - 4) + (data.left ?? 0)}
                   onAct={merge} onToast={say} onOpenChange={setFlowOpen} stageRef={stageRef} />
      )}

      {/* diyas already answered today, resting at the ghat's edge */}
      {acted.length > 0 && (
        <div className="absolute left-3 top-16 z-10">
          <p className="ganga-caption text-[11px] opacity-80">{t("ganga.flow.answered")}</p>
          <div className="mt-0.5 flex gap-0.5">
            {acted.map((d, i) => (
              <button key={d.id} type="button" onClick={() => setSelected(d.id)}
                      aria-label={`${fill(t("ganga.stage.diyaFrom"), { name: d.from })} (${d.action})`}
                      className="relative rounded-full p-0.5 transition-[filter] hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
                <DiyaSprite size={46} seed={i + 4} chit={false} />
                <span aria-hidden="true" className="absolute -right-0.5 -top-1 text-[10px] drop-shadow">{ACTION_MARK[d.action!]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* a freshly floated dona: off the stone into the river, then away with the current */}
      <AnimatePresence>
        {sail && (
          <motion.div key="sail" className="pointer-events-none absolute left-0 top-0 z-20" aria-hidden="true"
                      initial={{ x: sail.x, y: sail.y, scale: 1, opacity: 1 }}
                      animate={sail.entry
                        ? { x: [sail.x, (sail.x + sail.entry.x) / 2, sail.entry.x, sail.end],
                            y: [sail.y, sail.entry.y - 44, sail.entry.y, sail.entry.y - 26],
                            scale: [1, 1.04, 0.92, 0.72] }
                        : { x: [sail.x, sail.end], y: [sail.y, sail.y - 24], scale: [0.95, 0.72] }}
                      exit={{ opacity: 0 }}
                      transition={sail.entry
                        ? { duration: 13, times: [0, 0.045, 0.09, 1], ease: ["easeOut", "easeIn", "easeInOut"] }
                        : { duration: 12, ease: "easeInOut" }}
                      onAnimationComplete={() => setSail(null)}>
            <div className="-translate-x-1/2 -translate-y-[86%]"><LampOnWater size={128} seed={2} /></div>
          </motion.div>
        )}
      </AnimatePresence>
      {splash && <Splash key={splash.key} left={splash.left} top={splash.top} />}

      {/* your written diya, lit and waiting on the ghat's stone ledge: tap it, or drag it onto the water */}
      {pending && (
        <div key={ghatKey} className="absolute z-20 -translate-x-1/2 -translate-y-[90%]"
             style={{ left: ghat.x, top: ghat.y, visibility: box.w ? "visible" : "hidden" }}>
          <motion.div
            drag={!still}
            dragMomentum={false}
            whileDrag={{ scale: 1.12 }}
            whileHover={{ scale: 1.05 }}
            onTap={() => floatNow()}
            onDragEnd={(_, info) => {
              const r = stageRef.current?.getBoundingClientRect();
              if (!r) return;
              const px = (info.point.x - r.left) / r.width;
              const py = (info.point.y - r.top) / r.height;
              if (py > 0.5 && py < 0.97 && px > (narrow ? 0.05 : 0.3)) floatNow({ px, py });
              else setGhatKey((k) => k + 1);
            }}
            className="cursor-grab touch-none active:cursor-grabbing"
            initial={still ? undefined : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            <DiyaSprite size={128} seed={5} grounded />
          </motion.div>
          {/* the hint sits above the dona, kept on screen near either edge */}
          <p className={`ganga-caption absolute bottom-full mb-2 w-52 text-[13px] leading-snug ${ghat.x < 120 ? "left-0 text-left" : ghat.x > box.w - 120 ? "right-0 text-right" : "left-1/2 -translate-x-1/2 text-center"}`}>
            {still ? t("ganga.stage.setAfloatHint") : t("ganga.stage.dragHint")}
          </p>
          <button type="button" onClick={() => floatNow()} className="sr-only focus:not-sr-only focus:mt-2 focus:block focus:rounded-full focus:bg-black/50 focus:px-3 focus:py-1 focus:text-xs focus:text-white">
            {t("ganga.stage.setAfloat")}
          </button>
        </div>
      )}

      {/* a written chit, rolled, flying into its dona on the ghat */}
      {rollIn && (
        <ChitRoll from={rollIn.path.from} to={rollIn.path.to} onDone={() => {
          setPending(rollIn.next);
          setGhatKey((k) => k + 1);
          setRollIn(null);
          sfx("plip");
        }} />
      )}

      {/* captions on the water */}
      {loadError && <div className="absolute left-1/2 top-[46%] w-full max-w-md -translate-x-1/2 px-4"><ErrorNote code={loadError} /></div>}
      {!loadError && data && queue.length === 0 && !pending && (
        <p className="absolute left-1/2 top-[46%] w-full max-w-md -translate-x-1/2 px-6 text-center leading-relaxed text-white/85 drop-shadow">
          {t("ganga.stage.quiet")}
        </p>
      )}
      {data && data.share > 3 && (
        <p className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-black/30 px-3 py-1 text-xs text-[#ffd27a] backdrop-blur-sm">
          {t("ganga.brahma")}
        </p>
      )}

      {/* HUD: who you are, sound, today's share, the three doors */}
      <div className="absolute left-3 top-3 flex items-center gap-0.5 rounded-full border border-[#f3dcae]/30 bg-black/45 py-1 pl-3.5 pr-1 backdrop-blur-sm sm:gap-1 sm:pl-4 sm:pr-1.5">
        <span className="text-sm text-[#d9cdb4]">
          <span className="hidden sm:inline">{t("ganga.signedAs")} </span><span className="font-serif italic text-[#f0cf92]">{profile.name}</span>
        </span>
        <button type="button" onClick={onEdit} className="rounded-full px-2 py-1 text-xs text-[#bdb296] hover:text-[#f3dcae]">{t("ganga.edit")}</button>
        <button type="button"
                onClick={async () => { if (window.confirm(t("ganga.leaveConfirm"))) { await gangaApi.leave().catch(() => undefined); onLeft(); } }}
                className="rounded-full px-2 py-1 text-xs text-[#9a9079] hover:text-[#f3dcae]">
          {t("ganga.leave")}
        </button>
      </div>
      <div className="absolute right-3 top-3 flex items-center gap-2">
        {data && (
          <span className="rounded-full border border-[#f3dcae]/30 bg-black/45 px-3 py-1.5 text-sm text-[#e8dcc2] backdrop-blur-sm lining-nums"
                title={data.left > 0 ? fill(t("ganga.catchLeft"), { n: data.left }) : t("ganga.catchDone")}>
            🪔 {data.diyas.length}/{data.share}
          </span>
        )}
        <button type="button" onClick={toggleSound} aria-pressed={sound}
                aria-label={sound ? t("ganga.stage.soundOn") : t("ganga.stage.soundOff")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#f3dcae]/30 bg-black/45 text-[#d9cdb4] backdrop-blur-sm hover:text-[#ffd27a]">
          {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <button type="button" onClick={() => setPanel("about")} aria-label={t("ganga.about.open")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#f3dcae]/30 bg-black/45 text-[#d9cdb4] backdrop-blur-sm hover:text-[#ffd27a]">
          <HelpCircle size={16} />
        </button>
      </div>
      <div className={`absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-center gap-2.5 p-3 transition-opacity duration-300 sm:justify-end sm:p-5 ${flowOpen ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        <button type="button" onClick={() => setCompose({ initial: pending, error: null })} className="btn-ganga px-6 py-2.5 text-sm">
          <span aria-hidden="true">🪔</span> {t("ganga.stage.write")}
        </button>
        <button type="button" onClick={() => setPanel("mine")} className="btn-ganga px-5 py-2.5 text-sm opacity-90">
          <ScrollText size={15} aria-hidden="true" /> {t("ganga.tabMine")}
        </button>
        <button type="button" onClick={() => { setThread(null); setPanel("letters"); }} className="btn-ganga px-5 py-2.5 text-sm opacity-90">
          <Mail size={15} aria-hidden="true" /> {t("ganga.tabLetters")}
          {unread > 0 && <span className="rounded-full bg-[#e2bf84] px-1.5 text-xs font-semibold text-black lining-nums">{unread}</span>}
        </button>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.p key="toast" role="status" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute bottom-20 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/55 px-4 py-2 text-sm text-white backdrop-blur-sm">
            {toast}
          </motion.p>
        )}
      </AnimatePresence>

      {/* overlays */}
      <AnimatePresence>
        {selectedDiya && (
          <DiyaOverlay key={selectedDiya.id} diya={selectedDiya} onClose={() => setSelected(null)} onOpenThread={openThread}
                       onChange={(next) => setData((cur) => cur && { ...cur, diyas: cur.diyas.map((x) => (x.id === next.id ? next : x)) })} />
        )}
        {compose && (
          <ComposeOverlay key="compose" initial={compose.initial} error={compose.error} stageRef={stageRef} onClose={() => setCompose(null)}
                          onLight={(kind, text, edge) => {
                            setCompose(null);
                            const stage = stageRef.current;
                            if (edge && stage && !still) {
                              setPending(null);
                              setRollIn({ path: { from: edge, to: { x: ghat.x, y: ghat.y - 40 } }, next: { kind, text } });
                            } else {
                              setPending({ kind, text });
                              setGhatKey((k) => k + 1);
                            }
                          }} />
        )}
        {panel === "mine" && (
          <Panel key="mine" title="ganga.tabMine" onClose={() => setPanel(null)}><MyDiyas version={floated} /></Panel>
        )}
        {panel === "letters" && (
          <Panel key="letters" title="ganga.tabLetters" onClose={() => setPanel(null)}><Letters open={thread} onOpen={setThread} /></Panel>
        )}
        {panel === "about" && (
          <Panel key="about" title="ganga.about.open" onClose={() => setPanel(null)}><AboutRiver /></Panel>
        )}
      </AnimatePresence>
    </div>
  );
}
