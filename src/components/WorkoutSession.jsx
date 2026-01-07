import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function WorkoutSession() {
  const [session, setSession] = useState(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const current = JSON.parse(localStorage.getItem("currentWorkout"));
    if (current) {
      setSession(current);
    } else {
      navigate("/my-routines");
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
  }, [navigate]);

  useEffect(() => {
    let interval;
    if (isResting && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isResting, timer]);

  const logSet = (exerciseIndex, setIndex, reps, weight, notes) => {
    const updatedSession = { ...session };
    if (!updatedSession.logs[exerciseIndex])
      updatedSession.logs[exerciseIndex] = [];
    updatedSession.logs[exerciseIndex][setIndex] = { reps, weight, notes };
    setSession(updatedSession);
    localStorage.setItem("currentWorkout", JSON.stringify(updatedSession));
  };

  const completeExercise = () => {
    if (currentExerciseIndex < session.routine.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setIsResting(true);
      setTimer(session.routine.exercises[currentExerciseIndex].rest);
    } else {
      completeWorkout();
    }
  };

  const completeWorkout = () => {
    const workoutLog = {
      id: Date.now(),
      routine: session.routine.name,
      date: new Date().toISOString(),
      duration: 0, // Calculate if needed
      logs: session.logs,
    };
    const history = JSON.parse(localStorage.getItem("workoutHistory")) || [];
    localStorage.setItem(
      "workoutHistory",
      JSON.stringify([...history, workoutLog])
    );
    localStorage.removeItem("currentWorkout");
    navigate("/progress");
  };

  if (!session) return <div className="p-8">Loading...</div>;

  const currentExercise = session.routine.exercises[currentExerciseIndex];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">{session.routine.name}</h2>
      <div className="bg-gray-100 p-6 rounded-lg mb-4">
        <h3 className="text-xl font-semibold mb-4">{currentExercise.name}</h3>
        <img src={currentExercise.gifUrl} alt={currentExercise.name} className="w-full max-w-md mx-auto mb-4 rounded" />
        <p className="text-center mb-4">
          Sets: {currentExercise.sets}, Reps: {currentExercise.reps}
        </p>
        <div className="space-y-2">
          {Array.from({ length: currentExercise.sets }, (_, i) => (
            <div key={i} className="flex flex-wrap gap-2 items-center">
              <span className="font-medium">Set {i + 1}:</span>
              <input
                type="number"
                placeholder="Reps"
                onChange={(e) =>
                  logSet(currentExerciseIndex, i, e.target.value, "", "")
                }
                className="p-2 border border-gray-300 rounded flex-1 min-w-0"
              />
              <input
                type="text"
                placeholder="Weight"
                onChange={(e) =>
                  logSet(currentExerciseIndex, i, "", e.target.value, "")
                }
                className="p-2 border border-gray-300 rounded flex-1 min-w-0"
              />
              <input
                type="text"
                placeholder="Notes"
                onChange={(e) =>
                  logSet(currentExerciseIndex, i, "", "", e.target.value)
                }
                className="p-2 border border-gray-300 rounded flex-1 min-w-0"
              />
            </div>
          ))}
        </div>
        <button
          onClick={completeExercise}
          className="w-full mt-4 px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Complete Exercise
        </button>
      </div>
      {isResting && (
        <div className="bg-blue-100 p-4 rounded-lg text-center">
          <h3 className="text-lg font-semibold mb-2">Rest: {timer} seconds</h3>
          <button
            onClick={() => {
              setIsResting(false);
              setTimer(0);
            }}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Skip Rest
          </button>
        </div>
      )}
    </div>
  );
}

export default WorkoutSession;
