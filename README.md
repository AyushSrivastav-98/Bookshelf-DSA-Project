# BookShelf

BookShelf is a DSA-focused smart library platform with:

- student ID/password login
- SQLite database storage
- per-user saved books and reviews
- Trie-based autocomplete search
- graph-style recommendation scoring with a Top-K min-heap
- Google Books catalog import
- Docker Desktop support for frontend and backend

## Architecture

The implementation now follows the project proposal more closely:

- `SQLite` stores users, books, sessions, saved books, and reviews.
- `Trie` provides fast autocomplete suggestions for titles and authors.
- `RecommendationGraph` models user-to-book interactions in memory.
- `MinHeap` keeps the top recommendation results efficiently.
- Google Books data is imported into the local catalog and merged with student feedback.

## Local Run

### Backend

```bash
cd backend
npm install
npm start
```

The backend runs on `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000`.

## Docker Desktop Run

From the project root:

```bash
docker compose up --build
```

This starts:

- frontend at `http://localhost:3000`
- backend at `http://localhost:5000`

The SQLite database persists in `backend/data/bookshelf.db`.

## Main API Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/catalog`
- `GET /api/books`
- `GET /api/books/:bookId`
- `GET /api/search?q=...`
- `POST /api/me/saved/:bookId`
- `POST /api/reviews`
- `GET /api/recommendations`
- `POST /api/books/import-google`

## Suggested Demo Flow

1. Create a new account using name, student ID, email, and password.
2. Search for books using the Trie-backed search bar.
3. Save books to your shelf.
4. Add ratings and readability feedback.
5. Open the dashboard to see community feedback and personalized recommendations.
6. Use the Google Books import button to expand the catalog.

## Project Notes

- This version uses Node.js for the backend instead of C++, but it still demonstrates the DSA ideas from the proposal in a working full-stack system.
- If you want, the next step can be converting the recommendation/search core into C++ later while keeping the same UI and database design.
