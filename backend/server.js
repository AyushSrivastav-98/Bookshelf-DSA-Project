const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const Trie = require("./dsa/trie");
const RecommendationGraph = require("./dsa/recommendationGraph");
const {
  initDatabase,
  seedLocalBooks,
  getBooks,
  getBookById,
  upsertBook,
  createUser,
  authenticateUser,
  getUserById,
  createSession,
  getSession,
  deleteSession,
  toggleSavedBook,
  toggleCompletedBook,
  upsertReview,
  assignRandomStarterLibrary,
  getAllReviews,
  getAllSavedBooks,
  getUserLibrary
} = require("./db");

const app = express();
const port = Number(process.env.PORT || 5000);
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

app.use(
  cors({
    origin: frontendOrigin,
    credentials: true
  })
);
app.use(express.json());

const trie = new Trie();
const recommendationGraph = new RecommendationGraph();

function rebuildTrie() {
  trie.clear();
  getBooks({ limit: 2000 }).forEach((book) => {
    trie.insert(book.title);
    trie.insert(book.author);
  });
}

function buildCommunityFeedback(books, reviews) {
  const feedback = {};

  books.forEach((book) => {
    const bookReviews = reviews.filter((review) => review.bookId === book.id);
    if (bookReviews.length === 0) {
      return;
    }

    const totalRatings = bookReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
    const topTagCounts = new Map();
    const customSuggestions = [];

    bookReviews.forEach((review) => {
      if (review.readabilityTag) {
        topTagCounts.set(
          review.readabilityTag,
          (topTagCounts.get(review.readabilityTag) || 0) + 1
        );
      }

      if (review.customSuggestion) {
        customSuggestions.push({
          email: review.userEmail,
          name: review.userName,
          text: review.customSuggestion
        });
      }
    });

    feedback[book.id] = {
      averageRating: Number((totalRatings / bookReviews.length).toFixed(1)),
      totalRatings: bookReviews.length,
      topTags: [...topTagCounts.entries()]
        .sort((first, second) => second[1] - first[1])
        .slice(0, 4)
        .map(([tag, count]) => ({ tag, count })),
      customSuggestions: customSuggestions.slice(0, 5)
    };
  });

  return feedback;
}

function rebuildRecommendationGraph() {
  recommendationGraph.rebuild({
    reviews: getAllReviews(),
    savedBooks: getAllSavedBooks()
  });
}

function buildCatalogPayload(userId = null) {
  const books = getBooks({ limit: 500 });
  const reviews = getAllReviews();
  const communityFeedback = buildCommunityFeedback(books, reviews);
  const userLibrary = userId ? getUserLibrary(userId) : { savedBookIds: [], reviews: [] };
  const personalizedRecommendations = userId
    ? recommendationGraph
        .recommendFromReadPeers(userId, books, 6)
        .map((entry) => ({
          ...books.find((book) => book.id === String(entry.bookId)),
          recommendationScore: Number(entry.score.toFixed(2)),
          recommendationSource: entry.source,
          peerAverageRating: entry.peerAverageRating || null,
          peerReaderCount: entry.peerReaderCount || 0,
          recommendationReason: entry.reason || ""
        }))
        .filter(Boolean)
    : books.slice(0, 6);

  return {
    books,
    communityFeedback,
    userLibrary,
    personalizedRecommendations
  };
}

function upsertGoogleBooksItem(item) {
  const info = item.volumeInfo || {};
  const categories = info.categories || ["General"];
  const pageCount = Number(info.pageCount || 0);

  upsertBook({
    externalId: item.id,
    title: info.title || "Untitled",
    author: (info.authors || ["Unknown"]).join(", "),
    category: categories[0],
    difficulty: pageCount > 700 ? "Advanced" : pageCount > 350 ? "Medium" : "Too early",
    readability: pageCount > 700 ? "Reference-heavy" : "Highly readable",
    tags: categories.slice(0, 3),
    cover:
      info.imageLinks?.thumbnail?.replace("http://", "https://") ||
      info.imageLinks?.smallThumbnail?.replace("http://", "https://") ||
      "",
    rating: Number(info.averageRating || 0),
    ratingsCount: Number(info.ratingsCount || 0),
    pageCount,
    students: Number(info.ratingsCount || 0),
    description: info.description || "Imported from Google Books.",
    previewLink: info.previewLink || info.infoLink || "",
    infoLink: info.infoLink || info.canonicalVolumeLink || info.previewLink || "",
    feedback: [],
    source: "google"
  });
}

