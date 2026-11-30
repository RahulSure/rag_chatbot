/**
 * Typed API client for the Sadhak.ai FastAPI backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface SourceNode {
  page?: number;
  book?: string;
  chapter?: string;
  topic?: string;
  text_snippet: string;
  url?: string; // web-article sources link back to the original page
}

export interface QueryResponse {
  answer: string;
  sources: SourceNode[];
  model: string;
  session_id?: string;
  suggested_questions?: string[];
}

export interface ArticleListItem {
  id: string;
  slug: string;
  title: string;
  meta_description: string;
  tags: string[];
  topic: string;
  status: string;
  published_at?: string;
  cover_image_url?: string;
  language?: string;  // "en" | "hi"
}

export interface Article extends ArticleListItem {
  body_mdx: string;
  faq: { question: string; answer: string }[];
  source_books: string[];
  language?: string;
}

export interface DailyWisdom {
  text: string;
  book?: string;
  page?: number;
  chapter?: string;
  language: string;
  date: string;
}

export interface Topic {
  slug: string;
  label: string;
  label_hi: string;
  description?: string;
  chunk_count: number;
  article_count: number;
  icon?: string;
}

export interface BookMeta {
  slug: string;
  name: string;
  language: string;
  author: string;
  tags: string[];
  chunk_count: number;
  description?: string;
}

export interface SearchResult {
  text_snippet: string;
  book?: string;
  page?: number;
  chapter?: string;
  topic?: string;
  score?: number;
}

export interface TrendingQuery {
  query: string;
  count: number;
}

// ── Query ──────────────────────────────────────────────────────────────────

export class RateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RateLimitError";
  }
}

export async function sendQuery(
  question: string,
  topK = 12,
  sessionId?: string
): Promise<QueryResponse> {
  const res = await fetch(`${API_BASE}/query`, {
    method: "POST",
    credentials: "include", // signed-in users' chats are saved to their account
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, top_k: topK, stream: false, session_id: sessionId }),
  });
  if (!res.ok) {
    // Parse the FastAPI error detail if available
    let detail: string | undefined;
    try {
      const body = await res.json();
      detail = body?.detail;
    } catch {
      detail = await res.text();
    }
    if (res.status === 429) {
      throw new RateLimitError(detail ?? "Too many questions. Please wait before asking again.");
    }
    throw new Error(detail ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

/** What an answer stream sends while Sadhak writes. `text` is everything that may be shown so far. */
export type AnswerEvent =
  | { type: "status"; stage: "searching" | "writing" | "checking" }
  | { type: "text"; text: string }
  | { type: "answer"; answer: string; sources: SourceNode[]; session_id: string }
  | { type: "suggested"; questions: string[] }
  | { type: "done"; answer: string; crisis: boolean }
  | { type: "error" };

async function readEvents(res: Response, onEvent: (e: AnswerEvent) => void): Promise<void> {
  if (!res.body) throw new Error("Stream failed");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      if (!part.startsWith("data: ")) continue;
      const e = JSON.parse(part.slice(6)) as AnswerEvent;
      if (e.type === "error") throw new Error("Stream failed");
      onEvent(e);
    }
  }
}

async function postStream(path: string, body: unknown, onEvent: (e: AnswerEvent) => void): Promise<void> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 429) {
    let detail: string | undefined;
    try { detail = (await res.json())?.detail; } catch { /* plain text */ }
    throw new RateLimitError(detail ?? "Too many questions. Please wait before asking again.");
  }
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  await readEvents(res, onEvent);
}

/** A chat answer, written as the reader watches. */
export function streamChat(question: string, sessionId: string | undefined, onEvent: (e: AnswerEvent) => void, topK = 12) {
  return postStream("/query", { question, top_k: topK, stream: true, session_id: sessionId }, onEvent);
}

/** A remedies-page answer, written as the reader watches. */
export function streamRemedy(question: string, history: string, onEvent: (e: AnswerEvent) => void) {
  return postStream("/switchwords/ask/stream", { question, history }, onEvent);
}

// ── Knowledge Base ─────────────────────────────────────────────────────────

export async function getTopics(): Promise<Topic[]> {
  const res = await fetch(`${API_BASE}/topics`, { next: { revalidate: 3600 } });
  if (!res.ok) return [];
  return res.json();
}

export async function getBooks(): Promise<BookMeta[]> {
  const res = await fetch(`${API_BASE}/books`, { next: { revalidate: 3600 } });
  if (!res.ok) return [];
  return res.json();
}

