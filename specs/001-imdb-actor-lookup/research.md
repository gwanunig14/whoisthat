# Research: IMDb Actor Lookup Experience

## Decision 1: Frontend-only static React + TypeScript architecture

- **Decision**: Implement as a React single-page application using TypeScript and Vite build tooling.
- **Rationale**: Maintains static-host deployment while improving component structure and type-safe data handling for multi-step user flows.
- **Alternatives considered**:
  - Backend API proxy: rejected because it violates static-first baseline as a required runtime.
  - Vanilla JavaScript modules: rejected in favor of stronger type safety and clearer component boundaries.

## Decision 2: OAuth-style account linking with browser session state

- **Decision**: Use IMDb account linking flow from browser and keep session credentials/tokens in transient browser storage (`sessionStorage`).
- **Rationale**: Supports required personalization (ratings overlap) without persistent backend storage.
- **Alternatives considered**:
  - Long-lived local persistence (`localStorage`): rejected due to increased token persistence risk.
  - No account link: rejected because requirements mandate linked-account personal ratings comparison.

## Decision 3: Data fetch and matching flow

- **Decision**: Execute sequential API workflow: movie search -> movie cast -> actor filmography + user ratings -> overlap calculation client-side.
- **Rationale**: Directly maps to user stories and keeps each step observable with explicit error handling and retry.
- **Alternatives considered**:
  - Pre-fetching all ratings or full filmography up front: rejected due to unnecessary network cost and slower first interaction.
  - Server-side matching: rejected because backend runtime is out of scope.

## Decision 4: UI state model and navigation

- **Decision**: Maintain explicit app state with `selectedMovie`, `selectedActor`, `castList`, `filmography`, `ratings`, and `matchResults`; render route-driven views via React Router.
- **Rationale**: Provides deterministic navigation for "back to search" and "back to selected cast" actions.
- **Alternatives considered**:
  - URL-only state with no in-memory store: rejected as it complicates preserving cast context and fallback behavior.

## Decision 5: Error and edge-case handling standards

- **Decision**: Show user-friendly inline status messages for linking failures, empty search, missing cast roles, API errors/rate limits, and no-match actor results.
- **Rationale**: Required by FR-012 and edge-case list; prevents dead-end states.
- **Alternatives considered**:
  - Generic error modals only: rejected because they obscure recovery actions.

## Resolved Clarifications

- **Technical stack**: static React + TypeScript web app with Vite (no backend runtime).
- **Persistence**: transient browser storage only.
- **Comparison key**: canonical IMDb title identifier must be used for ratings-vs-filmography overlap.
- **Navigation behavior**: actor results always offer explicit return actions to both search and selected cast.
