import "dotenv/config";
import express, { type Request, type Response } from "express";
import path from "node:path";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerStorageProxy } from "./storageProxy";
import { registerFirebaseAuthRoutes } from "./firebaseAuth";
import { registerAdminUserRoutes } from "./adminUsers";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { createCorsMiddleware } from "./cors";
import { registerCouponShareRoutes } from "../couponShares";

const API_FOOTBALL_RESOURCES = new Set(["leagues", "fixtures", "odds/live", "teams", "countries"]);
const API_FOOTBALL_QUERY_KEYS = new Set(["current", "live", "timezone", "date", "fixture", "search"]);
const API_FOOTBALL_QUERY_VALUE = /^[^\u0000-\u001F\u007F]{1,128}$/;
const API_ODDS_QUERY_KEYS = new Set(["regions", "markets", "oddsFormat"]);
const API_ODDS_QUERY_VALUE = /^[^\u0000-\u001F\u007F]{1,256}$/;
const HIGHLIGHTLY_RESOURCES = new Set([
  "matches",
  "highlights",
  "events",
  "statistics",
  "box-score",
  "lineups",
  "teams",
  "players",
  "leagues",
  "countries",
  "odds",
  "bookmakers",
  "standings",
  "head-2-head",
  "last-five-games",
]);
const HIGHLIGHTLY_ID_RESOURCES = new Set(["matches", "highlights", "events", "statistics", "box-score", "lineups", "teams", "players", "leagues", "countries", "bookmakers"]);
const HIGHLIGHTLY_QUERY_KEYS = new Set([
  "leagueName",
  "leagueId",
  "date",
  "timezone",
  "season",
  "homeTeamId",
  "awayTeamId",
  "homeTeamName",
  "awayTeamName",
  "countryCode",
  "countryName",
  "limit",
  "offset",
  "oddsType",
  "bookmakerId",
  "matchId",
  "bookmakerName",
  "teamId",
  "teamName",
  "playerId",
  "position",
]);
const HIGHLIGHTLY_QUERY_VALUE = /^[^\u0000-\u001F\u007F]{1,256}$/;
const highlightlyCache = new Map<string, { expiresAt: number; body: string; contentType: string; rateLimit?: string; remaining?: string }>();
const SPORTAPI_PATH = /^(?:fixtures\/(?:date\/\d{4}-\d{2}-\d{2}|live)|leagues(?:\/\d+)?|standings\/\d+|teams(?:\/\d+)?|players(?:\/\d+)?|basketball\/(?:games|leagues|standings|teams|players)(?:\/[^/]+)?|hockey\/(?:games|leagues|standings|teams|players)(?:\/[^/]+)?)$/;
const SPORTAPI_QUERY_VALUE = /^[^\u0000-\u001F\u007F]{1,256}$/;
const FOOTBALL_DATA_PATH = /^(?:matches|matches\/\d+|competitions|competitions\/\d+(?:\/(?:matches|standings|teams|scorers))?|teams(?:\/\d+)?|areas)$/;
const FOOTBALL_DATA_QUERY_VALUE = /^[^\u0000-\u001F\u007F]{1,256}$/;

async function proxyApiFootball(req: Request, res: Response) {
  const resource = [req.params.resource, req.params.subresource].filter(Boolean).join("/");
  if (!API_FOOTBALL_RESOURCES.has(resource)) {
    res.status(404).json({ error: "API-Football endpoint not found" });
    return;
  }
  const apiKey = process.env.API_FOOTBALL_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: "API-Football is not configured" });
    return;
  }
  const upstreamUrl = new URL(resource, "https://v3.football.api-sports.io/");
  for (const [key, value] of Object.entries(req.query)) {
    if (!API_FOOTBALL_QUERY_KEYS.has(key) || typeof value !== "string" || !API_FOOTBALL_QUERY_VALUE.test(value)) {
      res.status(400).json({ error: "Invalid API-Football query" });
      return;
    }
    upstreamUrl.searchParams.set(key, value);
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const upstream = await fetch(upstreamUrl, {
      headers: { Accept: "application/json", "x-apisports-key": apiKey },
      signal: controller.signal,
    });
    const body = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.send(body);
  } catch {
    res.status(502).json({ error: "API-Football unavailable" });
  } finally {
    clearTimeout(timeout);
  }
}

