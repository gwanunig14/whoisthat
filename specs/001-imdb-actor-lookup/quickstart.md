# Quickstart: IMDb Actor Lookup Experience

## 1) Prerequisites

- Modern browser (Chrome, Edge, Firefox, or Safari latest stable)
- Node.js 20+ and npm
- IMDb API credentials/config values available to the frontend
- Environment configuration for client-exposed IMDb settings (for Vite, variables prefixed with `VITE_`)

## 2) Run Locally

1. Install dependencies:
   - `npm install`
2. Start the development server:
   - `npm run dev`
3. Open the local URL shown by Vite (typically `http://localhost:5173`).

## 3) Validate User Story 1 (P1)

1. Open landing page.
2. Trigger IMDb account link flow and confirm success state.
3. Search a known movie title.
4. Select one result.
5. Verify cast list renders actor name + character where available.

## 4) Validate User Story 2 (P2)

1. From cast list, select an actor with overlap against your ratings list.
2. Verify the app shows only movies present in both actor filmography and your ratings.

## 5) Validate User Story 3 (P3)

1. Select an actor with no overlap against your ratings list.
2. Verify no-match message appears.
3. Verify full actor filmography is displayed.
4. Verify both navigation actions:
   - Return to movie search
   - Return to selected movie cast list

## 6) Failure/Edge Validation

- Cancel or fail account linking -> user-friendly retry prompt appears.
- Search with no results -> clear empty-state message.
- Simulate API failure/rate limit -> clear error + retry path.
- Cast entries missing character names -> fallback label still renders.

## 7) Optional Test Run

- Run component/unit tests:
  - `npm run test`
