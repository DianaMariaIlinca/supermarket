// src/services/recipes.js

const BASE = "https://www.themealdb.com/api/json/v1/1";

// întoarce [{idMeal, strMeal, strMealThumb}] pentru UN ingredient
async function filterByOneIngredient(ingredient) {
  const url = `${BASE}/filter.php?i=${encodeURIComponent(ingredient)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Eroare la API");
  const data = await res.json();
  return Array.isArray(data.meals) ? data.meals : [];
}

// Intersectează rezultatele pentru MAI MULTE ingrediente
export async function findByIngredients(ingredients) {
  const ings = ingredients
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (ings.length === 0) return [];

  // cere pe rând și intersectează id-urile
  let intersection = null;
  for (const ing of ings) {
    const list = await filterByOneIngredient(ing);
    const set = new Set(list.map((m) => m.idMeal));
    if (intersection === null) {
      intersection = set;
    } else {
      intersection = new Set([...intersection].filter((id) => set.has(id)));
    }
  }
  if (!intersection || intersection.size === 0) return [];

  // reconstruim obiectele pentru id-urile intersectate
  // (luăm din ultimul list cerut ca să avem și thumbnails)
  const lastList = await filterByOneIngredient(ings[0]);
  const byId = new Map(lastList.map((m) => [m.idMeal, m]));
  return [...intersection].map((id) => byId.get(id)).filter(Boolean);
}

// Detalii complete pentru o masă
export async function getMealDetails(idMeal) {
  const url = `${BASE}/lookup.php?i=${encodeURIComponent(idMeal)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Eroare la API");
  const data = await res.json();
  return data.meals && data.meals[0] ? data.meals[0] : null;
}

// Extrage lista de ingrediente + măsuri din obiectul de detalii
export function extractIngredients(meal) {
  const pairs = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const meas = meal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      pairs.push({
        ingredient: ing.trim(),
        measure: (meas || "").trim(),
      });
    }
  }
  return pairs;
}
