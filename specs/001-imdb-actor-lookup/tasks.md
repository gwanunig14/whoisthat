# Tasks: IMDb Actor Lookup Experience

**Input**: Design documents from `/specs/001-imdb-actor-lookup/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Automated tests are not explicitly required by the specification. Include implementation tasks plus independent manual validation per user story.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no unmet dependencies)
- **[Story]**: User story label (`[US1]`, `[US2]`, `[US3]`) for story-phase tasks only
- Every task includes an exact file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize React + TypeScript + Vite project scaffolding and shared primitives.

- [x] T001 Initialize npm project metadata and scripts in `package.json`
- [x] T002 Configure TypeScript compiler options for React app in `tsconfig.json`
- [x] T003 Configure Vite build and dev server in `vite.config.ts`
- [x] T004 Create HTML app mount shell in `index.html`
- [x] T005 [P] Create React entrypoint bootstrap in `src/main.tsx`
- [x] T006 [P] Create top-level app shell component in `src/App.tsx`
- [x] T007 [P] Add global modern baseline styles in `src/styles/app.css`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build core app plumbing required by all stories.

**⚠️ CRITICAL**: Complete this phase before any user story implementation.

- [x] T008 Define IMDb domain and API response TypeScript types in `src/types/imdb.ts`
- [x] T009 Implement centralized app state container and actions in `src/state/store.ts`
- [x] T010 [P] Implement shared error normalization and message mapping in `src/utils/errors.ts`
- [x] T011 [P] Implement shared data display formatters in `src/utils/formatters.ts`
- [x] T012 Implement IMDb API client methods for auth/search/cast/filmography/ratings in `src/services/imdbClient.ts`
- [x] T013 Implement overlap matching service by canonical movie id in `src/services/matchingService.ts`
- [x] T014 Implement route map and guarded transitions in `src/routes/AppRouter.tsx`
- [x] T015 Wire top-level app state and router integration in `src/App.tsx`

**Checkpoint**: Foundation complete; user stories can now be implemented.

---

## Phase 3: User Story 1 - Link account and find a movie cast (Priority: P1) 🎯 MVP

**Goal**: User links IMDb account, searches movie by title, selects one result, and views cast with actor + character.

**Independent Test**: Link account, search a known title, choose one movie, and verify cast rows show actor and character.

### Implementation for User Story 1

- [x] T016 [P] [US1] Build landing page UI with IMDb link CTA and linked-state messaging in `src/features/landing/LandingPage.tsx`
- [x] T017 [P] [US1] Build movie search UI with query form and results list in `src/features/movie-search/MovieSearchPage.tsx`
- [x] T018 [P] [US1] Build cast page UI with actor and character rendering in `src/features/cast/CastPage.tsx`
- [x] T019 [US1] Implement account-link action flow and success/error state updates in `src/features/landing/LandingPage.tsx`
- [x] T020 [US1] Implement movie title query submission and result hydration in `src/features/movie-search/MovieSearchPage.tsx`
- [x] T021 [US1] Persist selected movie as active context in `src/state/store.ts`
- [x] T022 [US1] Implement selected-movie cast fetch and display orchestration in `src/features/cast/CastPage.tsx`
- [x] T023 [US1] Add empty-result and retryable error states for link/search/cast views in `src/features/movie-search/MovieSearchPage.tsx`

**Checkpoint**: User Story 1 is independently functional and demoable.

---

## Phase 4: User Story 2 - Find where user has seen an actor (Priority: P2)

**Goal**: User selects actor from cast and sees overlap between actor filmography and personal ratings.

**Independent Test**: Select actor with known overlap and verify only intersected titles are shown.

### Implementation for User Story 2

- [x] T024 [P] [US2] Build actor results page structure for matches and metadata in `src/features/actor-results/ActorResultsPage.tsx`
- [x] T025 [US2] Implement actor selection intent from cast rows in `src/features/cast/CastPage.tsx`
- [x] T026 [US2] Implement actor filmography retrieval workflow in `src/features/actor-results/ActorResultsPage.tsx`
- [x] T027 [US2] Implement linked-user ratings retrieval workflow in `src/features/actor-results/ActorResultsPage.tsx`
- [x] T028 [US2] Compute seen-match results via matching service and render list in `src/features/actor-results/ActorResultsPage.tsx`

**Checkpoint**: User Stories 1 and 2 are independently functional.

---

## Phase 5: User Story 3 - Handle no-match results and navigation (Priority: P3)

**Goal**: Show no-match feedback + full filmography fallback and provide return actions to search or cast.

**Independent Test**: Select actor with no overlap, verify fallback message and full filmography, then verify both return actions.

### Implementation for User Story 3

- [x] T029 [US3] Implement no-match informational state rendering in `src/features/actor-results/ActorResultsPage.tsx`
- [x] T030 [US3] Implement full-filmography fallback rendering when overlap is empty in `src/features/actor-results/ActorResultsPage.tsx`
- [x] T031 [US3] Implement "Return to Movie Search" route action in `src/routes/AppRouter.tsx`
- [x] T032 [US3] Implement "Return to Selected Cast" route action in `src/routes/AppRouter.tsx`
- [x] T033 [US3] Preserve selected movie and cast context across actor-results navigation in `src/state/store.ts`
- [x] T034 [US3] Add edge-case states for empty ratings and partial filmography in `src/features/actor-results/ActorResultsPage.tsx`

**Checkpoint**: All user stories are independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final improvements affecting multiple user stories.

- [x] T035 [P] Improve keyboard flow and focus management semantics in `index.html`
- [x] T036 [P] Tune visual accessibility and contrast states in `src/styles/app.css`
- [x] T037 [P] Optimize loading, deduplication, and retry handling in `src/services/imdbClient.ts`
- [x] T038 Validate complete user journeys and edge cases in `specs/001-imdb-actor-lookup/quickstart.md`
- [x] T039 Update final implementation notes and assumptions in `specs/001-imdb-actor-lookup/plan.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies; start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1; blocks all story phases
- **Phase 3+ (User Stories)**: Depend on Phase 2 completion
- **Phase 6 (Polish)**: Depends on completion of intended user stories

