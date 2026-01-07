import { Link } from "react-router-dom";
import { useState } from "react";
import { useFavorites } from "../context/FavoritesContext.jsx";

function Header() {
  const { favorites, favoritesCount, favoriteGroups, favoriteGroupsCount } =
    useFavorites();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <header className="bg-gray-800 p-4 text-white flex justify-between items-center">
      <h1 className="text-xl font-bold">Fitness Workout Planner</h1>
      <nav className="flex gap-4 relative">
        <Link
          to="/"
          className="text-white no-underline px-4 py-2 rounded hover:bg-blue-500"
        >
          Home
        </Link>
        <Link
          to="/exercises"
          className="text-white no-underline px-4 py-2 rounded hover:bg-blue-500"
        >
          Exercises
        </Link>
        <Link
          to="/my-routines"
          className="text-white no-underline px-4 py-2 rounded hover:bg-blue-500"
        >
          My Routines
        </Link>
        <Link
          to="/progress"
          className="text-white no-underline px-4 py-2 rounded hover:bg-blue-500"
        >
          Progress
        </Link>
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="text-white no-underline px-4 py-2 rounded hover:bg-blue-500 relative"
          >
            Favorites
            {favoritesCount + favoriteGroupsCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-1">
                {favoritesCount + favoriteGroupsCount}
              </span>
            )}
          </button>
          {showDropdown && (
            <div className="absolute top-full right-0 bg-white text-black rounded shadow-lg mt-1 w-64 max-h-64 overflow-y-auto z-10">
              {favorites.length > 0 || favoriteGroups.length > 0 ? (
                <>
                  {favoriteGroups.map((group, index) => (
                    <div
                      key={`group-${index}`}
                      className="p-2 border-b last:border-b-0 hover:bg-gray-100"
                    >
                      <div className="font-semibold capitalize">
                        {group} (Muscle Group)
                      </div>
                    </div>
                  ))}
                  {favorites.map((exercise, index) => (
                    <div
                      key={`${exercise.id}-${index}`}
                      className="p-2 border-b last:border-b-0 hover:bg-gray-100"
                    >
                      <div className="font-semibold">{exercise.name}</div>
                      <div className="text-sm text-gray-600">
                        {exercise.target}
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <div className="p-2 text-gray-500">No favorites yet</div>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Header;
