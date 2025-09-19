// src/pages/RecipeResults.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

/* ===================== API helpers (la fel ca înainte) ===================== */
const BASE = "https://www.themealdb.com/api/json/v1/1";

async function filterByOneIngredient(ingredient) {
  const url = `${BASE}/filter.php?i=${encodeURIComponent(ingredient)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("API error");
  const data = await res.json();
  return Array.isArray(data.meals) ? data.meals : [];
}

// AND logic – trebuie să conțină TOATE ingredientele
async function findByIngredients(ingredients) {
  const ings = ingredients.map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (ings.length === 0) return [];

  let intersection = null;
  for (const ing of ings) {
    const list = await filterByOneIngredient(ing);
    const set = new Set(list.map((m) => m.idMeal));
    intersection = intersection === null ? set : new Set([...intersection].filter((id) => set.has(id)));
    if (intersection.size === 0) return [];
  }

  // reconstruim cardurile din primul apel ca să avem thumb/title
  const firstList = await filterByOneIngredient(ings[0]);
  const byId = new Map(firstList.map((m) => [m.idMeal, m]));
  return [...intersection].map((id) => byId.get(id)).filter(Boolean);
}

async function getMealDetails(idMeal) {
  const res = await fetch(`${BASE}/lookup.php?i=${encodeURIComponent(idMeal)}`);
  if (!res.ok) throw new Error("API error");
  const data = await res.json();
  return data.meals && data.meals[0] ? data.meals[0] : null;
}

function extractIngredients(meal) {
  const out = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const meas = meal[`strMeasure${i}`];
    if (ing && ing.trim()) out.push({ ingredient: ing.trim(), measure: (meas || "").trim() });
  }
  return out;
}
/* =================== /API helpers =================== */

export default function RecipeResults() {
  const [params] = useSearchParams();
  const ingParam = params.get("ing") || "";
  const ingredients = useMemo(
    () => ingParam.split(",").map((s) => s.trim()).filter(Boolean),
    [ ingParam ]
  );

  const [loading, setLoading]   = useState(false);
  const [results, setResults]   = useState([]);
  const [error, setError]       = useState("");

  // modal state
  const [modalId, setModalId]       = useState(null);   // idMeal deschis
  const [modalMeal, setModalMeal]   = useState(null);   // detalii rețetă
  const [modalBusy, setModalBusy]   = useState(false);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const meals = await findByIngredients(ingredients);
        setResults(meals);
      } catch {
        setError("Couldn't fetch recipes. Please check your internet connection.");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [ingredients]);

  // ===== modal open/close =====
  const openModal = async (idMeal) => {
    setModalId(idMeal);
    setModalMeal(null);
    setModalBusy(true);
    try {
      const det = await getMealDetails(idMeal);
      setModalMeal(det);
    } finally {
      setModalBusy(false);
    }
  };

  const closeModal = () => {
    setModalId(null);
    setModalMeal(null);
    setModalBusy(false);
  };

  // ===== add missing ingredients to list =====
  const addMissingToList = () => {
    if (!modalMeal) return;
    const pairs = extractIngredients(modalMeal);

    let stored = [];
    try { stored = JSON.parse(localStorage.getItem("shopping_items_v1") || "[]"); } catch {}
    const have = new Set(stored.map(it => it.name.trim().toLowerCase()));

    const missing = pairs
      .map(p => p.ingredient.toLowerCase())
      .filter(n => n && !have.has(n));

    if (missing.length === 0) {
      alert("You already have all ingredients in your list. 👏");
      return;
    }

    const toAdd = missing.map(name => ({
      id: crypto.randomUUID(),
      name,
      done: false,
      createdAt: Date.now(),
    }));

    localStorage.setItem("shopping_items_v1", JSON.stringify([...stored, ...toAdd]));
    alert(`Added ${toAdd.length} missing ingredient(s) to 📒.`);
  };

  return (
    <div className="shopping-beauty">
      <header className="shopping-topbar">
        <Link to="/" className="back-link">← Back to home</Link>
        <div className="top-right">
          <Link to="/shopping-list" className="pill">📒 Open list</Link>
        </div>
      </header>

      <h1 className="shopping-h1">Matching recipes</h1>
      <p className="shopping-sub">
        Searching for: <b>{ingredients.join(", ") || "— no ingredients —"}</b>
      </p>

      {loading && <p>Loading recipes…</p>}
      {error && <div className="error" style={{ maxWidth: 560 }}>{error}</div>}

      {!loading && !error && results.length === 0 && (
        <div className="empty-state">
          <div className="empty-illustration">🍽️</div>
          <p>No recipes found that use all selected ingredients.</p>
          <p>Try fewer ingredients.</p>
        </div>
      )}

      {/* Grid cu carduri fixe (nu se mai dilată) */}
      <div className="chef-grid fixed-cards">
        <AnimatePresence initial={false}>
          {results.map((m) => (
            <motion.article
              key={m.idMeal}
              layout
              className="chef-card recipe-card"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <img className="recipe-thumb" src={m.strMealThumb} alt={m.strMeal} />
              <h4 className="recipe-title clamp-2">{m.strMeal}</h4>

              <div className="recipe-actions">
                <button className="recipe-btn" onClick={() => openModal(m.idMeal)}>
                  View details
                </button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {/* ===== Modal detalii ===== */}
      {modalId && (
        <div className="modal-backdrop" onClick={closeModal}>
          <motion.div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            {modalBusy && <p>Loading…</p>}
            {!modalBusy && modalMeal && (
              <>
                <img className="modal-thumb" src={modalMeal.strMealThumb} alt={modalMeal.strMeal} />
                <h2 className="modal-title">{modalMeal.strMeal}</h2>
                <p className="recipe-meta" style={{ marginBottom: 8 }}>
                  Area: {modalMeal.strArea || "—"} • Category: {modalMeal.strCategory || "—"}
                </p>

                <ul className="modal-ingredients">
                  {extractIngredients(modalMeal).map((p, i) => (
                    <li key={i}>{p.ingredient} {p.measure ? `— ${p.measure}` : ""}</li>
                  ))}
                </ul>

                <div className="modal-actions">
                  <button className="recipe-btn ghost" onClick={closeModal}>Close</button>
                  <button className="recipe-btn" onClick={addMissingToList}>
                    ➕ Add missing to 📒
                  </button>
                  {modalMeal.strSource && (
                    <a
                      className="link-btn"
                      href={modalMeal.strSource}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Source ↗
                    </a>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