async function proxyTheOddsApi(req: Request, res: Response, resource: string) {
  const apiKey = process.env.THE_ODDS_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: "The Odds API is not configured" });
    return;
  }
  const upstreamUrl = new URL(`/v4/${resource}`, "https://api.the-odds-api.com");
  upstreamUrl.searchParams.set("apiKey", apiKey);
  for (const [key, value] of Object.entries(req.query)) {
    if (!API_ODDS_QUERY_KEYS.has(key) || typeof value !== "string" || !API_ODDS_QUERY_VALUE.test(value)) {
      res.status(400).json({ error: "Invalid The Odds API query" });
      return;
    }
    upstreamUrl.searchParams.set(key, value);
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const upstream = await fetch(upstreamUrl, { headers: { Accept: "application/json" }, signal: controller.signal });
    const body = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.send(body);
  } catch {
    res.status(502).json({ error: "The Odds API unavailable" });
  } finally {
    clearTimeout(timeout);
  }
}

function isAllowedHighlightlyPath(resource: string) {
  const segments = resource.split("/");
  if (segments.length === 1) return HIGHLIGHTLY_RESOURCES.has(segments[0]);
  if (segments.length === 2) return HIGHLIGHTLY_ID_RESOURCES.has(segments[0]) && /^\d+$/.test(segments[1]);
  if (segments.length === 3) return (segments[0] === "teams" && segments[1] === "statistics" && /^\d+$/.test(segments[2])) || (segments[0] === "players" && segments[1] === "statistics" && /^\d+$/.test(segments[2]));
  return false;
}

function highlightlyCacheTtl(resource: string) {
  if (resource === "countries") return 12 * 60 * 60 * 1000;
  if (resource === "leagues" || resource === "teams" || resource === "bookmakers") return 30 * 60 * 1000;
  if (resource === "odds") return 10 * 60 * 1000;
  if (resource === "standings" || resource === "statistics" || resource === "lineups" || resource === "box-score") return 10 * 60 * 1000;
  return 2 * 60 * 1000;
}

async function proxyHighlightly(req: Request, res: Response) {
  const resource = [req.params.resource, req.params.subresource, req.params.id].filter(Boolean).join("/");
  if (!isAllowedHighlightlyPath(resource)) {
    res.status(404).json({ error: "Highlightly endpoint not found" });
    return;
  }
  const apiKey = process.env.HIGHLIGHTLY_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: "Highlightly is not configured" });
    return;
  }
  const upstreamUrl = new URL(resource, "https://soccer.highlightly.net/");
  for (const [key, value] of Object.entries(req.query)) {
    if (!HIGHLIGHTLY_QUERY_KEYS.has(key) || typeof value !== "string" || !HIGHLIGHTLY_QUERY_VALUE.test(value)) {
      res.status(400).json({ error: "Invalid Highlightly query" });
      return;
    }
    if (["limit", "offset", "leagueId", "season", "homeTeamId", "awayTeamId", "bookmakerId", "matchId", "teamId", "playerId"].includes(key) && !/^\d+$/.test(value)) {
      res.status(400).json({ error: "Invalid Highlightly numeric query" });
      return;
    }
    upstreamUrl.searchParams.set(key, value);
  }
  const cacheKey = upstreamUrl.toString();
  const cached = highlightlyCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.status(200).setHeader("Content-Type", cached.contentType).setHeader("x-highlightly-cache", "HIT");
    if (cached.rateLimit) res.setHeader("x-ratelimit-requests-limit", cached.rateLimit);
    if (cached.remaining) res.setHeader("x-ratelimit-requests-remaining", cached.remaining);
    res.send(cached.body);
    return;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const headers: Record<string, string> = { Accept: "application/json", "x-rapidapi-key": apiKey };
    const rapidApiHost = process.env.HIGHLIGHTLY_API_HOST?.trim();
    if (rapidApiHost) headers["x-rapidapi-host"] = rapidApiHost;
    const upstream = await fetch(upstreamUrl, { headers, signal: controller.signal });
    const body = await upstream.text();
    const contentType = upstream.headers.get("content-type") || "application/json";
    res.status(upstream.status).setHeader("Content-Type", contentType).setHeader("x-highlightly-cache", "MISS");
    const rateLimit = upstream.headers.get("x-ratelimit-requests-limit") || undefined;
    const remaining = upstream.headers.get("x-ratelimit-requests-remaining") || undefined;
    if (rateLimit) res.setHeader("x-ratelimit-requests-limit", rateLimit);
    if (remaining) res.setHeader("x-ratelimit-requests-remaining", remaining);
    if (upstream.ok) highlightlyCache.set(cacheKey, { expiresAt: Date.now() + highlightlyCacheTtl(resource), body, contentType, rateLimit, remaining });
    res.send(body);
  } catch {
    res.status(502).json({ error: "Highlightly unavailable" });
  } finally {
    clearTimeout(timeout);
  }
}

