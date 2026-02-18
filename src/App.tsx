/* =========================================================
   App — wraps context provider, router, and OAuth callback
   ========================================================= */

import { useEffect } from "react";
import {
  BrowserRouter,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { AppProvider, useAppState } from "./state/store";
import { exchangeCodeForToken, loadSession } from "./services/imdbClient";
import { toUserMessage } from "./utils/errors";
import AppRouter from "./routes/AppRouter";
import "./styles/app.css";

/** Handles IMDb OAuth callback and loading/error orchestration. */
function AppShell() {
  const { dispatch } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();

  // Restore session from sessionStorage on mount
  useEffect(() => {
    const session = loadSession();
    if (session) {
      dispatch({
        type: "SET_LINK_STATUS",
        payload: {
          accountId: "restored",
          linkStatus: "linked",
          accessToken: session.accessToken,
          tokenExpiresAt: session.expiresAt,
        },
      });
    }
  }, [dispatch]);

  // Handle OAuth redirect callback (?code=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get("code");
    const error = params.get("error");

    if (error) {
      dispatch({
        type: "SET_LINK_STATUS",
        payload: { accountId: "", linkStatus: "error" },
      });
      dispatch({
        type: "SET_ERROR",
        key: "link",
        message: "IMDb account linking was denied or cancelled.",
      });
      navigate("/", { replace: true });
      return;
    }

    if (!code) return;

    dispatch({
      type: "SET_LINK_STATUS",
      payload: { accountId: "", linkStatus: "linking" },
    });
    dispatch({ type: "SET_ERROR", key: "link", message: null });
    dispatch({ type: "SET_LOADING", key: "link", value: true });

    exchangeCodeForToken(code)
      .then((token) => {
        dispatch({
          type: "SET_LINK_STATUS",
          payload: {
            accountId: "linked_user",
            linkStatus: "linked",
            accessToken: token.access_token,
          },
        });
        navigate("/search", { replace: true });
      })
      .catch((err) => {
        dispatch({
          type: "SET_LINK_STATUS",
          payload: { accountId: "", linkStatus: "error" },
        });
        dispatch({
          type: "SET_ERROR",
          key: "link",
          message: toUserMessage(err),
        });
        navigate("/", { replace: true });
      })
      .finally(() => {
        dispatch({ type: "SET_LOADING", key: "link", value: false });
      });
  }, [location.search, dispatch, navigate]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link
          to="/"
          className="app-header__logo"
          aria-label="Who Is That? — home"
        >
          Who Is That?
        </Link>
      </header>
      <AppRouter />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}
