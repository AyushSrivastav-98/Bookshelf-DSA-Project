import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import { apiRequest } from "./api";
import BookDetailsPage from "./pages/BookDetailsPage";
import DashboardPage from "./pages/DashboardPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import SearchResultsPage from "./pages/SearchResultsPage";
import SignupPage from "./pages/SignupPage";

function ProtectedRoute({ currentUser, children }) {
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [books, setBooks] = useState([]);
  const [communityFeedback, setCommunityFeedback] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [globalError, setGlobalError] = useState("");
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);

  const [currentUser, setCurrentUser] = useState(() => {
    const stored = window.localStorage.getItem("bookshelf-current-user");
    return stored ? JSON.parse(stored) : null;
  });
  const [authToken, setAuthToken] = useState(() => window.localStorage.getItem("bookshelf-token"));
  const [savedBooks, setSavedBooks] = useState([]);
  const [completedBooks, setCompletedBooks] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    const stored = window.localStorage.getItem("bookshelf-recent");
    return stored ? JSON.parse(stored) : [];
  });
  const [userRatings, setUserRatings] = useState([]);

  const refreshCatalog = useCallback(
    async (tokenOverride = authToken) => {
      setIsCatalogLoading(true);
      try {
        const data = await apiRequest("/api/catalog", { token: tokenOverride });
        setBooks(data.books || []);
        setCommunityFeedback(data.communityFeedback || {});
        setSavedBooks(data.userLibrary?.savedBookIds || []);
        setCompletedBooks(data.userLibrary?.completedBookIds || []);
        setUserRatings(data.userLibrary?.reviews || []);
        setRecommendations(data.personalizedRecommendations || []);
        setGlobalError("");
        return data;
      } catch (error) {
        setGlobalError(error.message || "Could not load the catalog.");
        throw error;
      } finally {
        setIsCatalogLoading(false);
      }
    },
    [authToken]
  );

  useEffect(() => {
    refreshCatalog().catch(() => {});
  }, [refreshCatalog]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("bookshelf-current-user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("bookshelf-current-user");
    }
  }, [currentUser]);

  useEffect(() => {
    if (authToken) {
      localStorage.setItem("bookshelf-token", authToken);
    } else {
      localStorage.removeItem("bookshelf-token");
    }
  }, [authToken]);

  useEffect(() => {
    localStorage.setItem("bookshelf-recent", JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  const savedSet = useMemo(() => new Set(savedBooks), [savedBooks]);
  const completedSet = useMemo(() => new Set(completedBooks), [completedBooks]);

  const ratingsMap = useMemo(() => {
    const map = {};
    userRatings.forEach((item) => {
      map[item.bookId] = item;
    });
    return map;
  }, [userRatings]);

  const syncGoogleBooks = useCallback(async () => {
    await apiRequest("/api/books/import-google", { method: "POST" });
    await refreshCatalog(authToken);
  }, [authToken, refreshCatalog]);

  const searchGoogleBooks = useCallback(
    async (query) => {
      const normalizedQuery = query.trim();
      if (!normalizedQuery) {
        return null;
      }

      const result = await apiRequest("/api/books/import-google", {
        method: "POST",
        body: { query: normalizedQuery }
      });
      await refreshCatalog(authToken);
      return result;
    },
    [authToken, refreshCatalog]
  );

  const handleAuthSuccess = useCallback(
    async (path, payload) => {
      const data = await apiRequest(path, {
        method: "POST",
        body: payload
      });
      setCurrentUser(data.user);
      setAuthToken(data.token);
      await refreshCatalog(data.token);
      navigate("/dashboard");
    },
    [navigate, refreshCatalog]
  );

  const signUpUser = useCallback(
    async (payload) => {
      await handleAuthSuccess("/api/auth/signup", payload);
    },
    [handleAuthSuccess]
  );

  const logInUser = useCallback(
    async (payload) => {
      await handleAuthSuccess("/api/auth/login", payload);
    },
    [handleAuthSuccess]
  );

  const logOutUser = useCallback(async () => {
    try {
      if (authToken) {
        await apiRequest("/api/auth/logout", {
          method: "POST",
          token: authToken
        });
      }
    } catch (error) {
      // Ignore logout failures so the client can still reset cleanly.
    }

    setCurrentUser(null);
    setAuthToken("");
    setSavedBooks([]);
    setCompletedBooks([]);
    setUserRatings([]);
    setRecommendations([]);
    navigate("/login");
    refreshCatalog("").catch(() => {});
  }, [authToken, navigate, refreshCatalog]);

  const ensureAuthenticated = useCallback(() => {
    if (!currentUser || !authToken) {
      navigate("/login");
      throw new Error("Please log in to continue.");
    }
  }, [authToken, currentUser, navigate]);

  const toggleSave = useCallback(
    async (bookId) => {
      ensureAuthenticated();
      await apiRequest(`/api/me/saved/${bookId}`, {
        method: "POST",
        token: authToken
      });
      await refreshCatalog(authToken);
    },
    [authToken, ensureAuthenticated, refreshCatalog]
  );

  const toggleCompleted = useCallback(
    async (bookId) => {
      ensureAuthenticated();
      await apiRequest(`/api/me/completed/${bookId}`, {
        method: "POST",
        token: authToken
      });
      await refreshCatalog(authToken);
    },
    [authToken, ensureAuthenticated, refreshCatalog]
  );

  const rateBook = useCallback(
    async (payload) => {
      ensureAuthenticated();
      await apiRequest("/api/reviews", {
        method: "POST",
        token: authToken,
        body: payload
      });
      await refreshCatalog(authToken);
    },
    [authToken, ensureAuthenticated, refreshCatalog]
  );

  const trackViewedBook = useCallback((bookId) => {
    setRecentlyViewed((current) => [bookId, ...current.filter((item) => item !== bookId)].slice(0, 8));
  }, []);

  const runSearch = useCallback(
    (term) => {
      const normalized = term.trim();
      setSearchTerm(normalized);

      if (!normalized) {
        navigate("/search");
        return;
      }

      navigate(`/search?q=${encodeURIComponent(normalized)}`);
    },
    [navigate]
  );

  const appContext = {
    books,
    currentUser,
    savedBooks,
    completedBooks,
    savedSet,
    completedSet,
    userRatings,
    ratingsMap,
    communityFeedback,
    recentlyViewed,
    recommendations,
    searchTerm,
    setSearchTerm,
    toggleSave,
    toggleCompleted,
    runSearch,
    rateBook,
    trackViewedBook,
    syncGoogleBooks,
    searchGoogleBooks,
    isCatalogLoading,
    globalError
  };

  const hideChrome = location.pathname === "/login" || location.pathname === "/signup";

  return (
    <div className="app-shell">
      {!hideChrome && (
        <Navbar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onSearch={runSearch}
          savedCount={savedBooks.length}
          currentUser={currentUser}
          onLogout={logOutUser}
        />
      )}

      <main className={hideChrome ? "app-main auth-main" : "app-main"}>
        <Routes>
          <Route path="/" element={<HomePage appContext={appContext} />} />
          <Route path="/search" element={<SearchResultsPage appContext={appContext} />} />
          <Route path="/books/:bookId" element={<BookDetailsPage appContext={appContext} />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute currentUser={currentUser}>
                <DashboardPage appContext={appContext} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute currentUser={currentUser}>
                <ProfilePage appContext={appContext} />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage onLogin={logInUser} />} />
          <Route path="/signup" element={<SignupPage onSignup={signUpUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!hideChrome && <Footer />}
    </div>
  );
}

export default App;
