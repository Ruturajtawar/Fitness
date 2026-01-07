import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchExercises } from "../services/exerciseService";

function WorkoutBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [routine, setRoutine] = useState({
    name: "",
    description: "",
    exercises: [],
  });
  const [allExercises, setAllExercises] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadExercises = async () => {
      const exercises = await fetchExercises();
      setAllExercises(exercises);
    };
    loadExercises();

    if (id) {
      const routines = JSON.parse(localStorage.getItem("routines")) || [];
      const existing = routines.find((r) => r.id == id);
      if (existing) setRoutine(existing);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
  }, [id]);

  const addExercise = (exercise) => {
    if (!routine.exercises.some((e) => e.id === exercise.id)) {
      setRoutine({
        ...routine,
        exercises: [
          ...routine.exercises,
          { ...exercise, sets: 3, reps: 10, weight: "", rest: 60, notes: "" },
        ],
      });
    }
  };

  const updateExercise = (index, field, value) => {
    const updatedExercises = [...routine.exercises];
    updatedExercises[index][field] = value;
    setRoutine({ ...routine, exercises: updatedExercises });
  };

  const removeExercise = (index) => {
    const updatedExercises = routine.exercises.filter((_, i) => i !== index);
    setRoutine({ ...routine, exercises: updatedExercises });
  };

  const saveRoutine = () => {
    const routines = JSON.parse(localStorage.getItem("routines")) || [];
    if (id) {
      const updated = routines.map((r) =>
        r.id == id ? { ...routine, id: parseInt(id) } : r
      );
      localStorage.setItem("routines", JSON.stringify(updated));
    } else {
      const newRoutine = { ...routine, id: Date.now() };
      localStorage.setItem(
        "routines",
        JSON.stringify([...routines, newRoutine])
      );
    }
    navigate("/my-routines");
  };

  const filteredExercises = allExercises.filter((exercise) =>
    exercise.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">{id ? "Edit Routine" : "Create New Routine"}</h2>
      <div className="mb-6">
        <input
          type="text"
          placeholder="Routine Name"
          value={routine.name}
          onChange={(e) => setRoutine({ ...routine, name: e.target.value })}
          className="w-full p-2 mb-4 border border-gray-300 rounded"
        />
        <textarea
          placeholder="Description"
          value={routine.description}
          onChange={(e) =>
            setRoutine({ ...routine, description: e.target.value })
          }
          className="w-full p-2 border border-gray-300 rounded h-24"
        />
      </div>
      <h3 className="text-xl font-semibold mb-4">Exercises in Routine</h3>
      {routine.exercises.map((exercise, index) => (
        <div key={index} className="bg-gray-100 p-4 rounded-lg mb-4">
          <h4 className="text-lg font-medium mb-2">{exercise.name}</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="flex flex-col">
              Sets:
              <input
                type="number"
                value={exercise.sets}
                onChange={(e) => updateExercise(index, "sets", e.target.value)}
                className="p-2 border border-gray-300 rounded"
              />
            </label>
            <label className="flex flex-col">
              Reps:
              <input
                type="number"
                value={exercise.reps}
                onChange={(e) => updateExercise(index, "reps", e.target.value)}
                className="p-2 border border-gray-300 rounded"
              />
            </label>
            <label className="flex flex-col">
              Weight:
              <input
                type="text"
                value={exercise.weight}
                onChange={(e) =>
                  updateExercise(index, "weight", e.target.value)
                }
                className="p-2 border border-gray-300 rounded"
              />
            </label>
            <label className="flex flex-col">
              Rest (sec):
              <input
                type="number"
                value={exercise.rest}
                onChange={(e) => updateExercise(index, "rest", e.target.value)}
                className="p-2 border border-gray-300 rounded"
              />
            </label>
            <label className="flex flex-col">
              Notes:
              <input
                type="text"
                value={exercise.notes}
                onChange={(e) => updateExercise(index, "notes", e.target.value)}
                className="p-2 border border-gray-300 rounded"
              />
            </label>
            <button
              onClick={() => removeExercise(index)}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
      <h3 className="text-xl font-semibold mb-4">Add Exercises</h3>
      <input
        type="text"
        placeholder="Search exercises..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full p-2 mb-4 border border-gray-300 rounded"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {filteredExercises.slice(0, 10).map((exercise) => (
          <div
            key={exercise.id}
            className="bg-gray-100 p-4 rounded-lg cursor-pointer hover:bg-gray-200"
            onClick={() => addExercise(exercise)}
          >
            <img src={exercise.gifUrl} alt={exercise.name} className="w-full h-32 object-cover mb-2 rounded" />
            <p className="text-center mb-2">{exercise.name}</p>
            <button className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
              Add
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={saveRoutine}
        className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
      >
        Save Routine
      </button>
    </div>
  );
}

export default WorkoutBuilder;
