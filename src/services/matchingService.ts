/* =========================================================
   Matching service — computes overlap between filmography
   and user ratings by canonical IMDb movie ID.
   ========================================================= */

import type {
  ActorFilmographyEntry,
  UserRatingEntry,
  SeenMatchResult,
} from "../types/imdb";

/**
 * Returns movies that appear in both the actor's filmography
 * and the user's personal ratings list, matched by movieId.
 */
export function computeSeenMatches(
  filmography: ActorFilmographyEntry[],
  ratings: UserRatingEntry[],
): SeenMatchResult[] {
  const ratingsByMovieId = new Map(ratings.map((r) => [r.movieId, r]));

  const matches: SeenMatchResult[] = [];

  for (const entry of filmography) {
    if (!entry.movieId) continue; // skip entries without canonical id
    const rated = ratingsByMovieId.get(entry.movieId);
    if (rated) {
      matches.push({
        movieId: entry.movieId,
        title: entry.title,
        releaseYear: entry.releaseYear,
        ratingValue: rated.ratingValue,
        userRating: rated.ratingValue,
      });
    }
  }

  // Sort by release year descending, then alphabetically for ties
  return matches.sort((a, b) => {
    const yearDiff = (b.releaseYear ?? 0) - (a.releaseYear ?? 0);
    return yearDiff !== 0 ? yearDiff : a.title.localeCompare(b.title);
  });
}