### User Story Dependencies

- **User Story 1 (P1)**: Starts after Foundational phase; no dependency on other stories
- **User Story 2 (P2)**: Starts after Foundational phase; functionally builds on US1 cast flow
- **User Story 3 (P3)**: Starts after Foundational phase; functionally builds on US2 actor-results flow

### Within Each User Story

- UI shell tasks before orchestration tasks
- State persistence before cross-view navigation behaviors
- Core flow behavior before error/edge-state refinement

### Parallel Opportunities

- Setup: T005, T006, T007 can run in parallel after T001-T004
- Foundational: T010 and T011 can run in parallel after T008-T009
- US1: T016, T017, T018 can run in parallel
- US2: T026 and T027 can run in parallel after T025
- Polish: T035, T036, T037 can run in parallel

---

## Parallel Example: User Story 1

```bash
Task: T016 [US1] Landing page UI in src/features/landing/LandingPage.tsx
Task: T017 [US1] Movie search UI in src/features/movie-search/MovieSearchPage.tsx
Task: T018 [US1] Cast page UI in src/features/cast/CastPage.tsx
```

## Parallel Example: User Story 2

```bash
Task: T026 [US2] Actor filmography retrieval in src/features/actor-results/ActorResultsPage.tsx
Task: T027 [US2] User ratings retrieval in src/features/actor-results/ActorResultsPage.tsx
```

## Parallel Example: User Story 3

```bash
Task: T031 [US3] Return-to-search route action in src/routes/AppRouter.tsx
Task: T032 [US3] Return-to-cast route action in src/routes/AppRouter.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup)
2. Complete Phase 2 (Foundational)
3. Complete Phase 3 (US1)
4. Validate US1 independently with quickstart scenarios
5. Demo/deploy MVP increment

### Incremental Delivery

1. Add US2 (Phase 4), validate independently, then demo
2. Add US3 (Phase 5), validate independently, then demo
3. Apply Phase 6 polish for cross-cutting quality

### Team Parallel Strategy

1. Team completes Setup + Foundational together
2. Split ownership by story: US1 / US2 / US3
3. Integrate after each checkpoint to keep increments releasable

---

## Format Validation

- All tasks use strict checklist format: `- [x] T### [P?] [Story?] Description with file path`
- Setup/Foundational/Polish tasks include no story label
- User story phase tasks include required `[US1]`/`[US2]`/`[US3]` labels
- Task IDs are sequential from T001 to T039
- Each task includes a concrete file path
