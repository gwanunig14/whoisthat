/* =========================================================
   IMDb API client — wraps Fetch API against imdb-openapi.yaml
   ========================================================= */

/// <reference types="vite/client" />
import { ImdbApiError } from "../utils/errors";
import type {
  TokenResponse,
  MovieSearchResult,
  CastMember,
  ActorFilmographyEntry,
  UserRatingEntry,
} from "../types/imdb";

// ── Config ────────────────────────────────────────────────

const API_BASE =
  (import.meta.env.VITE_IMDB_API_BASE as string) ?? "https://api.imdb.com";
const CLIENT_ID = (import.meta.env.VITE_IMDB_CLIENT_ID as string) ?? "";
const REDIRECT_URI =
  (import.meta.env.VITE_IMDB_REDIRECT_URI as string) ??
  `${window.location.origin}/auth/callback`;

const SESSION_KEY = "imdb_session";

// ── Session helpers ───────────────────────────────────────

interface StoredSession {
  accessToken: string;
  expiresAt: string;
}

export function saveSession(token: TokenResponse): void {
  const expiresAt = token.expires_in
    ? new Date(Date.now() + token.expires_in * 1000).toISOString()
    : "";
  const session: StoredSession = { accessToken: token.access_token, expiresAt };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as StoredSession;
    if (session.expiresAt && new Date(session.expiresAt) <= new Date()) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function getAccessToken(): string | null {
  return loadSession()?.accessToken ?? null;
}

// ── OAuth helpers ─────────────────────────────────────────

/** Returns the IMDb OAuth authorize URL for starting the link flow. */
export function buildAuthorizeUrl(): string {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "user_ratings",
  });
  return `${API_BASE}/oauth/authorize?${params.toString()}`;
}

/** Exchanges an authorization code for an access token and persists it. */
export async function exchangeCodeForToken(
  code: string,
): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: REDIRECT_URI,
    client_id: CLIENT_ID,
  });

  const res = await fetchWithRetry(`${API_BASE}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  const token = (await res.json()) as TokenResponse;
  saveSession(token);
  return token;
}

// ── Fetch wrapper with retry ──────────────────────────────

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

async function fetchWithRetry(
  url: string,
  init?: RequestInit,
  attempt = 0,
): Promise<Response> {
  const res = await fetch(url, init);

  if (!res.ok) {
    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < MAX_RETRIES) {
      await delay(RETRY_DELAY_MS * (attempt + 1));
      return fetchWithRetry(url, init, attempt + 1);
    }
    throw new ImdbApiError(
      `IMDb API error ${res.status}: ${res.statusText}`,
      res.status,
      retryable,
    );
  }

  return res;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Adds Authorization header using session token. Throws if no session. */
function authedHeaders(): HeadersInit {
  const token = getAccessToken();
  if (!token)
    throw new ImdbApiError(
      "Not authenticated. Please link your IMDb account.",
      401,
    );
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

// ── API methods ───────────────────────────────────────────

/** Searches movies by title query. Returns unwrapped results array. */
export async function searchMovies(
  query: string,
): Promise<MovieSearchResult[]> {
  const params = new URLSearchParams({ q: query, type: "movie" });
  const res = await fetchWithRetry(
    `${API_BASE}/titles/search?${params.toString()}`,
    {
      headers: authedHeaders(),
    },
  );
  const data = (await res.json()) as { results: MovieSearchResult[] };
  return data.results ?? [];
}

/** Fetches cast list for a movie. Returns unwrapped cast array. */
export async function getMovieCredits(movieId: string): Promise<CastMember[]> {
  const res = await fetchWithRetry(
    `${API_BASE}/titles/${encodeURIComponent(movieId)}/credits`,
    {
      headers: authedHeaders(),
    },
  );
  const data = (await res.json()) as { cast: CastMember[] };
  return data.cast ?? [];
}

/** Fetches an actor's filmography. Returns unwrapped titles array. */
export async function getActorFilmography(
  actorId: string,
): Promise<ActorFilmographyEntry[]> {
  const res = await fetchWithRetry(
    `${API_BASE}/names/${encodeURIComponent(actorId)}/filmography`,
    {
      headers: authedHeaders(),
    },
  );
  const data = (await res.json()) as { titles: ActorFilmographyEntry[] };
  return data.titles ?? [];
}

/** Fetches linked user's personal ratings list. Returns unwrapped ratings array. */
export async function getUserRatings(): Promise<UserRatingEntry[]> {
  const res = await fetchWithRetry(`${API_BASE}/users/me/ratings`, {
    headers: authedHeaders(),
  });
  const data = (await res.json()) as { ratings: UserRatingEntry[] };
  return data.ratings ?? [];
}
