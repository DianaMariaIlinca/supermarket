// src/App.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import LoginGate from "./pages/LoginGate.jsx";
import ShoppingList from "./pages/ShoppingList.jsx";
import RecipeResults from "./pages/RecipeResults.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginGate />} />
      <Route path="/shopping-list" element={<ShoppingList />} />
      <Route path="/recipes" element={<RecipeResults />} />
    </Routes>
  );
}
