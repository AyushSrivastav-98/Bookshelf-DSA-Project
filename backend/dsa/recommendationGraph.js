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
  }

  rebuild({ reviews, savedBooks }) {
    this.userToBooks.clear();
    this.bookToUsers.clear();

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
}

module.exports = RecommendationGraph;
