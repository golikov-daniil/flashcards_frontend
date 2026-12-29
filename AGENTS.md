<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Working on Flashcards Frontend

This is the Next.js frontend for the vocabulary flashcard app. The backend is a separate Spring Boot API in `../flashcard_backend`; see its README and `AGENTS.md` for API and storage details. Shared AWS infrastructure belongs to `../flashcard-infra`.

## Where to make changes

- **Routes and navigation:** This app uses the Pages Router. Route components are in `pages/`; `pages/_app.js` installs the auth provider, navigation, and saved theme. `components/HeaderNav.js` controls the navigation. Dynamic deck routes read `deckId` from `next/router`; account for the router not being ready on the first render.
- **Decks and cards:** `pages/decks-list.js` and `api/decks.js` handle deck listing, creation, and deletion. `pages/decks/[deckId].js` displays cards and deletes individual cards through `api/cards.js`. Card creation lives in `pages/add-flashcard/[deckId].js` and the lookup-to-deck flow in `components/WordDetails.jsx`. Keep those creation paths consistent when changing card fields.
- **Reviews and practice:** `pages/cards-review/[deckId].js` records reviews through `api/reviews.js`. Check and live-check routes use `components/useCards.js`; shared presentation is in `components/CardInteraction.jsx`. `mode=original` and `mode=reverse` control the direction of practice. Preserve settings for shuffle, examples, and sounds when editing these flows.
- **Authentication and API:** `api/axios.js` defines the shared client and `components/AuthContext.js` attaches the saved bearer token and handles 401 responses. Login stores the token in browser local storage. Use the shared client for authenticated requests and avoid accessing browser globals during server rendering.
- **Appearance:** Always follow the existing app design when adding or changing UI, including layouts, typography, spacing, colors, controls, and feedback states. Inspect comparable screens and reuse established styles and components. Shared theme variables, inputs, and button classes are in `styles/globals.css`; page-specific rules belong in CSS modules under `styles/`. Settings persist the theme in local storage and `_app.js` applies it using `data-theme`. Use existing colors and controls, and check layouts at narrow widths and with the available themes. Dialogs should support keyboard navigation, an accessible name, and cancellation.

## Preserve the backend contract

- Routes are relative to `NEXT_PUBLIC_API_BASE_URL` and have no `/api` prefix. `NEXT_PUBLIC_API_BASE_URL` is embedded at build time, including in the Docker image; do not put secrets in `NEXT_PUBLIC_` variables. Login sends `username` and `password`.
- Keep response and request field casing. Decks use numeric `DeckID`, string `UserID`, `Name`, `Description`, and `CardCount`. `POST /decks` accepts `Name` and optional `Description`; deletion removes the deck, its cards, and their referenced images, so keep the confirmation.
- Card creation sends multipart `DeckID`, `Front`, `Back`, and optional fields. The file field is lowercase `image`. `Translations`, when supplied, is JSON text in multipart requests and a map in responses. Let the browser set the multipart boundary.
- `DELETE /flashcards` sends JSON `DeckID` and the exact `Back`, and removes the card and its referenced image. A review sends `DeckID`, the exact `Back` returned by the API, and boolean `Remembered`. Preserve whitespace, case, and accents in existing card keys. Handle failed reviews without advancing the card. User IDs are strings, including imported IDs that look numeric.
- `ImageNo` is an S3 object key, not a URL. Retrieve it through the authenticated `/images/{key}` endpoint, including slashes. Manage any object URLs created from image blobs when changing image-loading code.

## Local development and verification

Use Node.js 22, as in CI and the Dockerfile. From the repository root:

```sh
npm ci
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000 npm run dev
npm run lint
node --test tests/*.test.mjs
python3 -m unittest discover -s deploy/tests -v
npm run build
```

The dev server listens on port 3001; the backend Compose setup uses port 3000. The backend may connect to live DynamoDB and S3 by default. Use isolated development resources or mocked API responses for tests and UI previews, especially before creating or deleting decks or recording reviews. Do not commit credentials, tokens, or private environment files.

CI runs the Node and deployment-script tests, and builds the Docker image for deployment on pushes to `main`. For a UI change, also check loading, empty, error, and relevant interaction states; use focused regression tests where practical. `NEXT_PUBLIC_API_BASE_URL` must be set when building a deployable image.

## Deployment

`deploy/` contains the frontend's Compose file, deployment script, and tests. `.github/workflows/docker-image.yml` builds an immutable image and deploys it to EC2 through Systems Manager on pushes to `main`. Caddy, shared Compose configuration, and Terraform are maintained in the infrastructure repository. Do not apply infrastructure changes as routine verification; coordinate changes across repositories when an API, configuration, or deployment contract changes.
