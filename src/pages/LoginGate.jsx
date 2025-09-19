// src/pages/LoginGate.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Footer from "../components/Footer";
import heroImg from "../assets/cat.jpg";

const CHEF_PICKS = [
  {
    id: 1,
    title: "Classic Ratatouille",
    chef: "Juli Warfel Bitler ",
    time: "45 min",
    tag: "veggie",
    url: "https://www.allrecipes.com/recipe/222006/disneys-ratatouille/",
  },
  {
    id: 2,
    title: "Herbed Provencal Chicken",
    chef: "Chef Pam.",
    time: "25 min",
    tag: "comfort",
    url: "https://www.sidewalkshoes.com/herbs-de-provence-chicken/",
  },
  {
    id: 3,
    title: "Light Tiramisu",
    chef: "Chef Veena",
    time: "4 hours and 40 minutes",
    tag: "dessert",
    url: "https://veenaazmanov.com/best-skinny-tiramisu-ever-guilt-free-desserts/",
  },
  {
    id: 4,
    title: "Crispy Lemon Chickpeas",
    chef: "Chef Kayla",
    time: "40 min",
    tag: "vegetarian",
    url: "https://kaylaskitchandfix.com/lemon-garlic-roasted-chickpeas/",
  },
];

const FOOD_NEWS = [
    { 
      id: "n1", 
      title: "Tomato season — how to pick the sweetest ones", 
      date: "Aug 14",
      url: "https://joegardener.com/when-is-the-best-time-to-pick-a-tomato/",
    },
    { 
      id: "n2", 
      title: "5 spices that level up salads", 
      date: "Aug 12",
      url: "https://loukinenson4th.com/5-unique-spices-to-add-to-your-salad/"
    },
    { 
      id: "n3", 
      title: "Perfect veggie stock for risotto", 
      date: "Aug 10",
      url: "https://www.loveandlemons.com/how-to-make-vegetable-stock/"
    },
  ];
  

export default function LoginGate() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);

  // If already logged in, skip straight to landing
  useEffect(() => {
    const loggedIn = localStorage.getItem("auth") === "true";
    if (loggedIn) {
      setIsAuthenticated(true);
      setDoorsOpen(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please fill in both email and password.");
      return;
    }
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const ok = email.trim().toLowerCase() === "ana@example.com" && password === "parola123";
    setIsLoading(false);
    if (!ok) {
      setError("Incorrect credentials. Try ana@example.com / parola123 (demo).");
      return;
    }
    localStorage.setItem("auth", "true");
    setIsAuthenticated(true);
    setTimeout(() => setDoorsOpen(true), 600);
  };

  const logout = () => {
    localStorage.removeItem("auth");
    setIsAuthenticated(false);
    setDoorsOpen(false);
    setEmail("");
    setPassword("");
  };

  return (
    <div className={`page ${isAuthenticated ? "page-auth" : ""}`}>
      <div className="market-backdrop" aria-hidden />

      {/* Floating 📒 button to shopping list (visible after login) */}
      {isAuthenticated && (
        <Link
          className="floating-list-btn icon-only"
          to="/shopping-list"                      
          title="Open shopping list"
          aria-label="Open shopping list"
        >
          📒
        </Link>
      )}

      {/* Logout (optional) when you’re on the landing */}
      {isAuthenticated && doorsOpen && (
        <button
          onClick={logout}
          className="hero-btn ghost"
          style={{ position: "fixed", top: 14, left: 14, zIndex: 10 }}
          title="Log out"
        >
          Logout
        </button>
      )}

      {/* Login form */}
      {!isAuthenticated && (
        <div className="card">
          <h1 className="title">Welcome to your digital kitchen 👩‍🍳</h1>
          <p className="subtitle">Let’s see what’s on the menu today...</p>
          <form onSubmit={handleSubmit} className="form">
            <label className="label">
              Email
              <input
                type="email"
                placeholder="ana@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                required
              />
            </label>
            <label className="label">
              Password
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                required
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button type="submit" className="button" disabled={isLoading}>
              {isLoading ? "Checking..." : "Login"}
            </button>
            <p className="hint">Demo: ana@example.com / parola123</p>
          </form>
        </div>
      )}

      {/* Doors + Landing (scrollable) */}
      <AnimatePresence>
        {isAuthenticated && (
          <motion.div
            className={`overlay ${doorsOpen ? "overlay-scroll" : ""}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* LEFT DOOR */}
            <motion.div
              className="door left-door"
              initial={{ x: 0 }}
              animate={{ x: doorsOpen ? -window.innerWidth : 0 }}
              transition={{ duration: doorsOpen ? 2.2 : 0, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="handle-left" />
            </motion.div>

            {/* RIGHT DOOR */}
            <motion.div
              className="door right-door"
              initial={{ x: 0 }}
              animate={{ x: doorsOpen ? window.innerWidth : 0 }}
              transition={{ duration: doorsOpen ? 2.2 : 0, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="handle-right" />
            </motion.div>

            {/* Landing page after doors open */}
            {doorsOpen && (
              <>
                <motion.main
                  className="home-wrap"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                >
                  {/* Hero */}
                  <section className="home-hero">
                    <div className="hero-left">
                      <h2 className="hero-title">Welcome to your digital kitchen</h2>
                      <p className="hero-sub">
                        Clean recipes, chef picks and fresh ideas every day.
                      </p>
                      <div className="hero-cta">
                        {/* Scroll to local sections */}
                        <a className="hero-btn" href="#chefs">See picks</a>
                        <a className="hero-btn ghost" href="#news">See news</a>

                        {/* Real route to list */}
                        <Link className="hero-btn ghost" to="/shopping-list">
                          📒 Open list
                        </Link>

                        {/* Dark / light toggle */}
                        <button
                          className="hero-btn ghost"
                          onClick={() => document.body.classList.toggle("dark")}
                          title="Toggle Dark/Light"
                        >
                          🌙/🌞
                        </button>
                      </div>
                    </div>
                    <div className="hero-right">
                      {/* themed image instead of empty card */}
                      <div className="hero-door-art" aria-hidden>
                        <img src={heroImg} alt="Fresh ingredients" className="hero-poster" />
                        <div className="door-gloss" />
                        <div className="door-glint" />
                      </div>
                    </div>
                  </section>

                  {/* Chef picks (each card now opens an external recipe) */}
                  <section id="chefs" className="home-section">
                    <h3 className="section-title">Chef recommendations</h3>
                    <div className="chef-grid">
                      {CHEF_PICKS.map((r) => (
                        <article key={r.id} className="chef-card">
                          <div className={`badge ${r.tag}`}>{r.tag}</div>
                          <h4 className="recipe-title">{r.title}</h4>
                          <p className="recipe-meta">{r.chef} • {r.time}</p>
                          <a
                            className="recipe-btn"
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Open: ${r.title}`}
                          >
                            Find recipes
                          </a>
                        </article>
                      ))}
                    </div>
                  </section>

                  {/* News */}
                  <section id="news" className="home-section">
  <h3 className="section-title">Food news</h3>
  <ul className="news-list">
    {FOOD_NEWS.map((n) => (
      <li key={n.id} className="news-item">
        <span className="news-date">{n.date}</span>
        <a
          className="news-link"
          href={n.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {n.title}
        </a>
      </li>
    ))}
  </ul>
</section>
                </motion.main>

                {/* Footer at the end of the landing page */}
                <Footer />
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