function upsertOpenLibraryDoc(doc) {
  const title = doc.title || "Untitled";
  const author = (doc.author_name || ["Unknown"]).join(", ");
  const category = doc.subject?.[0] || "General";
  const pageCount = Number(doc.number_of_pages_median || 0);
  const openLibraryPath = doc.key ? `https://openlibrary.org${doc.key}` : "";

  upsertBook({
    externalId: `openlibrary-${doc.key || doc.cover_edition_key || title}`,
    title,
    author,
    category,
    difficulty: pageCount > 700 ? "Advanced" : pageCount > 350 ? "Medium" : "Too early",
    readability: pageCount > 700 ? "Reference-heavy" : "Highly readable",
    tags: [category, ...(doc.subject || []).slice(1, 3)].filter(Boolean),
    cover: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : "",
    rating: 0,
    ratingsCount: 0,
    pageCount,
    students: 0,
    description:
      doc.first_sentence?.[0] ||
      `Imported from Open Library. First published ${doc.first_publish_year || "year unknown"}.`,
    previewLink: openLibraryPath,
    infoLink: openLibraryPath,
    feedback: [],
    source: "openlibrary"
  });
}

async function importGoogleBooksCatalog(searchQuery = "") {
  const queries = searchQuery.trim()
    ? [searchQuery.trim()]
    : [
        "data structures",
        "algorithms",
        "operating systems",
        "software engineering",
        "computer networks",
        "electrical engineering",
        "mechanical engineering"
      ];
  let importedCount = 0;

  for (const query of queries) {
    let queryImportedCount = 0;

    try {
      const response = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20`
      );
      if (!response.ok) {
        throw new Error(`Google Books returned ${response.status}`);
      }

      const data = await response.json();
      const items = data.items || [];

      items.forEach((item) => {
        upsertGoogleBooksItem(item);
        importedCount += 1;
        queryImportedCount += 1;
      });
    } catch (error) {
      console.error(`Google Books import failed for query "${query}":`, error.message);
    }

    if (queryImportedCount === 0) {
      try {
        const response = await fetch(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20`,
          {
            headers: {
              "User-Agent": "BookShelfProject/1.0"
            }
          }
        );
        if (!response.ok) {
          throw new Error(`Open Library returned ${response.status}`);
        }

        const data = await response.json();
        const docs = data.docs || [];
        docs.forEach((doc) => {
          upsertOpenLibraryDoc(doc);
          importedCount += 1;
        });
      } catch (error) {
        console.error(`Open Library import failed for query "${query}":`, error.message);
      }
    }
  }

  rebuildTrie();
  return importedCount;
}

function readToken(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return null;
  }

  return header.slice("Bearer ".length).trim();
}

function requireAuth(req, res, next) {
  const token = readToken(req);
  if (!token) {
    return res.status(401).json({ message: "Authentication required." });
  }

  const session = getSession(token);
  if (!session) {
    return res.status(401).json({ message: "Session expired. Please log in again." });
  }

  req.session = session;
  req.user = getUserById(session.userId);
  return next();
}

app.get("/", (req, res) => {
  res.json({ message: "BookShelf backend is running", frontendOrigin });
});

