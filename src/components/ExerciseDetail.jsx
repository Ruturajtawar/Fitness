function ExerciseDetail({
  exercise,
  onClose,
  onAddToFavorites,
  onAddToWorkout,
}) {
  if (!exercise) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto relative">
        <button className="absolute top-4 right-4 text-2xl" onClick={onClose}>
          ×
        </button>
        <h2 className="text-2xl font-bold mb-4">{exercise.name}</h2>
        <img
          src={exercise.gifUrl}
          alt={exercise.name}
          className="w-full h-auto rounded mb-4"
        />
        <p className="mb-2">
          <strong>Target:</strong> {exercise.target}
        </p>
        <p className="mb-2">
          <strong>Secondary Muscles:</strong>{" "}
          {exercise.secondaryMuscles?.join(", ") || "None"}
        </p>
        <p className="mb-4">
          <strong>Equipment:</strong> {exercise.equipment}
        </p>
        <h3 className="text-lg font-semibold mb-2">Instructions:</h3>
        <ol className="list-decimal list-inside mb-4">
          {exercise.instructions?.map((step, index) => (
            <li key={index} className="mb-1">
              {step}
            </li>
          ))}
        </ol>
        <div className="flex gap-4">
          <button
            onClick={() => onAddToFavorites(exercise)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Add to Favorites
          </button>
          <button
            onClick={() => onAddToWorkout(exercise)}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Add to Current Workout
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExerciseDetail;
