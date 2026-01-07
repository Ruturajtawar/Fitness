import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { fetchExercises } from "../services/exerciseService";
import "./WorkoutDetail.css";

function WorkoutDetail() {
  const { id } = useParams();
  const [workout, setWorkout] = useState(null);
  const [allExercises, setAllExercises] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const savedWorkouts = JSON.parse(localStorage.getItem("workouts")) || [];
    const currentWorkout = savedWorkouts.find((w) => w.id == id);
    setWorkout(currentWorkout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const loadExercises = async () => {
      const exercises = await fetchExercises();
      setAllExercises(exercises);
    };
    loadExercises();
  }, []);

  const addExercise = (exercise) => {
    if (workout && !workout.exercises.some((e) => e.id === exercise.id)) {
      const updatedWorkout = {
        ...workout,
        exercises: [...workout.exercises, exercise],
      };
      setWorkout(updatedWorkout);
      const savedWorkouts = JSON.parse(localStorage.getItem("workouts")) || [];
      const updatedWorkouts = savedWorkouts.map((w) =>
        w.id === workout.id ? updatedWorkout : w
      );
      localStorage.setItem("workouts", JSON.stringify(updatedWorkouts));
    }
  };

  const removeExercise = (exerciseId) => {
    if (workout) {
      const updatedWorkout = {
        ...workout,
        exercises: workout.exercises.filter((e) => e.id !== exerciseId),
      };
      setWorkout(updatedWorkout);
      const savedWorkouts = JSON.parse(localStorage.getItem("workouts")) || [];
      const updatedWorkouts = savedWorkouts.map((w) =>
        w.id === workout.id ? updatedWorkout : w
      );
      localStorage.setItem("workouts", JSON.stringify(updatedWorkouts));
    }
  };

  const filteredExercises = allExercises.filter((exercise) =>
    exercise.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!workout) return <div>Loading...</div>;

  return (
    <div className="workout-detail">
      <h2>{workout.name}</h2>
      <h3>Exercises in this workout:</h3>
      <ul>
        {workout.exercises.map((exercise) => (
          <li key={exercise.id}>
            <img src={exercise.gifUrl} alt={exercise.name} width="50" />
            {exercise.name}
            <button onClick={() => removeExercise(exercise.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <h3>Add Exercises:</h3>
      <input
        type="text"
        placeholder="Search exercises..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <div className="exercise-list">
        {filteredExercises.slice(0, 20).map((exercise) => (
          <div key={exercise.id} className="exercise-item">
            <img src={exercise.gifUrl} alt={exercise.name} />
            <p>{exercise.name}</p>
            <button onClick={() => addExercise(exercise)}>Add</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WorkoutDetail;
