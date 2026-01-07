import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  fetchExercises,
  fetchBodyParts,
  fetchTargets,
  fetchEquipment,
} from "../services/exerciseService";
import ExerciseDetail from "./ExerciseDetail";
import { useFavorites } from "../context/FavoritesContext.jsx";

function Exercises() {
  const [exercises, setExercises] = useState([]);
  const [filteredExercises, setFilteredExercises] = useState([]);
  const [bodyParts, setBodyParts] = useState([]);
  const [targets, setTargets] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [selectedBodyPart, setSelectedBodyPart] = useState("");
  const [selectedTarget, setSelectedTarget] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [selectedAdvancedGroup, setSelectedAdvancedGroup] = useState("");
  const exercisesPerPage = 20;
  const [searchParams] = useSearchParams();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Curated advanced exercises per group (names must match API exercise names)
  const advancedExercises = {
    chest: [
      "incline barbell press",
      "decline bench press",
      "weighted dips",
      "dumbbell flyes",
      "cable crossover",
      "push-ups",
      "chest press",
      "incline dumbbell press",
      "decline dumbbell press",
    ],
    back: [
      "barbell bent-over row",
      "pull-ups",
      "deadlift",
      "t-bar row",
      "seated cable row",
      "face pull",
      "lat pulldown",
      "single-arm dumbbell row",
      "romanian deadlift",
      "hyperextension",
    ],
    quadriceps: [
      "pistol squat",
      "front squat",
      "bulgarian split squat",
      "leg press",
      "squat",
      "lunge",
      "step-up",
      "hack squat",
      "leg extension",
      "walking lunge",
    ],
    shoulders: [
      "handstand push-up",
      "arnold press",
      "lateral raise",
      "rear delt fly",
      "overhead press",
      "upright row",
      "front raise",
      "shoulder press",
      "dumbbell shoulder press",
      "cable lateral raise",
    ],
    biceps: [
      "weighted one-arm chin-up",
      "barbell curl",
      "hammer curl",
      "preacher curl",
      "concentration curl",
      "cable curl",
      "dumbbell curl",
      "ez-bar curl",
      "zottman curl",
      "reverse curl",
    ],
    triceps: [
      "ring dips",
      "close-grip bench press",
      "overhead tricep extension",
      "tricep pushdown",
      "skull crusher",
      "diamond push-up",
      "overhead dumbbell extension",
      "cable tricep extension",
      "dips",
      "kickback",
    ],
  };

  // Images for advanced groups
  const advancedImages = {
    chest:
      "https://i0.wp.com/www.muscleandfitness.com/wp-content/uploads/2018/10/Chain-Flye-1109.jpg?quality=86&strip=all",
    back: "https://res.cloudinary.com/ggus-dev/image/private/s--XR-LMTcO--/c_auto,g_auto,w_3480,h_2400/v1/25fcf1e9/blog-best-back-exercises.webp?_a=BAAAV6DQ",
    quadriceps:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsHG69WhGBxG8lQ8_t9jXqDYOSy3J3LDtRHw&s",
    shoulders:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSfa-smEmT4RFtF2_PGNN-c63vsL1xoQK_HQ&s",
    biceps:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS5H9DOoWy6Y-t6szb7jpaf48fA_nMC-eWwKQ&s",
    triceps:
      "https://row.gymshark.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2F8urtyqugdt2l%2F16u8j0Q4cMIw8GfkRbm8Aw%2Fc7c421b3bf7571f5761e073c92182bda%2FPower_Central_Article_Tiles_Tricep_Mobile.jpg&w=3840&q=85",
  };

  useEffect(() => {
    const loadFilters = async () => {
      const bodyPartsData = await fetchBodyParts();
      const targetsData = await fetchTargets();
      const equipmentData = await fetchEquipment();
      setBodyParts(bodyPartsData);
      setTargets(targetsData);
      setEquipment(equipmentData);
    };
    loadFilters();
  }, []);
  useEffect(() => {
    const search = searchParams.get("search");
    const target = searchParams.get("target");
    if (search) setSearchTerm(search);
    if (target) setSelectedTarget(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Load all exercises once so we can apply combined filters client-side
  useEffect(() => {
    const loadAllExercises = async () => {
      const exercisesData = await fetchExercises();
      setExercises(exercisesData);
      setFilteredExercises(exercisesData);
      setCurrentPage(1);
    };
    loadAllExercises();
  }, []);

  // Apply combined filters + search client-side
  useEffect(() => {
    let filtered = exercises;
    if (searchTerm) {
      // If searching, search across all exercises, ignore other filters
      filtered = exercises.filter((exercise) =>
        exercise.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else {
      // No search, apply filters
      if (selectedTarget) {
        filtered = filtered.filter(
          (ex) => ex.target?.toLowerCase() === selectedTarget.toLowerCase()
        );
      }
      if (selectedBodyPart) {
        filtered = filtered.filter(
          (ex) => ex.bodyPart?.toLowerCase() === selectedBodyPart.toLowerCase()
        );
      }
      if (selectedEquipment) {
        filtered = filtered.filter(
          (ex) =>
            ex.equipment?.toLowerCase() === selectedEquipment.toLowerCase()
        );
      }
      // Advanced filtering: if advanced group selected, only show curated advanced exercises for that group
      if (selectedAdvancedGroup) {
        const advancedNames = advancedExercises[selectedAdvancedGroup] || [];
        filtered = filtered.filter((exercise) =>
          advancedNames.some((advName) =>
            exercise.name.toLowerCase().includes(advName.toLowerCase())
          )
        );
      }
    }
    setFilteredExercises(filtered);
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    exercises,
    selectedBodyPart,
    selectedTarget,
    selectedEquipment,
    searchTerm,
    selectedAdvancedGroup,
  ]);

  const handleFilterChange = (type, value) => {
    setSelectedBodyPart("");
    setSelectedTarget("");
    setSelectedEquipment("");
    setSelectedAdvancedGroup("");
    if (type === "bodyPart") setSelectedBodyPart(value);
    else if (type === "target") setSelectedTarget(value);
    else if (type === "equipment") setSelectedEquipment(value);
  };

  const indexOfLastExercise = currentPage * exercisesPerPage;
  const indexOfFirstExercise = indexOfLastExercise - exercisesPerPage;
  const currentExercises = filteredExercises.slice(
    indexOfFirstExercise,
    indexOfLastExercise
  );

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const addToWorkout = (exercise) => {
    // eslint-disable-next-line no-unused-vars
    // For now, just alert; later integrate with current workout
    alert("Added to current workout!");
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">Exercises</h2>
      {/* Quick-access target chips (muscle groups) */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {(targets || []).slice(0, 8).map((t) => (
          <button
            key={t}
            onClick={() => {
              if (t === "chest") {
                setSelectedAdvancedGroup("chest");
                setSelectedTarget("chest");
                setSearchTerm("");
                setSelectedBodyPart("");
                setSelectedEquipment("");
              } else {
                handleFilterChange("target", t);
              }
            }}
            className={`px-3 py-1 rounded-full border text-sm ${
              selectedTarget === t ? "bg-blue-500 text-white" : "bg-white"
            }`}
          >
            {t}
          </button>
        ))}

        {/* Advanced quick-access chips for 6 major groups */}
        <button
          key="advanced-chest"
          onClick={() => {
            setSelectedAdvancedGroup("chest");
            setSelectedTarget("chest");
            setSearchTerm("");
            setSelectedBodyPart("");
            setSelectedEquipment("");
          }}
          className={`px-3 py-1 rounded-full border text-sm ${
            selectedAdvancedGroup === "chest"
              ? "bg-indigo-600 text-white"
              : "bg-white"
          }`}
        >
          Advanced Chest
        </button>

        <button
          key="advanced-back"
          onClick={() => {
            setSelectedAdvancedGroup("back");
            setSelectedTarget("back");
            setSearchTerm("");
            setSelectedBodyPart("");
            setSelectedEquipment("");
          }}
          className={`px-3 py-1 rounded-full border text-sm ${
            selectedAdvancedGroup === "back"
              ? "bg-indigo-600 text-white"
              : "bg-white"
          }`}
        >
          Advanced Back
        </button>

        <button
          key="advanced-legs"
          onClick={() => {
            setSelectedAdvancedGroup("quadriceps");
            setSelectedTarget("quadriceps");
            setSearchTerm("");
            setSelectedBodyPart("");
            setSelectedEquipment("");
          }}
          className={`px-3 py-1 rounded-full border text-sm ${
            selectedAdvancedGroup === "quadriceps"
              ? "bg-indigo-600 text-white"
              : "bg-white"
          }`}
        >
          Advanced Legs
        </button>

        <button
          key="advanced-shoulders"
          onClick={() => {
            setSelectedAdvancedGroup("shoulders");
            setSelectedTarget("shoulders");
            setSearchTerm("");
            setSelectedBodyPart("");
            setSelectedEquipment("");
          }}
          className={`px-3 py-1 rounded-full border text-sm ${
            selectedAdvancedGroup === "shoulders"
              ? "bg-indigo-600 text-white"
              : "bg-white"
          }`}
        >
          Advanced Shoulders
        </button>

        <button
          key="advanced-arms"
          onClick={() => {
            setSelectedAdvancedGroup("biceps");
            setSelectedTarget("biceps");
            setSearchTerm("");
            setSelectedBodyPart("");
            setSelectedEquipment("");
          }}
          className={`px-3 py-1 rounded-full border text-sm ${
            selectedAdvancedGroup === "biceps"
              ? "bg-indigo-600 text-white"
              : "bg-white"
          }`}
        >
          Advanced Arms
        </button>

        <button
          key="advanced-tricep"
          onClick={() => {
            setSelectedAdvancedGroup("triceps");
            setSelectedTarget("triceps");
            setSearchTerm("");
            setSelectedBodyPart("");
            setSelectedEquipment("");
          }}
          className={`px-3 py-1 rounded-full border text-sm ${
            selectedAdvancedGroup === "triceps"
              ? "bg-indigo-600 text-white"
              : "bg-white"
          }`}
        >
          Advanced Tricep
        </button>

        <button
          onClick={() => {
            setSelectedBodyPart("");
            setSelectedTarget("");
            setSelectedEquipment("");
            setSearchTerm("");
            setSelectedAdvancedGroup("");
          }}
          className="px-3 py-1 rounded-full border text-sm bg-red-50 text-red-600"
        >
          Clear
        </button>
      </div>

      <div className="flex gap-4 mb-8 flex-wrap">
        <input
          type="text"
          placeholder="Search exercises..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded"
        />
        <select
          onChange={(e) => handleFilterChange("bodyPart", e.target.value)}
          value={selectedBodyPart}
          className="px-4 py-2 border border-gray-300 rounded"
        >
          <option value="">All Body Parts</option>
          {bodyParts.map((part) => (
            <option key={part} value={part}>
              {part}
            </option>
          ))}
        </select>
        <select
          onChange={(e) => handleFilterChange("target", e.target.value)}
          value={selectedTarget}
          className="px-4 py-2 border border-gray-300 rounded"
        >
          <option value="">All Targets</option>
          {targets.map((target) => (
            <option key={target} value={target}>
              {target}
            </option>
          ))}
        </select>
        <select
          onChange={(e) => handleFilterChange("equipment", e.target.value)}
          value={selectedEquipment}
          className="px-4 py-2 border border-gray-300 rounded"
        >
          <option value="">All Equipment</option>
          {equipment.map((eq) => (
            <option key={eq} value={eq}>
              {eq}
            </option>
          ))}
        </select>
      </div>
      {selectedAdvancedGroup && (
        <div className="mb-4 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-700">
          <img
            src={advancedImages[selectedAdvancedGroup]}
            alt={`Advanced ${selectedAdvancedGroup} exercises`}
            className="mx-auto w-72 h-48 object-cover rounded mb-2"
          />
          <h3 className="font-semibold">
            Advanced{" "}
            {selectedAdvancedGroup.charAt(0).toUpperCase() +
              selectedAdvancedGroup.slice(1)}{" "}
            Exercises
          </h3>
          <p className="text-sm">
            These are advanced exercises that require proper form, strength, and
            often additional equipment. They target the {selectedAdvancedGroup}{" "}
            muscles intensely and are suitable for experienced individuals.
            Always warm up, use correct technique, and consider consulting a
            trainer if new to these movements.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {currentExercises.map((exercise) => (
          <div
            key={exercise.id}
            className="relative bg-gray-100 p-4 rounded-lg text-center cursor-pointer hover:bg-gray-200"
            onClick={() => setSelectedExercise(exercise)}
          >
            {/* Small favorite toggle button on each card */}
            {(() => {
              const favored = isFavorite(exercise.id);
              return (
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
              );
            })()}
            <img
              src={exercise.gifUrl}
              alt={exercise.name}
              className="w-full h-48 object-cover rounded mb-2"
            />
            <h3 className="font-semibold">{exercise.name}</h3>
            <p className="text-gray-600">{exercise.target}</p>
            <p className="text-gray-600">{exercise.equipment}</p>
            <div className="mt-3 flex justify-center gap-3">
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
            {[
              "chest",
              "back",
              "quadriceps",
              "shoulders",
              "biceps",
              "triceps",
            ].includes(exercise.target?.toLowerCase()) && (
              <div className="mt-3 text-left text-sm text-gray-700 bg-white p-2 rounded">
                <div className="font-medium text-sm mb-1">{`${exercise.target} Details`}</div>
                <p className="text-xs text-gray-600">
                  <strong>Secondary:</strong>{" "}
                  {exercise.secondaryMuscles?.length
                    ? exercise.secondaryMuscles.slice(0, 3).join(", ")
                    : "None"}
                </p>
                {exercise.instructions?.[0] && (
                  <p className="mt-1 text-xs text-gray-600 italic">
                    Tip:{" "}
                    {exercise.instructions[0].length > 120
                      ? `${exercise.instructions[0].slice(0, 120)}...`
                      : exercise.instructions[0]}
                  </p>
                )}
                <div className="mt-2 text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedExercise(exercise);
                    }}
                    className="text-sm text-blue-600 underline"
                  >
                    View Details
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-2 mb-8">
        {Array.from(
          { length: Math.ceil(filteredExercises.length / exercisesPerPage) },
          (_, i) => (
            <button
              key={i + 1}
              onClick={() => paginate(i + 1)}
              className={`px-3 py-1 border border-gray-300 rounded ${
                currentPage === i + 1 ? "bg-blue-500 text-white" : "bg-white"
              }`}
            >
              {i + 1}
            </button>
          )
        )}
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

export default Exercises;
