import BookCard from "./BookCard";

function BookGrid({ books, savedSet, completedSet = new Set(), onToggleSave, onToggleCompleted }) {
  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          isSaved={savedSet.has(book.id)}
          isCompleted={completedSet.has(book.id)}
          onToggleSave={onToggleSave}
          onToggleCompleted={onToggleCompleted}
        />
      ))}
    </div>
  );
}

export default BookGrid;
