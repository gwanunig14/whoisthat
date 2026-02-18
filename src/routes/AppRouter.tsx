/* =========================================================
   App Router — route map with auth-guarded transitions
   ========================================================= */

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAppState } from "../state/store";
import LandingPage from "../features/landing/LandingPage";
import MovieSearchPage from "../features/movie-search/MovieSearchPage";
import CastPage from "../features/cast/CastPage";
import ActorResultsPage from "../features/actor-results/ActorResultsPage";

/** Guard: redirects to landing if the user has no linked account. */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { state } = useAppState();
  if (state.account.linkStatus !== "linked") {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

/** Guard: redirects to search if no movie is selected. */
function RequireMovie({ children }: { children: React.ReactNode }) {
  const { state } = useAppState();
  if (!state.selectedMovie) {
    return <Navigate to="/search" replace />;
  }
  return <>{children}</>;
}

/** Guard: redirects to cast if no actor is selected. */
function RequireActor({ children }: { children: React.ReactNode }) {
  const { state } = useAppState();
  if (!state.selectedActor) {
    return (
      <Navigate
        to={
          state.selectedMovie
            ? `/cast/${state.selectedMovie.movieId}`
            : "/search"
        }
        replace
      />
    );
  }
  return <>{children}</>;
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />

      {/* Auth-required */}
      <Route
        path="/search"
        element={
          <RequireAuth>
            <MovieSearchPage />
          </RequireAuth>
        }
      />
      <Route
        path="/cast/:movieId"
        element={
          <RequireAuth>
            <RequireMovie>
              <CastPage />
            </RequireMovie>
          </RequireAuth>
        }
      />
      <Route
        path="/actor/:actorId"
        element={
          <RequireAuth>
            <RequireActor>
              <ActorResultsPage />
            </RequireActor>
          </RequireAuth>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
