import React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Compass,
  Home,
  LogOut,
  Search,
  SlidersHorizontal,
  Users,
  Bell,
  Menu,
  X,
  Sparkles,
  MessageCircle,
  Moon,
  Sun,
} from "lucide-react";

import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import Avatar from "./components/Avatar";
import Composer from "./components/Composer";
import PostCard from "./components/PostCard";
import api from "./api";

function SocialApp() {
  const { user, logout, loading } = useAuth();

  const [posts, setPosts] = useState([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  // Dark mode is enabled by default.
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("3w-theme") !== "light",
  );

  // Save theme preference.
  useEffect(() => {
    localStorage.setItem("3w-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const loadPosts = async () => {
    setFeedLoading(true);

    try {
      const { data } = await api.get("/posts");
      setPosts(data);
    } catch {
      setNotice(
        "We couldn't reach the feed. Check that the backend is running.",
      );
    } finally {
      setFeedLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadPosts();
  }, [user]);

  const visiblePosts = useMemo(
    () =>
      posts.filter((post) =>
        `${post.username} ${post.text}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [posts, query],
  );

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader-mark">3W</div>
        <span>Getting your space ready...</span>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  const updatePost = (updated) =>
    setPosts((current) =>
      current.map((post) => (post._id === updated._id ? updated : post)),
    );

  return (
    <div className={`app-shell ${darkMode ? "dark-theme" : ""}`}>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#">
            <span className="brand-mark">3W</span>
            <span>
              social<span className="brand-dot">.</span>
            </span>
          </a>

          <div className="top-search">
            <Search size={17} />
            <input
              placeholder="Search people or posts..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <kbd>⌘ K</kbd>
          </div>

          <div className="topbar-right">
            <button
              className="icon-button theme-toggle"
              onClick={() => setDarkMode((current) => !current)}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <button
              className="icon-button notification-button"
              title="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <div className="top-user">
              <Avatar name={user.username} size="small" />
              <span>{user.username}</span>
            </div>

            <button
              className="icon-button mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>

            <button
              className="icon-button logout-button"
              onClick={logout}
              title="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="layout">
        <aside className={`left-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
          <div className="side-profile">
            <Avatar name={user.username} size="large" />
            <div>
              <strong>{user.username}</strong>
              <span>Member of 3W Social</span>
            </div>
          </div>

          <div className="side-label">MENU</div>

          <button className="nav-item active">
            <Home size={19} />
            <span>Home feed</span>
            <b>•</b>
          </button>

          <button
            className="nav-item"
            onClick={() =>
              setNotice(
                "Explore is coming soon — enjoy the community feed for now.",
              )
            }
          >
            <Compass size={19} />
            <span>Explore</span>
          </button>

          <button
            className="nav-item"
            onClick={() => setNotice("You're part of the 3W Social community!")}
          >
            <Users size={19} />
            <span>Community</span>
          </button>

          <div className="sidebar-note">
            <div className="note-icon">
              <Sparkles size={17} />
            </div>
            <strong>A little reminder</strong>
            <p>Every great connection starts with a simple hello.</p>
          </div>

          <div className="side-bottom">
            <span className="online-dot" /> Community is growing <span>·</span>{" "}
            <strong>3W</strong>
          </div>
        </aside>

        <main className="feed-column">
          <div className="feed-heading">
            <div>
              <span className="section-kicker">YOUR COMMUNITY</span>
              <h1>
                Home feed<span className="heading-spark">✳</span>
              </h1>
              <p>See what's happening around you.</p>
            </div>

            <button className="filter-button" onClick={loadPosts}>
              <SlidersHorizontal size={16} /> Refresh
            </button>
          </div>

          {notice && (
            <div className="notice">
              {notice}
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}

          <Composer
            onCreated={(post) => {
              setPosts((current) => [post, ...current]);
              setNotice("Your post is live. Thanks for sharing!");
            }}
          />

          <div className="feed-divider">
            <span>RECENT UPDATES</span>
            <span>{visiblePosts.length} POSTS</span>
          </div>

          {feedLoading ? (
            <div className="empty-state">
              <div className="loader-mark">3W</div>
              <p>Loading your feed...</p>
            </div>
          ) : visiblePosts.length ? (
            visiblePosts.map((post) => (
              <PostCard key={post._id} post={post} onUpdate={updatePost} />
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <MessageCircle size={24} />
              </div>
              <h3>
                {query ? "No matching posts" : "Your feed is a fresh canvas"}
              </h3>
              <p>
                {query
                  ? "Try another search term."
                  : "Be the first to share something with the community."}
              </p>
            </div>
          )}

          <footer className="feed-footer">
            A space for good conversations.{" "}
            <span>Made with care by 3W Social.</span>
          </footer>
        </main>

        <aside className="right-sidebar">
          <div className="welcome-card">
            <div className="welcome-decoration">✳</div>
            <span className="section-kicker">HELLO THERE</span>
            <h3>
              Make today
              <br />a little more <em>social.</em>
            </h3>
            <p>Share a thought, celebrate a win, or simply say hello.</p>
            <div className="welcome-bottom">
              <span className="online-dot" /> You're right where you belong.
            </div>
          </div>

          <div className="community-card">
            <div className="community-heading">
              <strong>Community guidelines</strong>
              <span>✳</span>
            </div>
            <p>Keep this space thoughtful and welcoming.</p>
            <ul>
              <li>Be kind and respectful</li>
              <li>Share responsibly</li>
              <li>Celebrate different ideas</li>
            </ul>
          </div>

          <div className="right-foot">
            ABOUT <span>·</span> GUIDELINES <span>·</span> PRIVACY
            <br />© 2026 3W SOCIAL
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocialApp />
    </AuthProvider>
  );
}
