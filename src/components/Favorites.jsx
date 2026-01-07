import { useState, useEffect } from "react";
import ExerciseDetail from "./ExerciseDetail";
import { useFavorites } from "../context/FavoritesContext.jsx";

function Favorites() {
  const {
    favorites,
    removeFavorite,
    clearFavorites,
    toggleFavorite,
    isFavorite,
  } = useFavorites();
  const [filteredFavorites, setFilteredFavorites] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExercise, setSelectedExercise] = useState(null);

  useEffect(() => {
    const filtered = favorites.filter((exercise) =>
      exercise.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredFavorites(filtered);
  }, [searchTerm, favorites]);

  const addToWorkout = (exercise) => {
    // eslint-disable-next-line no-unused-vars
    // Placeholder
    alert("Added to current workout!");
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">My Favorites</h2>
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search favorites..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded flex-1"
        />
        <button
          onClick={clearFavorites}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Clear All
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFavorites.map((exercise) => {
          const favored = isFavorite(exercise.id);
          return (
            <div
              key={exercise.id}
              className="relative bg-gray-100 p-4 rounded-lg cursor-pointer hover:bg-gray-200"
              onClick={() => setSelectedExercise(exercise)}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(exercise);
                }}
                className={`absolute top-2 right-2 rounded-full p-1 text-lg shadow-sm transition
                  ${
                    favored
                      ? "bg-white text-red-500"
                      : "bg-white text-gray-400 hover:text-red-500 hover:scale-110"
                  }`}
              >
                {favored ? "❤️" : "♡"}
              </button>
              <img
                src={exercise.gifUrl}
                alt={exercise.name}
                className="w-full h-32 object-cover mb-2 rounded"
              />
              <h3 className="text-lg font-semibold mb-1">{exercise.name}</h3>
              <p className="text-gray-600 mb-2">{exercise.target}</p>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFavorite(exercise.id);
                  }}
                  className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                >
                  Remove
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToWorkout(exercise);
                  }}
                  className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
                >
                  Add to Workout
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {selectedExercise && (
        <ExerciseDetail
          exercise={selectedExercise}
          onClose={() => setSelectedExercise(null)}
          onAddToFavorites={toggleFavorite}
          onAddToWorkout={addToWorkout}
        />
      )}
    </div>
  );
}

export default Favorites;