async function proxySportApi(req: Request, res: Response) {
  const resource = [req.params["0"], req.params.resource, req.params.subresource, req.params.id].filter(Boolean).join("/");
  if (!SPORTAPI_PATH.test(resource)) {
    res.status(404).json({ error: "SportAPI.ai endpoint not found" });
    return;
  }
  const apiKey = process.env.SPORTAPI_AI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: "SportAPI.ai is not configured" });
    return;
  }
  const upstreamUrl = new URL(`api/${resource}`, "https://sportapi.ai/");
  for (const [key, value] of Object.entries(req.query)) {
    if (typeof value !== "string" || !SPORTAPI_QUERY_VALUE.test(value)) {
      res.status(400).json({ error: "Invalid SportAPI.ai query" });
      return;
    }
    upstreamUrl.searchParams.set(key, value);
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const upstream = await fetch(upstreamUrl, {
      headers: { Accept: "application/json", "X-Api-Key": apiKey },
      signal: controller.signal,
    });
    const body = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.send(body);
  } catch {
    res.status(502).json({ error: "SportAPI.ai unavailable" });
  } finally {
    clearTimeout(timeout);
  }
}

async function proxyFootballData(req: Request, res: Response) {
  const resource = [req.params["0"], req.params.resource, req.params.subresource, req.params.id].filter(Boolean).join("/");
  if (!FOOTBALL_DATA_PATH.test(resource)) {
    res.status(404).json({ error: "football-data.org endpoint not found" });
    return;
  }
  const apiKey = process.env.FOOTBALL_DATA_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: "football-data.org is not configured" });
    return;
  }
  const upstreamUrl = new URL(`v4/${resource}`, "https://api.football-data.org/");
  for (const [key, value] of Object.entries(req.query)) {
    if (typeof value !== "string" || !FOOTBALL_DATA_QUERY_VALUE.test(value)) {
      res.status(400).json({ error: "Invalid football-data.org query" });
      return;
    }
    upstreamUrl.searchParams.set(key, value);
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const upstream = await fetch(upstreamUrl, { headers: { Accept: "application/json", "X-Auth-Token": apiKey }, signal: controller.signal });
    const body = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.send(body);
  } catch {
    res.status(502).json({ error: "football-data.org unavailable" });
  } finally {
    clearTimeout(timeout);
  }
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.use(createCorsMiddleware());
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  registerFirebaseAuthRoutes(app);
  registerAdminUserRoutes(app);
  registerCouponShareRoutes(app);
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, provider: "firebase", timestamp: Date.now() });
  });
  app.get("/api/sports/football/:resource", proxyApiFootball);
  app.get("/api/sports/football/:resource/:subresource", proxyApiFootball);
  app.get("/api/sports/odds/sports", (req, res) => proxyTheOddsApi(req, res, "sports"));
  app.get("/api/sports/odds/sports/:sportKey/odds", (req, res) => proxyTheOddsApi(req, res, `sports/${encodeURIComponent(req.params.sportKey)}/odds`));
  app.get("/api/sports/odds/sports/:sportKey/events/:eventId/odds", (req, res) => proxyTheOddsApi(req, res, `sports/${encodeURIComponent(req.params.sportKey)}/events/${encodeURIComponent(req.params.eventId)}/odds`));
  app.get("/api/sports/highlightly/:resource", proxyHighlightly);
  app.get("/api/sports/highlightly/:resource/:subresource", proxyHighlightly);
  app.get("/api/sports/highlightly/:resource/:subresource/:id", proxyHighlightly);
  app.get("/api/sports/sportapi/*", proxySportApi);
  app.get("/api/sports/football-data/*", proxyFootballData);
  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));

  const clientDirectory = path.resolve(process.cwd(), "dist/client");
  app.use(express.static(clientDirectory));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/manus-storage/")) return next();
    res.sendFile(path.join(clientDirectory, "index.html"), (error) => {
      if (error) next(error);
    });
  });
  const port = parseInt(process.env.PORT || "3000", 10);
  server.listen(port, "0.0.0.0", () => console.log(`[api] server listening on ${port}`));
}

startServer().catch((error) => {
  console.error("[api] server failed to start", error);
  process.exitCode = 1;
});
