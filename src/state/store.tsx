/* =========================================================
   App state — Context + useReducer
   ========================================================= */

import React, { createContext, useContext, useReducer } from 'react';
import type {
  LinkedUserAccount,
  MovieSearchResult,
  SelectedMovie,
  CastMember,
  ActorFilmographyEntry,
  UserRatingEntry,
  SeenMatchResult,
} from '../types/imdb';

// ── State shape ──────────────────────────────────────────

export interface AppState {
  account: LinkedUserAccount;
  movieSearchResults: MovieSearchResult[];
  selectedMovie: SelectedMovie | null;
  castList: CastMember[];
  selectedActor: CastMember | null;
  filmography: ActorFilmographyEntry[];
  ratings: UserRatingEntry[];
  matchResults: SeenMatchResult[];
  loading: Record<string, boolean>;
  errors: Record<string, string | null>;
}

const initialState: AppState = {
  account: { accountId: '', linkStatus: 'unlinked' },
  movieSearchResults: [],
  selectedMovie: null,
  castList: [],
  selectedActor: null,
  filmography: [],
  ratings: [],
  matchResults: [],
  loading: {},
  errors: {},
};

// ── Actions ───────────────────────────────────────────────

export type AppAction =
  | { type: 'SET_LINK_STATUS'; payload: LinkedUserAccount }
  | { type: 'SET_LOADING'; key: string; value: boolean }
  | { type: 'SET_ERROR'; key: string; message: string | null }
  | { type: 'SET_MOVIE_SEARCH_RESULTS'; payload: MovieSearchResult[] }
  | { type: 'SELECT_MOVIE'; payload: SelectedMovie }
  | { type: 'SET_CAST_LIST'; payload: CastMember[] }
  | { type: 'SELECT_ACTOR'; payload: CastMember }
  | { type: 'SET_FILMOGRAPHY'; payload: ActorFilmographyEntry[] }
  | { type: 'SET_RATINGS'; payload: UserRatingEntry[] }
  | { type: 'SET_MATCH_RESULTS'; payload: SeenMatchResult[] }
  | { type: 'CLEAR_ACTOR_STATE' }
  | { type: 'CLEAR_MOVIE_STATE' };

// ── Reducer ───────────────────────────────────────────────

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LINK_STATUS':
      return { ...state, account: action.payload };

    case 'SET_LOADING':
      return { ...state, loading: { ...state.loading, [action.key]: action.value } };

    case 'SET_ERROR':
      return { ...state, errors: { ...state.errors, [action.key]: action.message } };

    case 'SET_MOVIE_SEARCH_RESULTS':
      return { ...state, movieSearchResults: action.payload };

    case 'SELECT_MOVIE':
      // Selecting a new movie clears cast and actor state (data-model.md)
      return {
        ...state,
        selectedMovie: action.payload,
        castList: [],
        selectedActor: null,
        filmography: [],
        ratings: [],
        matchResults: [],
      };

    case 'SET_CAST_LIST':
      return { ...state, castList: action.payload };

    case 'SELECT_ACTOR':
      return {
        ...state,
        selectedActor: action.payload,
        filmography: [],
        ratings: [],
        matchResults: [],
      };

    case 'SET_FILMOGRAPHY':
      return { ...state, filmography: action.payload };

    case 'SET_RATINGS':
      return { ...state, ratings: action.payload };

    case 'SET_MATCH_RESULTS':
      return { ...state, matchResults: action.payload };

    case 'CLEAR_ACTOR_STATE':
      return {
        ...state,
        selectedActor: null,
        filmography: [],
        ratings: [],
        matchResults: [],
        errors: { ...state.errors, actor: null, filmography: null, ratings: null },
      };

    case 'CLEAR_MOVIE_STATE':
      return {
        ...state,
        movieSearchResults: [],
        selectedMovie: null,
        castList: [],
        selectedActor: null,
        filmography: [],
        ratings: [],
        matchResults: [],
      };

    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used inside AppProvider');
  return ctx;
}
