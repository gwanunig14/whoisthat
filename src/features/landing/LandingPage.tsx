/* =========================================================
   LandingPage — IMDb account link CTA + linked state UI
   T016: UI shell | T019: link action + error states
   ========================================================= */

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../../state/store";
import { buildAuthorizeUrl, clearSession } from "../../services/imdbClient";

export default function LandingPage() {
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const { account, loading, errors } = state;

  const isLinking = loading["link"] === true;
  const linkError = errors["link"] ?? null;
  const isLinked = account.linkStatus === "linked";

  /** Start OAuth account link flow — redirects browser to IMDb. */
  const handleLink = useCallback(() => {
    dispatch({ type: "SET_ERROR", key: "link", message: null });
    dispatch({
      type: "SET_LINK_STATUS",
      payload: { ...account, linkStatus: "linking" },
    });
    window.location.href = buildAuthorizeUrl();
  }, [account, dispatch]);

  /** Unlink account and return to landing. */
  const handleUnlink = useCallback(() => {
    clearSession();
    dispatch({
      type: "SET_LINK_STATUS",
      payload: { accountId: "", linkStatus: "unlinked" },
    });
    dispatch({ type: "CLEAR_MOVIE_STATE" });
  }, [dispatch]);

  /** Navigate to movie search. */
  const handleGoToSearch = useCallback(() => {
    navigate("/search");
  }, [navigate]);

  return (
    <main className="page page--landing" aria-label="Landing">
      <section className="landing__hero">
        <h1 className="landing__headline">Who Is That?</h1>
        <p className="landing__tagline">
          Discover every movie you've watched with your favourite actors —
          powered by your IMDb history.
        </p>
      </section>

      <section className="landing__account" aria-label="Account linking">
        {isLinked ? (
          <div className="landing__linked">
            <p className="landing__linked-status">
              <span
                className="badge badge--success"
                aria-label="Account linked"
              >
                ✓
              </span>{" "}
              Your IMDb account is linked.
            </p>
            <div className="landing__linked-actions">
              <button
                className="btn btn--primary"
                onClick={handleGoToSearch}
                autoFocus
              >
                Search Movies
              </button>
              <button className="btn btn--ghost" onClick={handleUnlink}>
                Unlink Account
              </button>
            </div>
          </div>
        ) : (
          <div className="landing__unlinked">
            {linkError && (
              <p className="error-message" role="alert">
                {linkError}
              </p>
            )}
            <p className="landing__prompt">
              Link your IMDb account to get started.
            </p>
            <button
              className="btn btn--primary btn--large"
              onClick={handleLink}
              disabled={isLinking}
              aria-busy={isLinking}
              autoFocus
            >
              {isLinking ? "Connecting…" : "Link IMDb Account"}
            </button>
            {isLinking && (
              <p className="landing__linking-hint" aria-live="polite">
                Redirecting to IMDb — please complete the sign-in there.
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
