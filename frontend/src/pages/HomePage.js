import { Link } from "react-router-dom";

import BookGrid from "../components/BookGrid";
import SearchHero from "../components/SearchHero";
import SectionHeader from "../components/SectionHeader";
import TagCloud from "../components/TagCloud";

function HomePage({ appContext }) {
  const {
    books,
    savedSet,
    completedBooks,
    completedSet,
    toggleSave,
    toggleCompleted,
    searchTerm,
    setSearchTerm,
    runSearch,
    recommendations,
    syncGoogleBooks,
    globalError
  } = appContext;

  const featuredBooks = [...books].sort((a, b) => b.students - a.students).slice(0, 4);
  const recommendedBooks = recommendations.length > 0 ? recommendations : books.slice(0, 8);
  const completedLibrary = books.filter((book) => completedBooks.includes(book.id));
  const tags = [
    "Too early",
    "Medium difficulty",
    "Highly readable",
    "Advanced",
    "Exam prep",
    "Project friendly",
    "User empathy",
    "Systems thinking"
  ];

  return (
    <div className="page-stack">
      <SearchHero searchTerm={searchTerm} setSearchTerm={setSearchTerm} onSearch={runSearch} />

      {globalError && <div className="error-banner home-banner">{globalError}</div>}

      <section className="content-section">
        <SectionHeader
          eyebrow="Catalog import"
          title="Grow the library with Google Books"
          description="Pull more academic titles into your project database while keeping student reviews and saved books tied to BookShelf users."
          action={
            <button type="button" className="ghost-button" onClick={syncGoogleBooks}>
              Import more books
            </button>
          }
        />
      </section>

      <section className="content-section">
        <SectionHeader
          eyebrow="Featured picks"
          title="Campus favorites"
          description="A curated mix of approachable essentials and high-value deep dives from the most active shelves."
          action={
            <Link to="/search" className="ghost-button">
              Browse all
            </Link>
          }
        />
        <BookGrid
          books={featuredBooks}
          savedSet={savedSet}
          completedSet={completedSet}
          onToggleSave={toggleSave}
          onToggleCompleted={toggleCompleted}
        />
      </section>

      <section className="content-section">
        <SectionHeader
          eyebrow="Smart recommendations"
          title="Books selected by the recommendation graph"
          description="The dashboard now blends user reviews, saved-book behavior, and popularity signals instead of only static demo sorting."
        />
        <BookGrid
          books={recommendedBooks}
          savedSet={savedSet}
          completedSet={completedSet}
          onToggleSave={toggleSave}
          onToggleCompleted={toggleCompleted}
        />
      </section>

      <section className="content-section category-panel">
        <SectionHeader
          eyebrow="Experience tags"
          title="Navigate by how a book feels, not just its title"
          description="BookShelf prioritizes real student signals to help you avoid books that are either too dense or too basic for your current semester."
        />
        <TagCloud tags={tags} />
      </section>

      <section className="content-section">
        <SectionHeader
          eyebrow="Already read"
          title="Completed books"
          description="Books you have finished stay here so your shelf separates completed reading from saved-for-later titles."
        />
        {completedLibrary.length > 0 ? (
          <BookGrid
            books={completedLibrary}
            savedSet={savedSet}
            completedSet={completedSet}
            onToggleSave={toggleSave}
            onToggleCompleted={toggleCompleted}
          />
        ) : (
          <div className="empty-state">
            <h3>No completed books yet</h3>
            <p>Mark books as completed from any book card or detail page.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default HomePage;
