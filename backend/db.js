const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const seedBooks = require("./data/seedBooks");

const databasePath = process.env.DATABASE_PATH || path.join(__dirname, "data", "bookshelf.db");
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new DatabaseSync(databasePath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

function now() {
  return new Date().toISOString();
}

function parseJson(value, fallback) {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

function normalizeBook(row) {
  return {
    id: String(row.id),
    externalId: row.external_id,
    title: row.title,
    author: row.author || "Unknown",
    category: row.category || "General",
    difficulty: row.difficulty || "Medium",
    readability: row.readability || "Highly readable",
    tags: parseJson(row.tags_json, []),
    cover: row.cover || "",
    rating: Number(row.rating || 0),
    ratingsCount: Number(row.ratings_count || 0),
    pages: Number(row.page_count || 0),
    students: Number(row.students_count || 0),
    description: row.description || "No description available yet.",
    feedback: parseJson(row.feedback_json, []),
    source: row.source || "seed"
  };
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const nextHash = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(nextHash, "hex"), Buffer.from(expectedHash, "hex"));
}

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_id TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      author TEXT,
      category TEXT,
      difficulty TEXT,
      readability TEXT,
      tags_json TEXT NOT NULL,
      cover TEXT,
      rating REAL DEFAULT 0,
      ratings_count INTEGER DEFAULT 0,
      page_count INTEGER DEFAULT 0,
      students_count INTEGER DEFAULT 0,
      description TEXT,
      feedback_json TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      book_id INTEGER NOT NULL,
      rating INTEGER NOT NULL,
      readability_tag TEXT,
      difficulty_tag TEXT,
      readiness_tag TEXT,
      custom_suggestion TEXT,
      review_text TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, book_id),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(book_id) REFERENCES books(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS saved_books (
      user_id INTEGER NOT NULL,
      book_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY(user_id, book_id),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(book_id) REFERENCES books(id) ON DELETE CASCADE
    );
  `);
}

function seedLocalBooks() {
  const insertBook = db.prepare(`
    INSERT OR IGNORE INTO books (
      external_id, title, author, category, difficulty, readability, tags_json,
      cover, rating, ratings_count, page_count, students_count, description,
      feedback_json, source, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedBooks.forEach((book) => {
    insertBook.run(
      book.externalId,
      book.title,
      book.author,
      book.category,
      book.difficulty,
      book.readability,
      JSON.stringify(book.tags),
      book.cover,
      book.rating,
      book.ratingsCount,
      book.pageCount,
      book.ratingsCount,
      book.description,
      JSON.stringify(book.feedback),
      "seed",
      now()
    );
  });
}

function getBooks({ query = "", limit = 60 } = {}) {
  const normalizedLimit = Math.max(1, Math.min(Number(limit) || 60, 2000));
  const baseQuery = `
    SELECT * FROM books
    WHERE
      ? = ''
      OR LOWER(title) LIKE ?
      OR LOWER(author) LIKE ?
      OR LOWER(category) LIKE ?
    ORDER BY rating DESC, students_count DESC
    LIMIT ?
  `;
  const pattern = `%${query.trim().toLowerCase()}%`;
  return db
    .prepare(baseQuery)
    .all(query.trim(), pattern, pattern, pattern, normalizedLimit)
    .map(normalizeBook);
}

function getBookById(bookId) {
  const row = db.prepare("SELECT * FROM books WHERE id = ?").get(bookId);
  return row ? normalizeBook(row) : null;
}

function upsertBook(book) {
  db.prepare(`
    INSERT INTO books (
      external_id, title, author, category, difficulty, readability, tags_json,
      cover, rating, ratings_count, page_count, students_count, description,
      feedback_json, source, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(external_id) DO UPDATE SET
      title = excluded.title,
      author = excluded.author,
      category = excluded.category,
      difficulty = excluded.difficulty,
      readability = excluded.readability,
      tags_json = excluded.tags_json,
      cover = excluded.cover,
      rating = excluded.rating,
      ratings_count = excluded.ratings_count,
      page_count = excluded.page_count,
      students_count = excluded.students_count,
      description = excluded.description,
      feedback_json = excluded.feedback_json,
      source = excluded.source
  `).run(
    book.externalId,
    book.title,
    book.author,
    book.category,
    book.difficulty,
    book.readability,
    JSON.stringify(book.tags || []),
    book.cover,
    book.rating,
    book.ratingsCount,
    book.pageCount,
    book.students,
    book.description,
    JSON.stringify(book.feedback || []),
    book.source || "google",
    now()
  );
}

function createUser({ studentId, name, email, password }) {
  const existingUser = db
    .prepare("SELECT id FROM users WHERE student_id = ? OR email = ?")
    .get(studentId, email.toLowerCase());

  if (existingUser) {
    throw new Error("An account with this student ID or email already exists.");
  }

  const { salt, hash } = hashPassword(password);
  const createdAt = now();
  const result = db
    .prepare(`
      INSERT INTO users (student_id, name, email, password_hash, password_salt, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(studentId, name, email.toLowerCase(), hash, salt, createdAt);

  return getUserById(result.lastInsertRowid);
}

function getUserById(id) {
  const row = db
    .prepare("SELECT id, student_id, name, email, created_at FROM users WHERE id = ?")
    .get(id);
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    studentId: row.student_id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at
  };
}

function authenticateUser({ studentId, password }) {
  const row = db
    .prepare("SELECT * FROM users WHERE student_id = ? OR email = ?")
    .get(studentId, String(studentId).toLowerCase());

  if (!row || !verifyPassword(password, row.password_salt, row.password_hash)) {
    throw new Error("Invalid student ID/email or password.");
  }

  return getUserById(row.id);
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const createdAt = now();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .run(token, userId, createdAt, expiresAt);
  return { token, expiresAt };
}

function getSession(token) {
  const row = db
    .prepare(`
      SELECT sessions.token, sessions.expires_at, users.id AS user_id
      FROM sessions
      JOIN users ON users.id = sessions.user_id
      WHERE sessions.token = ?
    `)
    .get(token);

  if (!row) {
    return null;
  }

  if (new Date(row.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }

  return {
    token: row.token,
    userId: row.user_id,
    expiresAt: row.expires_at
  };
}

function deleteSession(token) {
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

function toggleSavedBook(userId, bookId) {
  const existing = db
    .prepare("SELECT 1 FROM saved_books WHERE user_id = ? AND book_id = ?")
    .get(userId, bookId);

  if (existing) {
    db.prepare("DELETE FROM saved_books WHERE user_id = ? AND book_id = ?").run(userId, bookId);
    return false;
  }

  db.prepare("INSERT INTO saved_books (user_id, book_id, created_at) VALUES (?, ?, ?)")
    .run(userId, bookId, now());
  return true;
}

function upsertReview(userId, payload) {
  const timestamp = now();
  db.prepare(`
    INSERT INTO reviews (
      user_id, book_id, rating, readability_tag, difficulty_tag, readiness_tag,
      custom_suggestion, review_text, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, book_id) DO UPDATE SET
      rating = excluded.rating,
      readability_tag = excluded.readability_tag,
      difficulty_tag = excluded.difficulty_tag,
      readiness_tag = excluded.readiness_tag,
      custom_suggestion = excluded.custom_suggestion,
      review_text = excluded.review_text,
      updated_at = excluded.updated_at
  `).run(
    userId,
    payload.bookId,
    payload.rating,
    payload.readabilityTag || "",
    payload.difficultyTag || "",
    payload.readinessTag || "",
    payload.customSuggestion || "",
    payload.reviewText || "",
    timestamp,
    timestamp
  );
}

function getAllReviews() {
  return db
    .prepare(`
      SELECT
        reviews.*,
        users.name AS user_name,
        users.email AS user_email
      FROM reviews
      JOIN users ON users.id = reviews.user_id
    `)
    .all()
    .map((row) => ({
      id: row.id,
      userId: row.user_id,
      bookId: String(row.book_id),
      rating: row.rating,
      readabilityTag: row.readability_tag,
      difficultyTag: row.difficulty_tag,
      readinessTag: row.readiness_tag,
      customSuggestion: row.custom_suggestion,
      reviewText: row.review_text,
      userName: row.user_name,
      userEmail: row.user_email,
      updatedAt: row.updated_at
    }));
}

function getAllSavedBooks() {
  return db
    .prepare("SELECT user_id, book_id, created_at FROM saved_books")
    .all()
    .map((row) => ({
      userId: row.user_id,
      bookId: String(row.book_id),
      createdAt: row.created_at
    }));
}

function getUserLibrary(userId) {
  const savedBookIds = db
    .prepare("SELECT CAST(book_id AS TEXT) AS book_id FROM saved_books WHERE user_id = ?")
    .all(userId)
    .map((row) => row.book_id);

  const reviews = db
    .prepare(`
      SELECT
        CAST(book_id AS TEXT) AS book_id,
        rating,
        readability_tag,
        difficulty_tag,
        readiness_tag,
        custom_suggestion,
        review_text
      FROM reviews
      WHERE user_id = ?
    `)
    .all(userId)
    .map((row) => ({
      bookId: row.book_id,
      rating: row.rating,
      readabilityTag: row.readability_tag,
      difficultyTag: row.difficulty_tag,
      readinessTag: row.readiness_tag,
      customSuggestion: row.custom_suggestion,
      reviewText: row.review_text
    }));

  return { savedBookIds, reviews };
}

module.exports = {
  db,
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
  upsertReview,
  getAllReviews,
  getAllSavedBooks,
  getUserLibrary
};
