import { createContext, useContext, useEffect, useState } from "react";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [favoriteGroups, setFavoriteGroups] = useState([]);

  // Load favorites from localStorage on first mount
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("favorites")) || [];
      if (Array.isArray(stored)) {
        setFavorites(stored);
      }
    } catch {
      setFavorites([]);
    }
    try {
      const storedGroups =
        JSON.parse(localStorage.getItem("favoriteGroups")) || [];
      if (Array.isArray(storedGroups)) {
        setFavoriteGroups(storedGroups);
      }
    } catch {
      setFavoriteGroups([]);
    }
  }, []);

  // Persist favorites whenever they change
  useEffect(() => {
    try {
      localStorage.setItem("favorites", JSON.stringify(favorites));
    } catch {
      // ignore write errors
    }
  }, [favorites]);

  // Persist favoriteGroups whenever they change
  useEffect(() => {
    try {
      localStorage.setItem("favoriteGroups", JSON.stringify(favoriteGroups));
    } catch {
      // ignore write errors
    }
  }, [favoriteGroups]);

  const isFavorite = (id) => favorites.some((ex) => ex.id === id);

  const addFavorite = (exercise) => {
    setFavorites((prev) => [...prev, exercise]);
  };

  const removeFavorite = (id) => {
    setFavorites((prev) => prev.filter((ex) => ex.id !== id));
  };

  const toggleFavorite = (exercise) => {
    setFavorites((prev) => [...prev, exercise]);
  };

  const isFavoriteGroup = (name) => favoriteGroups.includes(name);

  const addFavoriteGroup = (groupName) => {
    setFavoriteGroups((prev) =>
      prev.includes(groupName) ? prev : [...prev, groupName]
    );
  };

  const removeFavoriteGroup = (groupName) => {
    setFavoriteGroups((prev) => prev.filter((g) => g !== groupName));
  };

  const toggleFavoriteGroup = (groupName) => {
    setFavoriteGroups((prev) =>
      prev.includes(groupName)
        ? prev.filter((g) => g !== groupName)
        : [...prev, groupName]
    );
  };

  const clearFavorites = () => setFavorites([]);

  const clearFavoriteGroups = () => setFavoriteGroups([]);

  const value = {
    favorites,
    favoritesCount: favorites.length,
    favoriteGroups,
    favoriteGroupsCount: favoriteGroups.length,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavoriteGroup,
    addFavoriteGroup,
    removeFavoriteGroup,
    toggleFavoriteGroup,
    clearFavorites,
    clearFavoriteGroups,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return ctx;
}