app.post("/api/auth/signup", (req, res) => {
  try {
    const { studentId, name, email, password } = req.body;
    if (!studentId || !name || !email || !password) {
      return res.status(400).json({ message: "Student ID, name, email, and password are required." });
    }

    const user = createUser({ studentId, name, email, password });
    assignRandomStarterLibrary(user.id, { count: 6 });
    const session = createSession(user.id);
    rebuildRecommendationGraph();
    return res.status(201).json({ user, token: session.token, expiresAt: session.expiresAt });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

app.post("/api/auth/login", (req, res) => {
  try {
    const { studentId, password } = req.body;
    if (!studentId || !password) {
      return res.status(400).json({ message: "Student ID/email and password are required." });
    }

    const user = authenticateUser({ studentId, password });
    assignRandomStarterLibrary(user.id, { count: 6 });
    const session = createSession(user.id);
    rebuildRecommendationGraph();
    return res.json({ user, token: session.token, expiresAt: session.expiresAt });
  } catch (error) {
    return res.status(401).json({ message: error.message });
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

app.post("/api/auth/logout", requireAuth, (req, res) => {
  deleteSession(req.session.token);
  return res.json({ message: "Logged out successfully." });
});

app.get("/api/catalog", (req, res) => {
  try {
    const token = readToken(req);
    const session = token ? getSession(token) : null;
    return res.json(buildCatalogPayload(session?.userId || null));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

app.get("/api/books", (req, res) => {
  try {
    const books = getBooks({ query: req.query.q || "", limit: req.query.limit || 60 });
    return res.json(books);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

app.get("/api/books/:bookId", (req, res) => {
  const book = getBookById(req.params.bookId);
  if (!book) {
    return res.status(404).json({ message: "Book not found." });
  }

  const books = getBooks({ limit: 500 });
  const communityFeedback = buildCommunityFeedback(books, getAllReviews());
  return res.json({
    book,
    communityEntry: communityFeedback[book.id] || null
  });
});

app.get("/api/search", (req, res) => {
  const query = String(req.query.q || "").trim();
  if (!query) {
    return res.json([]);
  }

  return res.json(trie.search(query));
});

app.get("/api/me/library", requireAuth, (req, res) => {
  return res.json(getUserLibrary(req.user.id));
});

app.post("/api/me/saved/:bookId", requireAuth, (req, res) => {
  const book = getBookById(req.params.bookId);
  if (!book) {
    return res.status(404).json({ message: "Book not found." });
  }

  const saved = toggleSavedBook(req.user.id, req.params.bookId);
  rebuildRecommendationGraph();
  return res.json({ saved });
});

app.post("/api/me/completed/:bookId", requireAuth, (req, res) => {
  const book = getBookById(req.params.bookId);
  if (!book) {
    return res.status(404).json({ message: "Book not found." });
  }

  const completed = toggleCompletedBook(req.user.id, req.params.bookId);
  rebuildRecommendationGraph();
  return res.json({ completed });
});

app.post("/api/reviews", requireAuth, (req, res) => {
  const { bookId, rating } = req.body;
  const book = getBookById(bookId);

  if (!book) {
    return res.status(404).json({ message: "Book not found." });
  }

  if (!rating || Number(rating) < 1 || Number(rating) > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5." });
  }

  upsertReview(req.user.id, {
    ...req.body,
    bookId: String(bookId),
    rating: Number(rating)
  });
  rebuildRecommendationGraph();

  return res.status(201).json({
    message: "Review saved.",
    userLibrary: getUserLibrary(req.user.id)
  });
});

app.get("/api/recommendations", requireAuth, (req, res) => {
  const books = getBooks({ limit: 500 });
  const recommendations = recommendationGraph
    .recommendFromReadPeers(req.user.id, books, Number(req.query.limit || 5))
    .map((entry) => ({
      ...books.find((book) => book.id === String(entry.bookId)),
      recommendationScore: Number(entry.score.toFixed(2)),
      recommendationSource: entry.source,
      peerAverageRating: entry.peerAverageRating || null,
      peerReaderCount: entry.peerReaderCount || 0,
      recommendationReason: entry.reason || ""
    }))
    .filter(Boolean);

  return res.json(recommendations);
});

app.post("/api/books/import-google", async (req, res) => {
  try {
    const query = String(req.body?.query || req.query.q || "").trim();
    const importedCount = await importGoogleBooksCatalog(query);
    rebuildRecommendationGraph();
    return res.json({
      message: query
        ? `Google Books import completed for "${query}".`
        : "Google Books import completed.",
      importedCount,
      totalBooks: getBooks({ limit: 2000 }).length
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

async function start() {
  initDatabase();
  seedLocalBooks();
  rebuildTrie();
  rebuildRecommendationGraph();
  await importGoogleBooksCatalog();

  app.listen(port, () => {
    console.log(`Backend running on http://localhost:${port}`);
  });
}

start();
