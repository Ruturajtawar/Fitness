import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

function MyRoutines() {
  const [routines, setRoutines] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedRoutines = JSON.parse(localStorage.getItem("routines")) || [];
    setRoutines(savedRoutines);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startWorkout = (routine) => {
    localStorage.setItem("currentWorkout", JSON.stringify({ routine, logs: [] }));
    navigate("/workout-session");
  };

  const deleteRoutine = (id) => {
    const updatedRoutines = routines.filter((r) => r.id !== id);
    setRoutines(updatedRoutines);
    localStorage.setItem("routines", JSON.stringify(updatedRoutines));
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">My Routines</h2>
      <Link to="/workout-builder">
        <button className="mb-8 px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          Create New Routine
        </button>
      </Link>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {routines.map((routine) => (
          <div key={routine.id} className="bg-gray-100 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">{routine.name}</h3>
            <p className="text-gray-600 mb-2">{routine.description}</p>
            <p className="mb-4">{routine.exercises.length} exercises</p>
            <div className="flex gap-2">
              <button
                onClick={() => startWorkout(routine)}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Start Workout
              </button>
              <Link to={`/workout-builder/${routine.id}`}>
                <button className="flex-1 px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600">
                  Edit
                </button>
              </Link>
              <button
                onClick={() => deleteRoutine(routine.id)}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyRoutines;
