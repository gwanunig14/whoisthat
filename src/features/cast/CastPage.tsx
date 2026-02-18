/* =========================================================
   CastPage — T018: UI shell | T022: cast fetch on mount
   T025: actor selection | T032: return-to-search button
   ========================================================= */

import { useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppState } from "../../state/store";
import { getMovieCredits } from "../../services/imdbClient";
import { toUserMessage } from "../../utils/errors";
import { formatCharacterName, formatMovieTitle } from "../../utils/formatters";
import type { CastMember } from "../../types/imdb";

export default function CastPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const { selectedMovie, castList, loading, errors } = state;

  const isLoading = loading["cast"] === true;
  const castError = errors["cast"] ?? null;
  const hasCast = castList.length > 0;

  // Fetch cast on mount (or when movieId changes)
  useEffect(() => {
    if (!movieId) return;

    let cancelled = false;

    async function fetchCast() {
      if (!movieId) return;
      dispatch({ type: "SET_ERROR", key: "cast", message: null });
      dispatch({ type: "SET_LOADING", key: "cast", value: true });

      try {
        const cast = await getMovieCredits(movieId);
        if (!cancelled) {
          dispatch({ type: "SET_CAST_LIST", payload: cast });
        }
      } catch (err) {
        if (!cancelled) {
          dispatch({
            type: "SET_ERROR",
            key: "cast",
            message: toUserMessage(err),
          });
        }
      } finally {
        if (!cancelled) {
          dispatch({ type: "SET_LOADING", key: "cast", value: false });
        }
      }
    }

    fetchCast();
    return () => {
      cancelled = true;
    };
  }, [movieId, dispatch]);

  /** Select an actor and navigate to their results page. */
  const handleSelectActor = useCallback(
    (member: CastMember) => {
      dispatch({ type: "SELECT_ACTOR", payload: member });
      navigate(`/actor/${member.actorId}`);
    },
    [dispatch, navigate],
  );

  const handleBackToSearch = useCallback(() => {
    navigate("/search");
  }, [navigate]);

  const movieTitle = selectedMovie
    ? formatMovieTitle(selectedMovie.title, selectedMovie.releaseYear)
    : "Movie";

  return (
    <main className="page page--cast" aria-label="Cast list">
      <header className="page__header">
        <button
          className="btn btn--back"
          onClick={handleBackToSearch}
          aria-label="Back to search"
        >
          ← Back to search
        </button>
        <h1 className="page__title">
          Cast of <em>{movieTitle}</em>
        </h1>
        <p className="page__subtitle">
          Select an actor to see your movie overlap.
        </p>
      </header>

      <section
        className="cast-list-section"
        aria-live="polite"
        aria-label="Cast members"
      >
        {isLoading && (
          <div className="loading-state" aria-label="Loading cast">
            <span className="spinner" aria-hidden="true" />
            <p>Loading cast…</p>
          </div>
        )}

        {castError && !isLoading && (
          <div className="error-state" role="alert">
            <p className="error-message">{castError}</p>
            <button
              className="btn btn--ghost"
              onClick={() => {
                dispatch({ type: "SET_ERROR", key: "cast", message: null });
                dispatch({ type: "SET_CAST_LIST", payload: [] });
                // Re-trigger fetch by pushing same URL
                navigate(`/cast/${movieId}`, { replace: true });
              }}
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !castError && !hasCast && (
          <div className="empty-state" role="status">
            <p>No cast information found for this movie.</p>
          </div>
        )}

        {hasCast && !isLoading && (
          <ul className="cast-list" aria-label="Cast members list">
            {castList.map((member) => (
              <li key={member.actorId} className="cast-list__item">
                <button
                  className="actor-card"
                  onClick={() => handleSelectActor(member)}
                  aria-label={`Select ${member.actorName}, ${formatCharacterName(member.characterName)}`}
                >
                  {member.profileImageUrl && (
                    <img
                      className="actor-card__photo"
                      src={member.profileImageUrl}
                      alt={`${member.actorName} photo`}
                      width={48}
                      height={48}
                      loading="lazy"
                    />
                  )}
                  <div className="actor-card__info">
                    <span className="actor-card__name">{member.actorName}</span>
                    <span className="actor-card__character">
                      {formatCharacterName(member.characterName)}
                    </span>
                  </div>
                  <span className="actor-card__arrow" aria-hidden="true">
                    →
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
