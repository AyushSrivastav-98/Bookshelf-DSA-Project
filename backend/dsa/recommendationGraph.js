const MinHeap = require("./minHeap");

const READABILITY_WEIGHTS = {
  "Highly readable": 2,
  "Medium difficulty": 1.5,
  Advanced: 1.1,
  "Too early": 0.5,
  "Deep dive": 1.2,
  Guided: 1.7,
  Structured: 1.4,
  "Reference-heavy": 0.9
};

class RecommendationGraph {
  constructor() {
    this.userToBooks = new Map();
    this.bookToUsers = new Map();
    this.reviews = [];
  }

  rebuild({ reviews, savedBooks }) {
    this.userToBooks.clear();
    this.bookToUsers.clear();
    this.reviews = reviews;

    reviews.forEach((review) => {
      this.addEdge(review.userId, review.bookId, this.reviewWeight(review));
    });

    savedBooks.forEach((saved) => {
      this.addEdge(saved.userId, saved.bookId, 1.25);
    });
  }

  addEdge(userId, bookId, weight) {
    if (!this.userToBooks.has(userId)) {
      this.userToBooks.set(userId, new Map());
    }
    if (!this.bookToUsers.has(bookId)) {
      this.bookToUsers.set(bookId, new Map());
    }

    const userBooks = this.userToBooks.get(userId);
    const bookUsers = this.bookToUsers.get(bookId);
    userBooks.set(bookId, (userBooks.get(bookId) || 0) + weight);
    bookUsers.set(userId, (bookUsers.get(userId) || 0) + weight);
  }

  reviewWeight(review) {
    const ratingWeight = Number(review.rating || 0);
    const readabilityWeight = READABILITY_WEIGHTS[review.readabilityTag] || 1;
    return ratingWeight + readabilityWeight;
  }

  recommendForUser(userId, books, limit = 5) {
    const seenBooks = this.userToBooks.get(userId) || new Map();
    const heap = new MinHeap(limit);

    if (seenBooks.size === 0) {
      books
        .filter((book) => !seenBooks.has(book.id))
        .sort((first, second) => second.rating - first.rating)
        .slice(0, limit)
        .forEach((book) => {
          heap.push({
            bookId: book.id,
            score: book.rating + book.students / 1000
          });
        });

      return heap.toSortedArray();
    }

    const similarUsers = new Map();

    seenBooks.forEach((weight, bookId) => {
      const userEdges = this.bookToUsers.get(bookId) || new Map();
      userEdges.forEach((otherWeight, otherUserId) => {
        if (otherUserId === userId) {
          return;
        }

        const nextScore = (similarUsers.get(otherUserId) || 0) + Math.min(weight, otherWeight);
        similarUsers.set(otherUserId, nextScore);
      });
    });

    const candidateScores = new Map();
    similarUsers.forEach((userSimilarity, otherUserId) => {
      const candidateBooks = this.userToBooks.get(otherUserId) || new Map();

      candidateBooks.forEach((candidateWeight, candidateBookId) => {
        if (seenBooks.has(candidateBookId)) {
          return;
        }

        const nextScore =
          (candidateScores.get(candidateBookId) || 0) + userSimilarity * candidateWeight;
        candidateScores.set(candidateBookId, nextScore);
      });
    });

    books.forEach((book) => {
      if (seenBooks.has(book.id)) {
        return;
      }

      const collaborativeScore = candidateScores.get(book.id) || 0;
      const popularityBoost = book.rating + book.students / 1000;
      heap.push({
        bookId: book.id,
        score: collaborativeScore + popularityBoost
      });
    });

    return heap.toSortedArray();
  }

  recommendFromReadPeers(userId, books, limit = 5) {
    const userReadBookIds = new Set(
      this.reviews
        .filter((review) => review.userId === userId)
        .map((review) => String(review.bookId))
    );
    const seenBooks = this.userToBooks.get(userId) || new Map();

    if (userReadBookIds.size === 0) {
      return this.recommendForUser(userId, books, limit).map((entry) => ({
        ...entry,
        source: "popular"
      }));
    }

    const bookById = new Map(books.map((book) => [String(book.id), book]));
    const peerSimilarity = new Map();
    const peerSharedBooks = new Map();

    this.reviews.forEach((review) => {
      const reviewBookId = String(review.bookId);
      if (review.userId === userId || !userReadBookIds.has(reviewBookId)) {
        return;
      }

      peerSimilarity.set(
        review.userId,
        (peerSimilarity.get(review.userId) || 0) + Number(review.rating || 1)
      );

      if (!peerSharedBooks.has(review.userId)) {
        peerSharedBooks.set(review.userId, new Set());
      }
      peerSharedBooks.get(review.userId).add(reviewBookId);
    });

    const candidateStats = new Map();

    this.reviews.forEach((review) => {
      const candidateBookId = String(review.bookId);
      const similarity = peerSimilarity.get(review.userId);

      if (!similarity || userReadBookIds.has(candidateBookId) || seenBooks.has(candidateBookId)) {
        return;
      }

      if (!candidateStats.has(candidateBookId)) {
        candidateStats.set(candidateBookId, {
          score: 0,
          totalRating: 0,
          peerReaderCount: 0,
          sharedBookIds: new Set()
        });
      }

      const stats = candidateStats.get(candidateBookId);
      const peerRating = Number(review.rating || 0);
      stats.score += similarity * Math.max(peerRating, 1);
      stats.totalRating += peerRating;
      stats.peerReaderCount += 1;

      const sharedBooks = peerSharedBooks.get(review.userId) || new Set();
      sharedBooks.forEach((bookId) => stats.sharedBookIds.add(bookId));
    });

    const heap = new MinHeap(limit);
    candidateStats.forEach((stats, bookId) => {
      const sharedTitles = [...stats.sharedBookIds]
        .map((sharedBookId) => bookById.get(sharedBookId)?.title)
        .filter(Boolean)
        .slice(0, 2);

      heap.push({
        bookId,
        score: stats.score,
        source: "read-peer",
        peerAverageRating: Number((stats.totalRating / stats.peerReaderCount).toFixed(1)),
        peerReaderCount: stats.peerReaderCount,
        reason:
          sharedTitles.length > 0
            ? `Suggested because students who read ${sharedTitles.join(" and ")} also rated this.`
            : "Suggested because students with similar reading history rated this."
      });
    });

    const peerRecommendations = heap.toSortedArray();
    if (peerRecommendations.length > 0) {
      return peerRecommendations;
    }

    return this.recommendForUser(userId, books, limit).map((entry) => ({
      ...entry,
      source: "fallback"
    }));
  }
}

module.exports = RecommendationGraph;
