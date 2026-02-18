/* =========================================================
   IMDb domain types — modelled from data-model.md
   ========================================================= */

export type LinkStatus = "unlinked" | "linking" | "linked" | "error";

export interface LinkedUserAccount {
  accountId: string;
  displayName?: string;
  linkStatus: LinkStatus;
  accessToken?: string;
  tokenExpiresAt?: string; // ISO-8601 datetime string
}

export interface MovieSearchResult {
  movieId: string;
  title: string;
  releaseYear?: number;
  posterUrl?: string;
}

export interface SelectedMovie {
  movieId: string;
  title: string;
  releaseYear?: number;
  posterUrl?: string;
  selectedAt?: string; // ISO-8601 (set on selection)
}

export interface CastMember {
  actorId: string;
  actorName: string;
  characterName?: string;
  billingOrder?: number;
  profileImageUrl?: string;
}

export interface ActorFilmographyEntry {
  movieId: string;
  title: string;
  releaseYear?: number;
  releaseDate?: string; // ISO-8601 date
  creditType?: string;
}

export interface UserRatingEntry {
  movieId: string;
  title: string;
  ratingValue?: number;
  ratedAt?: string; // ISO-8601
}

export interface SeenMatchResult {
  movieId: string;
  title: string;
  releaseYear?: number;
  ratingValue?: number;
  userRating?: number;
  characterName?: string;
}

/* =========================================================
   API response shapes (contract: imdb-openapi.yaml)
   ========================================================= */

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
}

export interface MovieSearchResponse {
  results: MovieSearchResult[];
}

export interface CreditsResponse {
  cast: CastMember[];
}

export interface FilmographyResponse {
  titles: ActorFilmographyEntry[];
}

export interface RatingsResponse {
  ratings: UserRatingEntry[];
}
