/* =========================================================
   ActorResultsPage
   T024: UI shell | T026: filmography fetch | T027: ratings fetch
   T028: overlap render | T029: no-match state
   T030: full filmography fallback | T034: edge cases
   ========================================================= */

import { useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppState } from "../../state/store";
import { getActorFilmography, getUserRatings } from "../../services/imdbClient";
import { computeSeenMatches } from "../../services/matchingService";
import { toUserMessage } from "../../utils/errors";
import {
  formatMovieTitle,
  formatYear,
  formatRating,
  formatMovieCount,
} from "../../utils/formatters";
import type { ActorFilmographyEntry, UserRatingEntry } from "../../types/imdb";

export default function ActorResultsPage() {
  const { actorId } = useParams<{ actorId: string }>();
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const {
    selectedActor,
    selectedMovie,
    filmography,
    matchResults,
    loading,
    errors,
  } = state;

  const isLoadingFilmography = loading["filmography"] === true;
  const isLoadingRatings = loading["ratings"] === true;
  const isLoading = isLoadingFilmography || isLoadingRatings;
  const filmographyError = errors["filmography"] ?? null;
  const ratingsError = errors["ratings"] ?? null;
  const anyError = filmographyError ?? ratingsError ?? null;

  const hasMatches = matchResults.length > 0;
  const hasFilmography = filmography.length > 0;
  const dataReady = !isLoading && !anyError;

  // Fetch filmography + ratings in parallel on mount
  useEffect(() => {
    if (!actorId) return;

    let cancelled = false;

    async function fetchData() {
      if (!actorId) return;
      dispatch({ type: "SET_ERROR", key: "filmography", message: null });
      dispatch({ type: "SET_ERROR", key: "ratings", message: null });
      dispatch({ type: "SET_LOADING", key: "filmography", value: true });
      dispatch({ type: "SET_LOADING", key: "ratings", value: true });

      const [filmographyResult, ratingsResult] = await Promise.allSettled([
        getActorFilmography(actorId),
        getUserRatings(),
      ]);

      if (cancelled) return;

      let resolvedFilmography: ActorFilmographyEntry[] = [];
      let resolvedRatings: UserRatingEntry[] = [];

      if (filmographyResult.status === "fulfilled") {
        resolvedFilmography = filmographyResult.value;
        dispatch({ type: "SET_FILMOGRAPHY", payload: resolvedFilmography });
      } else {
        dispatch({
          type: "SET_ERROR",
          key: "filmography",
          message: toUserMessage(filmographyResult.reason),
        });
      }
      dispatch({ type: "SET_LOADING", key: "filmography", value: false });

      if (ratingsResult.status === "fulfilled") {
        resolvedRatings = ratingsResult.value;
        dispatch({ type: "SET_RATINGS", payload: resolvedRatings });
      } else {
        dispatch({
          type: "SET_ERROR",
          key: "ratings",
          message: toUserMessage(ratingsResult.reason),
        });
      }
      dispatch({ type: "SET_LOADING", key: "ratings", value: false });

      // Compute matches only when both resolved
      if (
        filmographyResult.status === "fulfilled" &&
        ratingsResult.status === "fulfilled"
      ) {
        const matches = computeSeenMatches(
          resolvedFilmography,
          resolvedRatings,
        );
        dispatch({ type: "SET_MATCH_RESULTS", payload: matches });
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actorId]);

  const handleBackToCast = useCallback(() => {
    if (selectedMovie) {
      navigate(`/cast/${selectedMovie.movieId}`);
    } else {
      navigate("/search");
    }
  }, [navigate, selectedMovie]);

  const handleBackToSearch = useCallback(() => {
    navigate("/search");
  }, [navigate]);

  const actorName = selectedActor?.actorName ?? "Actor";

  return (
    <main className="page page--actor-results" aria-label="Actor results">
      <header className="page__header">
        <div className="page__nav">
          <button
            className="btn btn--back"
            onClick={handleBackToCast}
            aria-label="Back to cast list"
          >
            ← Back to cast
          </button>
          <button
            className="btn btn--ghost btn--small"
            onClick={handleBackToSearch}
            aria-label="Back to search"
          >
            Search again
          </button>
        </div>
        <h1 className="page__title">{actorName}</h1>
      </header>

      <section aria-live="polite" aria-label="Actor results content">
        {isLoading && (
          <div className="loading-state" aria-label="Loading results">
            <span className="spinner" aria-hidden="true" />
            <p>Loading actor data…</p>
          </div>
        )}

        {anyError && !isLoading && (
          <div className="error-state" role="alert">
            <p className="error-message">{anyError}</p>
            <button
              className="btn btn--ghost"
              onClick={() => {
                dispatch({
                  type: "SET_ERROR",
                  key: "filmography",
                  message: null,
                });
                dispatch({ type: "SET_ERROR", key: "ratings", message: null });
                // Re-trigger by replacing route
                navigate(`/actor/${actorId}`, { replace: true });
              }}
            >
              Retry
            </button>
          </div>
        )}

        {dataReady && hasMatches && (
          <div className="results-section">
            <h2 className="results-section__heading">
              Movies you've seen with {actorName}{" "}
              <span className="results-section__count">
                ({formatMovieCount(matchResults.length)})
              </span>
            </h2>
            <ul className="match-list" aria-label="Movies seen with actor">
              {matchResults.map((match) => (
                <li key={match.movieId} className="match-list__item">
                  <article className="match-card">
                    <div className="match-card__main">
                      <span className="match-card__title">
                        {formatMovieTitle(match.title, match.releaseYear)}
                      </span>
                      {match.characterName && (
                        <span className="match-card__character">
                          as {match.characterName}
                        </span>
                      )}
                    </div>
                    <div className="match-card__meta">
                      {match.releaseYear && (
                        <span className="match-card__year">
                          {match.releaseYear}
                        </span>
                      )}
                      {match.userRating != null && (
                        <span
                          className="match-card__rating"
                          aria-label={`Your rating: ${match.userRating}`}
                        >
                          ★ {formatRating(match.userRating)}
                        </span>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* T029: no-match state — show full filmography as fallback (T030) */}
        {dataReady && !hasMatches && hasFilmography && (
          <div
            className="no-match-section"
            role="status"
            aria-label="No matches found"
          >
            <div className="no-match-section__message">
              <p>
                You haven't rated any movies featuring{" "}
                <strong>{actorName}</strong> yet.
              </p>
              <p>
                Here is their full filmography — maybe something will look
                familiar.
              </p>
            </div>

            <h2 className="results-section__heading">
              Full filmography{" "}
              <span className="results-section__count">
                ({formatMovieCount(filmography.length)})
              </span>
            </h2>
            <ul className="filmography-list" aria-label="Full filmography">
              {filmography.map((entry) => (
                <li key={entry.movieId} className="filmography-list__item">
                  <article className="filmography-card">
                    <span className="filmography-card__title">
                      {formatMovieTitle(entry.title, entry.releaseYear)}
                    </span>
                    {entry.releaseDate && (
                      <span className="filmography-card__year">
                        {formatYear(entry.releaseDate)}
                      </span>
                    )}
                  </article>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* T034: edge case — no filmography data at all */}
        {dataReady && !hasMatches && !hasFilmography && !anyError && (
          <div className="empty-state" role="status">
            <p>No filmography data available for this actor.</p>
          </div>
        )}
      </section>
    </main>
  );
}
