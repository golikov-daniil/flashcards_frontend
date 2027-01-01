# Flashcards frontend

A Next.js interface for the vocabulary flashcard app. It uses the Flashcard Backend API for authentication, decks, cards and reviews.

Create an account from the login page, then log in with your exact username and password. Registration requires a username, email, and password. The saved session is restored when a page is refreshed; signing out also updates other open tabs.

Lookup can estimate the word’s language or use a language selected by the user; uncertain detection leaves the meaning unverified. Lookup displays source links, the word check and estimated meaning confidence when the API finds supporting evidence. A meaning without supporting evidence is marked unverified; no confidence rating is shown. A possible misspelling offers a suggested spelling to look up and cannot be added to a deck; an uncertain check is shown as a warning. Assessment details are not saved with cards. HTTP lookup explains when etymology is unavailable because the available sources do not verify word origins. Saved etymologies are available in the full deck view and on the answer side during review. You can also enter etymology when creating a card manually.

The View All Cards screen can delete an individual card and its image after confirmation.

The frontend runs on the same EC2 instance as the API. Docker Compose runs the frontend container, and Caddy serves it over HTTPS. The public API address is supplied through `NEXT_PUBLIC_API_BASE_URL` when the frontend image is built.

The frontend deployment script and Compose file live in `deploy/`. The GitHub Actions workflow sends those files from the same commit as the image to EC2. Terraform and the shared Caddy configuration live in the separate [flashcard-infra](https://github.com/golikov-daniil/flashcard-infra) repository.
