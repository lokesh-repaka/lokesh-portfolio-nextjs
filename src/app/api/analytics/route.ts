import { NextRequest, NextResponse } from "next/server";
import { get, put } from "@vercel/blob";
import crypto from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BLOB_PATH = "analytics/visits.json";
const MAX_RECENT_VISITS = 300;
const ADMIN_TOKEN = Buffer.from("lokesh:L0k3sh@Admin#2025").toString("base64");

export interface VisitRecord {
  id: string;
  timestamp: string;
  visitorHash: string;
  isNewVisitor: boolean;
  section: string;
  country: string;
  region: string;
  city: string;
  referrer: string;
  referrerRaw: string;
  device: string;
  browser: string;
  os: string;
}

export interface AnalyticsStore {
  totalViews: number;
  uniqueVisitorHashes: string[];
  dailyViews: Record<string, number>;
  sections: Record<string, number>;
  countries: Record<string, number>;
  cities: Record<string, number>;
  referrers: Record<string, number>;
  devices: Record<string, number>;
  browsers: Record<string, number>;
  recentVisits: VisitRecord[];
  updatedAt: string;
}

function createEmptyStore(): AnalyticsStore {
  return {
    totalViews: 0,
    uniqueVisitorHashes: [],
    dailyViews: {},
    sections: {},
    countries: {},
    cities: {},
    referrers: {},
    devices: {},
    browsers: {},
    recentVisits: [],
    updatedAt: new Date().toISOString(),
  };
}

let devMemoryStore: AnalyticsStore = createEmptyStore();

function hasBlobStorage(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      process.env.BLOB_STORE_ID ||
      process.env.VERCEL_OIDC_TOKEN
  );
}

async function readStore(): Promise<AnalyticsStore> {
  if (!hasBlobStorage()) {
    return devMemoryStore;
  }
  try {
    const result = await get(BLOB_PATH, { access: "private", useCache: false });
    if (result && result.statusCode === 200 && result.stream) {
      const text = await new Response(result.stream).text();
      const parsed = JSON.parse(text) as Partial<AnalyticsStore>;
      return {
        ...createEmptyStore(),
        ...parsed,
      };
    }
  } catch {
    // Blob does not exist yet on first visit
  }
  return createEmptyStore();
}

async function writeStore(store: AnalyticsStore): Promise<void> {
  store.updatedAt = new Date().toISOString();
  if (!hasBlobStorage()) {
    devMemoryStore = store;
    return;
  }
  await put(BLOB_PATH, JSON.stringify(store), {
    access: "private",
    allowOverwrite: true,
    contentType: "application/json",
  });
}

function isAuthorizedAdmin(req: NextRequest): boolean {
  const auth = req.headers.get("x-admin-auth");
  return auth === ADMIN_TOKEN;
}

function isBotUserAgent(ua: string): boolean {
  const lower = ua.toLowerCase();
  return /bot|crawler|spider|slurp|headless|lighthouse|vercel|pingdom|uptime|curl|wget|python-requests/.test(
    lower
  );
}

