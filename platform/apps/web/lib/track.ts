/**
 * Usage events for the trial: page views and a few named actions, against a random
 * visitor id kept in this browser. No IP address, cookies or third-party script;
 * a browser that sends Do Not Track is never counted. Events are batched and sent
 * with sendBeacon, so tracking never slows a page down.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const VISITOR_KEY = "sadhak_visitor";

type Props = Record<string, string | number | boolean>;
let queue: { name: string; path: string; props: Props }[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

function optedOut(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.doNotTrack === "1" || (window as { doNotTrack?: string }).doNotTrack === "1";
}

export function visitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`).replace(/[^A-Za-z0-9_-]/g, "");
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

function flush() {
  timer = null;
  const visitor = visitorId();
  if (!queue.length || !visitor) return;
  const lang = document.documentElement.lang || "";
  const body = JSON.stringify({ visitor, lang, events: queue.splice(0, 25) });
  const url = `${API_BASE}/events`;
  // The session cookie comes along, so a signed-in visit is counted as signed in.
  const sent = navigator.sendBeacon?.(url, new Blob([body], { type: "text/plain" }));
  if (!sent) fetch(url, { method: "POST", body, credentials: "include", keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => undefined);
  if (queue.length) flush();
}

/** Record that something happened, e.g. track("report_downloaded", { lang: "hi" }). */
export function track(name: string, props: Props = {}) {
  if (typeof window === "undefined" || optedOut()) return;
  queue.push({ name, path: window.location.pathname, props });
  if (!timer) timer = setTimeout(flush, 1500);
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => { if (queue.length) flush(); });
}
