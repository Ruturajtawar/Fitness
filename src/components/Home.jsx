import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchExercises } from "../services/exerciseService";
import { useFavorites } from "../context/FavoritesContext.jsx";

function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [featuredExercises, setFeaturedExercises] = useState([]);
  const navigate = useNavigate();
  const { addFavorite, addFavoriteGroup } = useFavorites();

  useEffect(() => {
    const featured = [
      {
        id: "0001",
        name: "Push-ups",
        target: "chest",
        gifUrl:
          "https://cdn.mos.cms.futurecdn.net/oYDbf5hQAePHEBNZTQMXRA-1200-80.jpg",
      },
      {
        id: "0002",
        name: "Squats",
        target: "legs",
        gifUrl:
          "https://www.gymshark.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2F8urtyqugdt2l%2F4R34dGkHiaDQolsk8Vfog7%2Ffdc24151c20981e7566d067d1d027e79%2Fgoblet-squat-mobile.jpg&w=3840&q=85",
      },
      {
        id: "0003",
        name: "Deadlifts",
        target: "back",
        gifUrl:
          "https://blogscdn.thehut.net/app/uploads/sites/495/2021/03/shutterstock_1454693165opt_hero_1616159843_1616751160.jpg",
      },
      {
        id: "0004",
        name: "Planks",
        target: "core",
        gifUrl:
          "https://hips.hearstapps.com/hmg-prod/images/athletic-man-doing-the-plank-for-abs-and-core-royalty-free-image-1708006586.jpg?crop=0.88847xw:1xh;center,top&resize=1200:*",
      },
    ];
    setFeaturedExercises(featured);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm) {
      navigate(`/exercises?search=${searchTerm}`);
    }
  };

  const quickAccess = [
    {
      name: "chest",
      image:
        "https://images.ctfassets.net/8urtyqugdt2l/4wPk3KafRwgpwIcJzb0VRX/4894054c6182c62c1d850628935a4b0b/desktop-best-chest-exercises.jpg",
    },
    {
      name: "back",
      image:
        "https://www.mensjournal.com/.image/w_1200,h_675,g_auto,c_fill/MTk2MTM2MTExNjc2MTM5MDEz/best-back-exercises-and-back-workouts-dumbbell-row.jpg",
    },
    {
      name: "legs",
      image:
        "https://hips.hearstapps.com/hmg-prod/images/young-man-training-on-a-leg-machine-in-the-gym-royalty-free-image-1704212901.jpg?crop=1xw:0.84415xh;center,top",
    },
    {
      name: "shoulders",
      image:
        "https://cdn.muscleandstrength.com/sites/default/files/field/feature-image/workout/the-best-shoulder-workout-thumb.jpg",
    },
    {
      name: "arms",
      image:
        "https://www.allmaxnutrition.com/cdn/shop/articles/IMG_3822-1-1536x1023-9691127_1492ef91-01f0-4874-8fe8-362d42f9209b.jpg?v=1760436931&width=1500",
    },
    {
      name: "triceps",
      image:
        "https://cdn.shopify.com/s/files/1/0618/9462/3460/articles/tw5_9e29b6ea-563d-48e1-be4f-2d91b84c675f.jpg?v=1758111339",
    },
  ];

  return (
    <div className="p-8 bg-black text-white min-h-screen">
      <section className="text-center bg-gradient-to-r from-blue-500/80 to-purple-600/80 bg-[url('https://images.wallpaperscraft.com/image/single/gym_disks_weight_118105_2560x1440.jpg')] bg-cover bg-center p-12 rounded-lg mb-8 hover:scale-105 transition-transform duration-300 cursor-pointer">
        <h1 className="text-4xl font-bold mb-4 text-white drop-shadow-lg">
          PRIME FITNESS CLUB
        </h1>
        <p className="text-lg mb-4 text-white drop-shadow-lg">
          Discover exercises, create routines, and track your progress.
        </p>
        <p className="text-sm mb-8 text-blue-100 drop-shadow">
          Start your fitness journey today!
        </p>
        <form onSubmit={handleSearch} className="flex justify-center gap-4">
          <input
            type="text"
            placeholder="Search exercises..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded w-80 focus:outline-none focus:ring-2 focus:ring-white drop-shadow"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-white text-blue-500 rounded hover:bg-gray-100 transition-colors drop-shadow"
          >
            Search
          </button>
        </form>
      </section>
      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">
          Quick Access by Muscle Group
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {quickAccess.map((group) => (
            <div
              key={group.name}
              onClick={() => navigate(`/exercises?target=${group.name}`)}
              className="w-full text-white p-4 rounded-lg text-center cursor-pointer hover:scale-105 hover:shadow-lg transition-all duration-300 relative"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addFavoriteGroup(group.name);
                }}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 text-sm hover:bg-red-600"
              >
                ❤️
              </button>
              <div className="relative">
                <img
                  src={group.image}
                  alt={group.name}
                  className="w-full h-40 object-cover rounded mb-2"
                />
                <h3 className="absolute inset-0 flex items-center justify-center font-semibold capitalize text-lg text-white">
                  {group.name}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Featured Exercises</h2>
        <button
          onClick={() => featuredExercises.forEach((ex) => addFavorite(ex))}
          className="mb-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Add All Featured to Favorites
        </button>
        <div className="flex overflow-x-auto gap-4 pb-4">
          {featuredExercises.map((exercise) => (
            <div
              key={exercise.id}
              className="min-w-64 bg-gray-800 p-4 rounded-lg text-center cursor-pointer hover:scale-105 hover:bg-gray-700 transition-all duration-300 shadow-lg hover:shadow-xl border border-gray-700 relative"
              onClick={() => navigate(`/exercises/${exercise.id}`)}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addFavorite(exercise);
                }}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 text-sm hover:bg-red-600"
              >
                ❤️
              </button>
              <img
                src={exercise.gifUrl}
                alt={exercise.name}
                className="w-full h-40 object-cover rounded mb-2"
              />
              <h3 className="font-semibold text-lg mb-1">{exercise.name}</h3>
              <p className="text-gray-300 text-sm">{exercise.target}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
