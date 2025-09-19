// src/pages/ShoppingList.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const QUICK_CHIPS = [
  "tomato", "cucumber", "onion", "garlic", "olive oil",
  "lemon", "bread", "milk", "eggs", "flour", "sugar", "rice",
];

export default function ShoppingList() {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem("shopping_items_v1");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [query, setQuery] = useState("");
  const [showOnlyTodo, setShowOnlyTodo] = useState(false);
  const [sortBy, setSortBy] = useState("recent"); // recent | az | za
  const navigate = useNavigate();

  // persist in localStorage
  useEffect(() => {
    localStorage.setItem("shopping_items_v1", JSON.stringify(items));
  }, [items]);

  // stats
  const stats = useMemo(() => {
    const total = items.length;
    const done = items.filter((i) => i.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }, [items]);

  // selected count (for button state)
  const selectedCount = useMemo(() => items.filter(i => i.done).length, [items]);

  // derived list
  const filtered = useMemo(() => {
    let list = items;
    if (showOnlyTodo) list = list.filter((i) => !i.done);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((i) => i.name.toLowerCase().includes(q));
    if (sortBy === "az") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "za") list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    return list; // recent = keep insertion order
  }, [items, query, showOnlyTodo, sortBy]);

  // actions
  const addItem = (name) => {
    const clean = name.trim();
    if (!clean) return;
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: clean, done: false, createdAt: Date.now() },
    ]);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    addItem(query);
    setQuery("");
  };

  const toggle = (id) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));

  const removeItem = (id) =>
    setItems((prev) => prev.filter((it) => it.id !== id));

  const clearDone = () =>
    setItems((prev) => prev.filter((it) => !it.done));

  const goSearchRecipes = () => {
    const selected = items
      .filter((it) => it.done)
      .map((it) => it.name.trim())
      .filter(Boolean);
    const queryStr = encodeURIComponent(selected.join(","));
    navigate(`/recipes?ing=${queryStr}`);
  };

  return (
    <div className="shopping-beauty">
      <header className="shopping-topbar">
        <Link to="/" className="back-link">← Back to home</Link>
        <div className="top-right">
          <div className="ring" aria-label={`Progress ${stats.pct}%`} title={`${stats.pct}% complete`}>
            <svg viewBox="0 0 36 36" className="ring-svg">
              <path className="ring-bg" d="M18 2.0845 a 15.9155 15.9155 0 1 1 0 31.831 a 15.9155 15.9155 0 1 1 0 -31.831"/>
              <path className="ring-fg" strokeDasharray={`${stats.pct}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 1 1 0 31.831 a 15.9155 15.9155 0 1 1 0 -31.831"/>
              <text x="18" y="20.35" className="ring-text">{stats.pct}%</text>
            </svg>
          </div>
          <button className="pill ghost" onClick={clearDone} title="Clear checked">
            🧹 Clear
          </button>
          <button
            className="pill primary"
            onClick={goSearchRecipes}
            title="Search recipes with checked ingredients"
            disabled={selectedCount === 0}
          >
            🍳 Done — search recipes {selectedCount > 0 ? `(${selectedCount})` : ""}
          </button>
        </div>
      </header>

      <h1 className="shopping-h1">Your shopping list</h1>
      <p className="shopping-sub">
        You have <b>{stats.total}</b> items, <b>{stats.done}</b> checked.
      </p>

      {/* Search bar / add item */}
      <form onSubmit={onSubmit} className="beauty-search">
        <span className="search-icon">🔎</span>
        <input
          className="beauty-input"
          placeholder="Add or search items… (Enter to add)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="pill primary" type="submit">Add</button>
      </form>

      {/* Quick chips */}
      <div className="chip-row">
        {QUICK_CHIPS.map((c) => (
          <button key={c} className="chip" onClick={() => addItem(c)}>
            {c}
          </button>
        ))}
      </div>

      {/* Filters + sort */}
      <div className="toolbar">
        <label className="toggle">
          <input
            type="checkbox"
            checked={showOnlyTodo}
            onChange={(e) => setShowOnlyTodo(e.target.checked)}
          />
          <span>Show only unchecked</span>
        </label>
        <div className="sort">
          <span>Sort:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="recent">recent</option>
            <option value="az">A → Z</option>
            <option value="za">Z → A</option>
          </select>
        </div>
      </div>

      {/* The list */}
      <ul className="beauty-list">
        <AnimatePresence initial={false}>
          {filtered.map((it) => (
            <motion.li
              key={it.id}
              layout
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className={`beauty-item ${it.done ? "done" : ""}`}
            >
              <label className="beauty-check">
                <input type="checkbox" checked={it.done} onChange={() => toggle(it.id)} />
                <span>{it.name}</span>
              </label>
              <div className="item-actions">
                <button className="tiny ghost" onClick={() => addItem(it.name)}>➕</button>
                <button className="tiny danger" onClick={() => removeItem(it.id)}>✕</button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-illustration">🛒</div>
          <p>Your list is empty. Use the chips above or type in the search bar.</p>
        </div>
      )}
    </div>
  );
}
