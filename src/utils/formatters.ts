/* =========================================================
   Display formatters for movie / cast / actor data
   ========================================================= */

/** Returns a display label for a movie including release year if known. */
export function formatMovieTitle(title: string, releaseYear?: number): string {
  return releaseYear ? `${title} (${releaseYear})` : title;
}

/** Returns a display label for a cast credit. */
export function formatCharacterName(characterName?: string): string {
  return characterName?.trim() || "Character unavailable";
}

/** Returns a plural-aware "N movies" label. */
export function formatMovieCount(n: number): string {
  return n === 1 ? "1 movie" : `${n} movies`;
}

/** Returns a compact ISO date string as a readable year, or empty string. */
export function formatYear(isoDate?: string): string {
  if (!isoDate) return "";
  const year = new Date(isoDate).getFullYear();
  return isNaN(year) ? "" : String(year);
}

/** Returns a star string for a 1–10 rating value, e.g. "8/10". */
export function formatRating(value?: number): string {
  if (value == null) return "";
  return `${value}/10`;
}