// ── Articles ───────────────────────────────────────────────────────────────

export async function getArticles(
  topic?: string,
  limit = 20,
  skip = 0,
  language?: string,
): Promise<ArticleListItem[]> {
  const params = new URLSearchParams({ status: "published", limit: String(limit), skip: String(skip) });
  if (topic) params.set("topic", topic);
  if (language) params.set("language", language);
  const res = await fetch(`${API_BASE}/articles?${params}`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export async function getArticle(slug: string): Promise<Article | null> {
  const res = await fetch(`${API_BASE}/articles/${slug}`, { next: { revalidate: 300 } });
  if (!res.ok) return null;
  return res.json();
}

// ── Daily Wisdom ───────────────────────────────────────────────────────────

export async function getDailyWisdom(): Promise<DailyWisdom | null> {
  try {
    const res = await fetch(`${API_BASE}/daily-wisdom`, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// ── Search ─────────────────────────────────────────────────────────────────

export async function semanticSearch(
  q: string,
  limit = 8,
  topic?: string
): Promise<SearchResult[]> {
  const params = new URLSearchParams({ q, limit: String(limit) });
  if (topic) params.set("topic", topic);
  const res = await fetch(`${API_BASE}/search?${params}`);
  if (!res.ok) return [];
  return res.json();
}

// ── Analytics ──────────────────────────────────────────────────────────────

export async function getTrendingQueries(limit = 10): Promise<TrendingQuery[]> {
  const res = await fetch(`${API_BASE}/analytics/trending?limit=${limit}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return [];
  return res.json();
}

// ── Astrology ──────────────────────────────────────────────────────────────

export interface Place {
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  tz: string;
  population: number;
}

export interface BirthDetails {
  name?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM, local clock time at the birthplace
  timeUnknown?: boolean;
  place: Place;
}

export interface ChartPosition {
  longitude: number;
  sign: string;
  sign_hi: string;
  degree_in_sign: number;
  nakshatra_index: number;
  nakshatra_hi: string;
  pada: number;
}

export interface ChartPlanet extends ChartPosition {
  name: string;
  name_hi: string;
  nakshatra: string;
  house: number;
  retrograde: boolean;
}

export interface DashaPeriod {
  lord: string;
  lord_hi: string;
  start: string;
  end: string;
}

export interface ChartHouse {
  house: number;
  sign: string;
  sign_hi: string;
  planets: string[];
}

export interface VargaChart {
  lagna: string;
  lagna_hi: string;
  positions: Record<string, string>;
  houses: ChartHouse[];
}

export interface MangalDosha {
  from_lagna: { house: number; dosha: boolean };
  from_moon: { house: number; dosha: boolean };
  from_venus: { house: number; dosha: boolean };
  manglik: boolean;
  cancellations: ("own_sign" | "exalted" | "jupiter")[];
  effective: boolean;
}

export interface BirthChart {
  input: { date: string; time: string; tz: string; place?: string; latitude: number; longitude: number };
  ayanamsa: { system: string; value: number };
  ascendant: ChartPosition;
  moon_sign: { sign: string; sign_hi: string };
  birth_nakshatra: { name: string; name_hi: string; pada: number };
  planets: ChartPlanet[];
  houses: ChartHouse[];
  dasha: { mahadasha: DashaPeriod | null; antardasha: DashaPeriod | null; sequence: DashaPeriod[] };
  sade_sati: { sade_sati: boolean; phase: string | null; house_from_moon: number; kantaka_sani: boolean; ashtama_sani: boolean };
  vargas: Record<string, VargaChart>;
  karakas: { karaka: string; planet: string; degree: number }[];
  ishta_devata: {
    atmakaraka: string; karakamsha: string; karakamsha_hi: string; twelfth: string; twelfth_hi: string;
    planets_in_twelfth: string[]; twelfth_lord: string; significator: string;
  };
  mangal_dosha: MangalDosha;
  ashtakavarga: { bav: Record<string, number[]>; sav: number[]; total: number };
  western: {
    ascendant: { longitude: number; sign: string; degree_in_sign: number };
    planets: { name: string; longitude: number; sign: string; degree_in_sign: number }[];
    aspects: { a: string; b: string; aspect: string; orb: number }[];
  };
}

export interface Panchang {
  tithi: { name: string; paksha: string; number: number };
  nakshatra: { name: string; name_hi?: string; pada: number };
  yoga: { name: string };
  karana: { name: string };
  vara: string;
  date: string;
}

export async function searchPlaces(q: string, limit = 8): Promise<Place[]> {
  const res = await fetch(`${API_BASE}/astro/places?${new URLSearchParams({ q, limit: String(limit) })}`);
  if (!res.ok) return [];
  return res.json();
}

export async function getBirthChart(details: BirthDetails): Promise<BirthChart> {
  const res = await fetch(`${API_BASE}/astro/chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      date: details.date,
      time: details.timeUnknown ? "12:00" : details.time,
      latitude: details.place.latitude,
      longitude: details.place.longitude,
      tz: details.place.tz,
      place: details.place.name,
    }),
  });
  if (!res.ok) throw new Error(`Chart request failed: ${res.status}`);
  return res.json();
}

export async function getPanchang(place: Place): Promise<Panchang | null> {
  const params = new URLSearchParams({ lat: String(place.latitude), lon: String(place.longitude), tz: place.tz });
  const res = await fetch(`${API_BASE}/astro/panchang?${params}`);
  if (!res.ok) return null;
  return res.json();
}

export interface TimeSpan {
  start: string; // ISO time with the place's offset
  end: string;
}

export interface Muhurat {
  date: string;
  weekday: string;
  weekday_lord: string;
  tz: string;
  sunrise: string;
  sunset: string;
  next_sunrise: string;
  brahma_muhurta: TimeSpan;
  abhijit: TimeSpan;
  rahu_kaal: TimeSpan;
  yamaganda: TimeSpan;
  gulika: TimeSpan;
  horas: (TimeSpan & { lord: string; day: boolean })[];
  choghadiya: (TimeSpan & { name: string; lord: string; quality: "best" | "good" | "neutral" | "avoid"; day: boolean })[];
}

/** The Vedic day running now at a place; null where the Sun does not rise or set. */
export async function getMuhurat(place: Place): Promise<Muhurat | null> {
  const params = new URLSearchParams({ lat: String(place.latitude), lon: String(place.longitude), tz: place.tz });
  const res = await fetch(`${API_BASE}/astro/muhurat?${params}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}


function birthBody(d: BirthDetails) {
  return {
    date: d.date,
    time: d.timeUnknown ? "12:00" : d.time,
    latitude: d.place.latitude,
    longitude: d.place.longitude,
    tz: d.place.tz,
    place: d.place.name,
  };
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} failed: ${res.status}`);
  return res.json();
}

export interface Koota {
  koota: string;
  max: number;
  points: number;
  groom: string | number;
  bride: string | number;
}

export interface MatchResult {
  kootas: Koota[];
  total: number;
  max: number;
  doshas: { bhakoot: { present: boolean; cancelled: boolean }; nadi: { present: boolean; cancelled: boolean } };
  mangal: { groom: MangalDosha; bride: MangalDosha; balanced: boolean };
  groom: Pick<BirthChart, "ascendant" | "moon_sign" | "birth_nakshatra" | "mangal_dosha">;
  bride: Pick<BirthChart, "ascendant" | "moon_sign" | "birth_nakshatra" | "mangal_dosha">;
}

export function matchKundli(groom: BirthDetails, bride: BirthDetails): Promise<MatchResult> {
  return postJson("/astro/match", { groom: birthBody(groom), bride: birthBody(bride) });
}

export interface MoonReading {
  nakshatra: string;
  nakshatra_hi: string;
  nakshatra_index: number;
  moon_sign: string;
  moon_sign_hi: string;
  tara: string;
  tara_number: number;
  tara_quality: "good" | "avoid" | "mixed";
  moon_house: number;
  chandra: "good" | "hard" | "neutral";
  chandrashtama: boolean;
}

export interface DayOutlook {
  natal: { nakshatra: string; nakshatra_hi: string; nakshatra_index: number; pada: number; moon_sign: string; moon_sign_hi: string; lagna: string; lagna_hi: string };
  now: MoonReading & { at: string };
  week: (MoonReading & { date: string; sunrise: string })[];
  chakra: { tara: string; number: number; quality: string; nakshatras: { index: number; name: string; name_hi: string }[] }[];
  dasha: BirthChart["dasha"];
  sade_sati: BirthChart["sade_sati"];
}

export function getMyDay(birth: BirthDetails, here?: Place | null): Promise<DayOutlook> {
  return postJson("/astro/day", {
    birth: birthBody(birth),
    ...(here ? { latitude: here.latitude, longitude: here.longitude, tz: here.tz } : {}),
  });
}

export interface Varshaphal {
  year: number;
  age: number;
  pravesh: string;
  varsha_lagna: { sign: string; sign_hi: string };
  muntha: { sign: string; sign_hi: string; house: number; favourable: boolean };
  chart: Pick<BirthChart, "ascendant" | "planets" | "houses" | "moon_sign" | "birth_nakshatra">;
}

export function getVarshaphal(birth: BirthDetails, year: number): Promise<Varshaphal> {
  return postJson("/astro/varshaphal", { birth: birthBody(birth), year });
}

export interface CalendarDay {
  date: string;
  weekday: string;
  sunrise: string;
  tithi: number;
  paksha: "Shukla" | "Krishna";
  nakshatra: string;
  nakshatra_hi: string;
  phase: number;
  events: string[];
}

export async function getCalendar(year: number, month: number, place: Place): Promise<{ days: CalendarDay[]; tz: string } | null> {
  const params = new URLSearchParams({
    year: String(year), month: String(month), lat: String(place.latitude), lon: String(place.longitude), tz: place.tz,
  });
  const res = await fetch(`${API_BASE}/astro/calendar?${params}`);
  if (!res.ok) return null;
  return res.json();
}

export interface SwitchWordResult {
  title: string;
  topic: string | null;
  switch_words: string[];
  excerpt: string;
}

export async function findSwitchWords(q: string, limit = 8): Promise<SwitchWordResult[]> {
  const res = await fetch(`${API_BASE}/switchwords?${new URLSearchParams({ q, limit: String(limit) })}`);
  if (!res.ok) return [];
  return res.json();
}

/** Sadhak's remedy for what the user is going through, from the remedy library only. Throws "limit" on 429. */
export async function askRemedy(question: string, history = ""): Promise<{ answer: string; crisis: boolean }> {
  const res = await fetch(`${API_BASE}/switchwords/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history }),
  });
  if (res.status === 429) throw new Error("limit");
  if (!res.ok) throw new Error("failed");
  return res.json();
}

// ──────────────────────────────────────────────────────────────────────────────
// Accounts (optional Google sign-in). The session is an httpOnly cookie set by
// the API, so these calls — and sendQuery — must send credentials.
// ──────────────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name?: string | null;
  picture?: string | null;
}

export interface ProfileData {
  birth?: BirthDetails | null;
  place?: Place | null;
  japa?: Record<string, unknown> | null;
  updated_at?: string | null;
}

export interface ConversationSummary {
  id: string;
  title: string;
  updated_at: string;
  turn_count: number;
}

export interface ConversationTurn {
  q: string;
  a: string;
  sources: SourceNode[];
  suggested: string[];
  ts?: string;
}

export interface ConversationDetail {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  turns: ConversationTurn[];
}

const withCreds: RequestInit = { credentials: "include" };

export interface FeedbackIn {
  kind: "answer" | "remedy" | "site";
  rating?: "up" | "down";
  message?: string;
  page?: string;
  question?: string;
  answer?: string;
  lang?: string;
  visitor?: string;
}

/** A thumbs up or down on an answer, or a note about the site. */
export async function sendFeedback(fb: FeedbackIn): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/feedback`, {
      ...withCreds,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fb),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function loginWithGoogle(credential: string): Promise<User> {
  const res = await fetch(`${API_BASE}/auth/google`, {
    ...withCreds,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.detail ?? "Sign-in failed");
  return res.json();
}

/** The signed-in user, or null for visitors (and when the API is unreachable). */
export async function getMe(): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, withCreds);
    return res.ok ? res.json() : null;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  await fetch(`${API_BASE}/auth/logout`, { ...withCreds, method: "POST" }).catch(() => undefined);
}

export async function getProfile(): Promise<ProfileData | null> {
  const res = await fetch(`${API_BASE}/me/profile`, withCreds);
  return res.ok ? res.json() : null;
}

export async function updateProfile(data: Partial<ProfileData>): Promise<void> {
  await fetch(`${API_BASE}/me/profile`, {
    ...withCreds,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function listConversations(limit = 30): Promise<ConversationSummary[]> {
  const res = await fetch(`${API_BASE}/me/conversations?limit=${limit}`, withCreds);
  return res.ok ? res.json() : [];
}

export async function getConversation(id: string): Promise<ConversationDetail | null> {
  const res = await fetch(`${API_BASE}/me/conversations/${encodeURIComponent(id)}`, withCreds);
  return res.ok ? res.json() : null;
}

export async function deleteConversation(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/me/conversations/${encodeURIComponent(id)}`, { ...withCreds, method: "DELETE" });
  return res.ok;
}

// ──────────────────────────────────────────────────────────────────────────────
// Ganga: diyas floated between sadhaks (signed in only)
// ──────────────────────────────────────────────────────────────────────────────

export type DiyaKind = "seeking" | "sharing" | "gratitude" | "prayer" | "partner";

export interface GangaProfile {
  name: string;
  languages: ("en" | "hi")[];
  practices: string[];
  by_kundli: boolean;
  tz: string;
}

export interface MaitriReason {
  code: "shared_practice" | "moon_friends" | "tara_good" | "same_gana" | "moolank_friends" | "loshu_complement";
  items?: string[];
  a?: string | number;
  b?: string | number;
  gana?: string;
}

export interface CaughtDiya {
  id: string;
  kind: DiyaKind;
  text: string;
  lang: "en" | "hi";
  from: string;
  created_at: string;
  action: "blessed" | "passed" | "replied" | "reported" | null;
  thread: string | null;
  maitri: { score: number; reasons: MaitriReason[]; by_kundli: boolean };
}

export interface MyDiya {
  id: string;
  kind: DiyaKind;
  text: string;
  status: "floating" | "settled" | "removed";
  created_at: string;
  blessings: number;
  replies: number;
  sadhak_blessed: boolean;
}

export interface GangaThreadSummary {
  id: string;
  with: string;
  diya_text: string;
  updated_at: string;
  last: string;
  unread: boolean;
  closed: boolean;
}

export interface GangaThread {
  id: string;
  with: string;
  diya_text: string;
  closed: boolean;
  letters: { id: string; mine: boolean; text: string; created_at: string }[];
}

/** A request the river refused, with the reason code the page explains (contact, crisis, float_limit …). */
export class GangaError extends Error {
  constructor(public code: string, public status: number) {
    super(code);
  }
}

async function ganga<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}/ganga${path}`, {
    ...withCreds,
    ...init,
    headers: init.body ? { "Content-Type": "application/json" } : undefined,
  });
  if (!res.ok) {
    const detail = (await res.json().catch(() => null))?.detail;
    throw new GangaError(typeof detail === "object" && detail?.code ? detail.code : String(res.status), res.status);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

const post = (body?: unknown): RequestInit => ({ method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });

export const gangaApi = {
  me: () => ganga<{ profile: GangaProfile | null; unread?: number }>("/me"),
  join: (body: {
    name: string; languages: ("en" | "hi")[]; practices: string[]; adult: boolean; accept_rules: boolean; tz: string;
    birth?: { date: string; time: string; latitude: number; longitude: number; tz: string } | null;
  }) => ganga<{ profile: GangaProfile }>("/me", { method: "PUT", body: JSON.stringify(body) }),
  leave: () => ganga<void>("/me", { method: "DELETE" }),
  float: (kind: DiyaKind, text: string) => ganga<MyDiya>("/diyas", post({ kind, text })),
  mine: () => ganga<MyDiya[]>("/diyas/mine"),
  catch: () => ganga<{ diyas: CaughtDiya[]; share: number; left: number }>("/catch"),
  bless: (id: string) => ganga<{ ok: boolean }>(`/catches/${id}/bless`, post()),
  pass: (id: string) => ganga<{ ok: boolean }>(`/catches/${id}/pass`, post()),
  reply: (id: string, text: string) => ganga<{ thread: string }>(`/catches/${id}/reply`, post({ text })),
  reportDiya: (id: string, reason = "other") => ganga<{ ok: boolean }>(`/catches/${id}/report`, post({ reason })),
  threads: () => ganga<GangaThreadSummary[]>("/threads"),
  thread: (id: string) => ganga<GangaThread>(`/threads/${id}`),
  send: (id: string, text: string) => ganga<{ ok: boolean }>(`/threads/${id}/letters`, post({ text })),
  block: (id: string) => ganga<{ ok: boolean }>(`/threads/${id}/block`, post()),
  reportThread: (id: string, reason = "other") => ganga<{ ok: boolean }>(`/threads/${id}/report`, post({ reason })),
};
