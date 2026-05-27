# BookShelf

BookShelf is a DSA-focused smart library platform with:

- student ID/password login
- SQLite database storage
- per-user saved books and reviews
- Trie-based autocomplete search
- graph-style recommendation scoring with a Top-K min-heap
- C++ DSA core for project evaluation
- stack-based recently viewed flow
- queue-based book request model
- hash-table-based student ID uniqueness concept
- merge sort and binary search catalog examples
- Google Books catalog import
- Docker Desktop support for frontend and backend

## Architecture

The implementation now follows the project proposal more closely:

- `SQLite` stores users, books, sessions, saved books, and reviews.
- `Trie` provides fast autocomplete suggestions for titles and authors.
- `RecommendationGraph` models user-to-book interactions in memory.
- `MinHeap` keeps the top recommendation results efficiently.
- `cpp-dsa-core` contains the C++ versions of the DSA concepts for presentation.
- Google Books data is imported into the local catalog and merged with student feedback.

## C++ DSA Core

The project includes a standalone C++ DSA module in `cpp-dsa-core`.

It demonstrates:

- Trie for autocomplete
- Graph with BFS for recommendation discovery
- Min Heap / Priority Queue for Top-K books
- Hash Table for student ID lookup and duplicate checking
- Stack for recently viewed books
- Queue for book requests
- Merge Sort for rating-based sorting
- Binary Search for title lookup

Run it from the project root:

```bash
cd cpp-dsa-core
g++ -std=c++17 main.cpp -o bookshelf_dsa
./bookshelf_dsa
```

On Windows PowerShell:

```powershell
cd cpp-dsa-core
g++ -std=c++17 main.cpp -o bookshelf_dsa.exe
.\bookshelf_dsa.exe
```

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

- The working web app uses Node.js for the backend and React for the frontend.
- The `cpp-dsa-core` folder contains the C++ implementation of the main DSA concepts so the project can be presented as a DSA with C++ project.