function parseUserAgent(ua: string): { device: string; browser: string; os: string } {
  const lower = ua.toLowerCase();

  let device = "Desktop";
  if (/ipad|tablet|playbook|silk/.test(lower)) {
    device = "Tablet";
  } else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/.test(lower)) {
    device = "Mobile";
  }

  let browser = "Other";
  if (/edg\//.test(lower)) browser = "Edge";
  else if (/opr\/|opera/.test(lower)) browser = "Opera";
  else if (/chrome|crios/.test(lower) && !/edg\//.test(lower)) browser = "Chrome";
  else if (/firefox|fxios/.test(lower)) browser = "Firefox";
  else if (/safari/.test(lower) && !/chrome|crios/.test(lower)) browser = "Safari";

  let os = "Other";
  if (/iphone|ipad|ipod/.test(lower)) os = "iOS";
  else if (/android/.test(lower)) os = "Android";
  else if (/mac os x|macintosh/.test(lower)) os = "macOS";
  else if (/windows/.test(lower)) os = "Windows";
  else if (/linux/.test(lower)) os = "Linux";

  return { device, browser, os };
}

function normalizeReferrer(rawRef: string): string {
  if (!rawRef || rawRef.trim() === "") return "Direct";
  try {
    const url = new URL(rawRef);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (host.includes("lokesh-portfolio")) return "Direct";
    if (host.includes("linkedin.com") || host.includes("lnkd.in")) return "LinkedIn";
    if (host.includes("github.com")) return "GitHub";
    if (host.includes("google.")) return "Google Search";
    if (host.includes("twitter.com") || host.includes("x.com") || host.includes("t.co"))
      return "X (Twitter)";
    if (host.includes("bing.com")) return "Bing";
    if (host.includes("reddit.com")) return "Reddit";
    if (host.includes("whatsapp.com") || host.includes("wa.me")) return "WhatsApp";
    return host;
  } catch {
    return "Direct";
  }
}

function safeDecodeHeader(val: string | null): string {
  if (!val) return "";
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (isBotUserAgent(ua)) {
      return NextResponse.json({ ok: true, ignored: "bot" });
    }

    const body = (await req.json().catch(() => ({}))) as {
      section?: string;
      referrer?: string;
      visitorId?: string;
    };

    const section = (body.section || "home").toLowerCase().slice(0, 40);
    if (section === "admin") {
      return NextResponse.json({ ok: true, ignored: "admin" });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const country = safeDecodeHeader(req.headers.get("x-vercel-ip-country")) || "Unknown";
    const region = safeDecodeHeader(req.headers.get("x-vercel-ip-country-region")) || "";
    const city = safeDecodeHeader(req.headers.get("x-vercel-ip-city")) || "Unknown";

    const rawId = body.visitorId || `${ip}|${ua.slice(0, 80)}`;
    const visitorHash = crypto
      .createHash("sha256")
      .update(`lokesh-portfolio:${rawId}`)
      .digest("hex")
      .slice(0, 12);

    const { device, browser, os } = parseUserAgent(ua);
    const referrerRaw = (body.referrer || "").slice(0, 200);
    const referrer = normalizeReferrer(referrerRaw);
    const today = new Date().toISOString().slice(0, 10);

    const store = await readStore();
    const isNewVisitor = !store.uniqueVisitorHashes.includes(visitorHash);

    store.totalViews += 1;
    if (isNewVisitor) {
      store.uniqueVisitorHashes.push(visitorHash);
      if (store.uniqueVisitorHashes.length > 5000) {
        store.uniqueVisitorHashes = store.uniqueVisitorHashes.slice(-5000);
      }
    }

    store.dailyViews[today] = (store.dailyViews[today] || 0) + 1;
    // Keep last 60 days
    const sortedDays = Object.keys(store.dailyViews).sort();
    if (sortedDays.length > 60) {
      for (const oldDay of sortedDays.slice(0, sortedDays.length - 60)) {
        delete store.dailyViews[oldDay];
      }
    }

    store.sections[section] = (store.sections[section] || 0) + 1;
    store.countries[country] = (store.countries[country] || 0) + 1;
    const cityLabel =
      city !== "Unknown" && country !== "Unknown"
        ? `${city}, ${country}`
        : country !== "Unknown"
        ? country
        : "Unknown";
    store.cities[cityLabel] = (store.cities[cityLabel] || 0) + 1;
    store.referrers[referrer] = (store.referrers[referrer] || 0) + 1;
    store.devices[device] = (store.devices[device] || 0) + 1;
    store.browsers[browser] = (store.browsers[browser] || 0) + 1;

    const record: VisitRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      visitorHash,
      isNewVisitor,
      section,
      country,
      region,
      city,
      referrer,
      referrerRaw,
      device,
      browser,
      os,
    };

    store.recentVisits = [record, ...store.recentVisits].slice(0, MAX_RECENT_VISITS);

    await writeStore(store);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Analytics POST error:", err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const store = await readStore();
    const today = new Date().toISOString().slice(0, 10);

    return NextResponse.json({
      totalViews: store.totalViews,
      uniqueVisitors: store.uniqueVisitorHashes.length,
      todayViews: store.dailyViews[today] || 0,
      dailyViews: store.dailyViews,
      sections: store.sections,
      countries: store.countries,
      cities: store.cities,
      referrers: store.referrers,
      devices: store.devices,
      browsers: store.browsers,
      recentVisits: store.recentVisits,
      updatedAt: store.updatedAt,
      storageMode: hasBlobStorage() ? "vercel-blob" : "local-memory",
    });
  } catch (err) {
    console.error("Analytics GET error:", err);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const empty = createEmptyStore();
    await writeStore(empty);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Analytics DELETE error:", err);
    return NextResponse.json({ error: "Failed to reset analytics" }, { status: 500 });
  }
}
