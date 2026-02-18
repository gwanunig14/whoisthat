# Data Model: IMDb Actor Lookup Experience

## Entity: LinkedUserAccount

- **Description**: Current user link state to IMDb and access context for ratings.
- **Fields**:
  - `accountId` (string, required)
  - `displayName` (string, optional)
  - `linkStatus` (enum: `unlinked`, `linking`, `linked`, `error`)
  - `accessToken` (string, optional, transient)
  - `tokenExpiresAt` (datetime, optional)
- **Validation**:
  - Personalized features require `linkStatus=linked` and non-expired token.

## Entity: MovieSearchResult

- **Description**: Movie candidate returned by title search.
- **Fields**:
  - `movieId` (string, required, canonical IMDb identifier)
  - `title` (string, required)
  - `releaseYear` (number, optional)
  - `posterUrl` (string, optional)
- **Validation**:
  - `movieId` and `title` must be present to display/select.

## Entity: SelectedMovie

- **Description**: Active movie context chosen by the user.
- **Fields**:
  - `movieId` (string, required)
  - `title` (string, required)
  - `releaseYear` (number, optional)
  - `selectedAt` (datetime, required)
- **Validation**:
  - Selecting a new movie clears prior cast and actor result state.

## Entity: CastMember

- **Description**: Actor-role item for selected movie cast list.
- **Fields**:
  - `actorId` (string, required)
  - `actorName` (string, required)
  - `characterName` (string, optional)
  - `billingOrder` (number, optional)
- **Validation**:
  - `actorName` required for render.
  - Missing `characterName` displays a fallback label (`Character unavailable`).

## Entity: ActorFilmographyEntry

- **Description**: One title in selected actor’s filmography.
- **Fields**:
  - `movieId` (string, required)
  - `title` (string, required)
  - `releaseYear` (number, optional)
  - `creditType` (string, optional)
- **Validation**:
  - Entries lacking canonical `movieId` are excluded from overlap matching but can still appear in full-filmography display.

## Entity: UserRatingEntry

- **Description**: One title from linked user’s IMDb ratings list.
- **Fields**:
  - `movieId` (string, required)
  - `title` (string, required)
  - `ratingValue` (number, optional)
  - `ratedAt` (datetime, optional)
- **Validation**:
  - `movieId` required for overlap matching.

## Entity: SeenMatchResult

- **Description**: Overlap title between actor filmography and user ratings.
- **Fields**:
  - `movieId` (string, required)
  - `title` (string, required)
  - `releaseYear` (number, optional)
  - `ratingValue` (number, optional)
- **Validation**:
  - Built from intersection of `ActorFilmographyEntry.movieId` and `UserRatingEntry.movieId`.

## Relationships

- One `LinkedUserAccount` has many `UserRatingEntry`.
- One `SelectedMovie` has many `CastMember`.
- One `CastMember` (selected actor) has many `ActorFilmographyEntry`.
- `SeenMatchResult` is derived from many-to-many overlap between `ActorFilmographyEntry` and `UserRatingEntry` by `movieId`.

## State Transitions

- **Account link**: `unlinked -> linking -> linked` or `unlinked -> linking -> error`.
- **Movie flow**: `noSelection -> movieSelected -> castLoaded`.
- **Actor flow**: `castLoaded -> actorSelected -> resultsLoaded`.
- **No match path**: `resultsLoaded(matchCount=0)` triggers informational message + full filmography fallback.
