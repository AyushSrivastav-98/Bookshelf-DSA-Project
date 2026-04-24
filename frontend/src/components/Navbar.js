import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { API_BASE_URL } from "../api";
import logo from "../assets/bookshelf-mark.svg";

function Navbar({ searchTerm, setSearchTerm, onSearch, savedCount, currentUser, onLogout }) {
  const [suggestions, setSuggestions] = useState([]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(searchTerm);
  };

  const handleSearchChange = async (event) => {
    const value = event.target.value;
    setSearchTerm(value);

    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(value)}`);
      const data = await response.json();
      setSuggestions(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSuggestionClick = (value) => {
    setSearchTerm(value);
    setSuggestions([]);
    onSearch(value);
  };

  const userLabel = currentUser?.name?.trim() || currentUser?.email || "";
  const userInitial = userLabel ? userLabel.charAt(0).toUpperCase() : "";

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <img src={logo} alt="BookShelf logo" className="brand-mark" />
        <div>
          <span className="brand-name">BookShelf</span>
          <span className="brand-subtitle">Smart library discovery</span>
        </div>
      </Link>

      <form className="nav-search" onSubmit={handleSubmit}>
        <input
          type="search"
          placeholder="Search books..."
          value={searchTerm}
          onChange={handleSearchChange}
        />

        {suggestions.length > 0 && (
          <div className="suggestions-box">
            {suggestions.map((item, index) => (
              <button
                key={`${item}-${index}`}
                type="button"
                className="suggestion-item"
                onClick={() => handleSuggestionClick(item)}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </form>

      <nav className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </nav>

      <div className="nav-actions">
        <div className="saved-pill">{savedCount} saved</div>

        {currentUser ? (
          <>
            <Link to="/profile" className="nav-user-badge">
              <span className="nav-user-avatar">{userInitial}</span>
            </Link>
            <button type="button" className="ghost-button" onClick={onLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="ghost-button">
              Login
            </Link>
            <Link to="/signup" className="primary-button">
              Sign up
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
