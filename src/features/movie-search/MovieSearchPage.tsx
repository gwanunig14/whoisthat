/* =========================================================
   MovieSearchPage — T017: UI shell | T020: search submission
   T021 (selectedMovie state) lives in store.ts | T023: error states
   ========================================================= */

import { useState, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../../state/store";
import { searchMovies } from "../../services/imdbClient";
import { toUserMessage } from "../../utils/errors";
import { formatMovieTitle } from "../../utils/formatters";
import type { MovieSearchResult } from "../../types/imdb";
export default function MovieSearchPage() {
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const { movieSearchResults, loading, errors } = state;

  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isSearching = loading["movieSearch"] === true;
  const searchError = errors["movieSearch"] ?? null;
  const hasResults = movieSearchResults.length > 0;
  const isEmpty = submitted && !isSearching && !searchError && !hasResults;

  // Auto-focus the input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /** Submit search query to IMDb API. */
  const handleSearch = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = query.trim();
      if (!trimmed) return;

      setSubmitted(true);
      dispatch({ type: "SET_ERROR", key: "movieSearch", message: null });
      dispatch({ type: "SET_LOADING", key: "movieSearch", value: true });

      try {
        const results = await searchMovies(trimmed);
        dispatch({ type: "SET_MOVIE_SEARCH_RESULTS", payload: results });
      } catch (err) {
        dispatch({
          type: "SET_ERROR",
          key: "movieSearch",
          message: toUserMessage(err),
        });
        dispatch({ type: "SET_MOVIE_SEARCH_RESULTS", payload: [] });
      } finally {
        dispatch({ type: "SET_LOADING", key: "movieSearch", value: false });
      }
    },
    [query, dispatch],
  );

  /** Select a movie and navigate to cast list. */
  const handleSelectMovie = useCallback(
    (movie: MovieSearchResult) => {
      const selected = {
        movieId: movie.movieId,
        title: movie.title,
        releaseYear: movie.releaseYear,
        posterUrl: movie.posterUrl,
        selectedAt: new Date().toISOString(),
      };
      dispatch({ type: "SELECT_MOVIE", payload: selected });
      navigate(`/cast/${movie.movieId}`);
    },
    [dispatch, navigate],
  );

  return (
    <main className="page page--search" aria-label="Movie search">
      <header className="page__header">
        <h1 className="page__title">Search Movies</h1>
        <p className="page__subtitle">Find a movie to explore its cast.</p>
      </header>

      <form
        className="search-form"
        onSubmit={handleSearch}
        role="search"
        aria-label="Movie search form"
      >
        <div className="search-form__group">
          <label htmlFor="movie-query" className="visually-hidden">
            Movie title
          </label>
          <input
            ref={inputRef}
            id="movie-query"
            className="search-form__input"
            type="search"
            placeholder="Enter a movie title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-label="Movie title"
            disabled={isSearching}
          />
          <button
            className="btn btn--primary search-form__submit"
            type="submit"
            disabled={isSearching || !query.trim()}
            aria-busy={isSearching}
          >
            {isSearching ? "Searching…" : "Search"}
          </button>
        </div>
      </form>

      <section
        className="search-results"
        aria-label="Search results"
        aria-live="polite"
      >
        {isSearching && (
          <div className="loading-state" aria-label="Loading">
            <span className="spinner" aria-hidden="true" />
            <p>Searching IMDb…</p>
          </div>
        )}

        {searchError && !isSearching && (
          <div className="error-state" role="alert">
            <p className="error-message">{searchError}</p>
            <button
              className="btn btn--ghost"
              onClick={() => {
                dispatch({
                  type: "SET_ERROR",
                  key: "movieSearch",
                  message: null,
                });
                setSubmitted(false);
              }}
            >
              Try again
            </button>
          </div>
        )}

        {isEmpty && (
          <div className="empty-state" role="status">
            <p>
              No movies found for <strong>"{query}"</strong>. Try a different
              title.
            </p>
          </div>
        )}

        {hasResults && !isSearching && (
          <ul className="results-list" aria-label="Movie results">
            {movieSearchResults.map((movie) => (
              <li key={movie.movieId} className="results-list__item">
                <button
                  className="movie-card"
                  onClick={() => handleSelectMovie(movie)}
                  aria-label={`Select ${formatMovieTitle(movie.title, movie.releaseYear)}`}
                >
                  {movie.posterUrl && (
                    <img
                      className="movie-card__poster"
                      src={movie.posterUrl}
                      alt={`${movie.title} poster`}
                      width={48}
                      height={72}
                      loading="lazy"
                    />
                  )}
                  <div className="movie-card__info">
                    <span className="movie-card__title">{movie.title}</span>
                    {movie.releaseYear && (
                      <span className="movie-card__year">
                        {movie.releaseYear}
                      </span>
                    )}
                  </div>
                  <span className="movie-card__arrow" aria-hidden="true">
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
