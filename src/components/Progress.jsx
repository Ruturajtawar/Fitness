import { useState, useEffect } from "react";

function Progress() {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({
    thisWeek: 0,
    thisMonth: 0,
    mostTrained: "",
    totalDays: 0,
    currentStreak: 0,
  });
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [notes, setNotes] = useState({});
  const [noteText, setNoteText] = useState("");
  const [manualMuscle, setManualMuscle] = useState("");
  const [manualCount, setManualCount] = useState(1);
  const [filterPeriod, setFilterPeriod] = useState("all");
  const [filterExercise, setFilterExercise] = useState("");
  const [manualMuscleCounts, setManualMuscleCounts] = useState({});

  useEffect(() => {
    let savedHistory = [];
    try {
      savedHistory = JSON.parse(localStorage.getItem("workoutHistory")) || [];
    } catch {
      savedHistory = [];
    }
    setHistory(savedHistory);

    let savedNotes = {};
    try {
      savedNotes = JSON.parse(localStorage.getItem("workoutNotes")) || {};
    } catch {
      savedNotes = {};
    }
    setNotes(savedNotes);

    let savedManualCounts = {};
    try {
      savedManualCounts =
        JSON.parse(localStorage.getItem("manualMuscleCounts")) || {};
    } catch {
      savedManualCounts = {};
    }
    setManualMuscleCounts(savedManualCounts);

    // Calculate stats
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const historyThisWeek = savedHistory.filter(
      (h) => new Date(h.date) > weekAgo
    ).length;
    const notesThisWeek = Object.keys(savedNotes).filter(
      (dateKey) => new Date(dateKey.replace(/-/g, "/")) > weekAgo
    ).length;
    const thisWeek = historyThisWeek + notesThisWeek;

    const historyThisMonth = savedHistory.filter(
      (h) => new Date(h.date) > monthAgo
    ).length;
    const notesThisMonth = Object.keys(savedNotes).filter(
      (dateKey) => new Date(dateKey.replace(/-/g, "/")) > monthAgo
    ).length;
    const thisMonth = historyThisMonth + notesThisMonth;

    const muscleCount = {};
    savedHistory.forEach((h) => {
      h.logs.forEach((exerciseLogs, exerciseIndex) => {
        const exercise = h.routine.exercises[exerciseIndex];
        if (exercise) {
          muscleCount[exercise.target] =
            (muscleCount[exercise.target] || 0) + 1;
        }
      });
    });
    const mostTrained = Object.keys(muscleCount).reduce(
      (a, b) => (muscleCount[a] > muscleCount[b] ? a : b),
      ""
    );

    // Calculate total unique days from both history and notes
    const historyDays = new Set(
      savedHistory.map((h) => new Date(h.date).toDateString())
    );
    const noteDays = new Set(
      Object.keys(savedNotes).map((dateKey) =>
        new Date(dateKey.replace(/-/g, "/")).toDateString()
      )
    );
    const uniqueDays = new Set([...historyDays, ...noteDays]);
    const totalDays = uniqueDays.size;

    // Calculate current streak
    let currentStreak = 0;
    const sortedDates = Array.from(uniqueDays)
      .map((d) => new Date(d))
      .sort((a, b) => b - a);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < sortedDates.length; i++) {
      const date = new Date(sortedDates[i]);
      date.setHours(0, 0, 0, 0);
      const expectedDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      if (date.getTime() === expectedDate.getTime()) {
        currentStreak++;
      } else {
        break;
      }
    }

    setStats({
      thisWeek,
      thisMonth,
      mostTrained,
      totalDays,
      currentStreak,
      muscleCount,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes]);

  // Process data for charts
  const getFilteredHistory = () => {
    let filtered = [...history];
    const now = new Date();
    if (filterPeriod === "week") {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter((h) => new Date(h.date) > weekAgo);
    } else if (filterPeriod === "month") {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter((h) => new Date(h.date) > monthAgo);
    }
    if (filterExercise) {
      filtered = filtered.filter((h) =>
        h.logs.some((log, index) =>
          h.routine.exercises[index]?.name
            .toLowerCase()
            .includes(filterExercise.toLowerCase())
        )
      );
    }
    return filtered;
  };

  const getWeightProgress = () => {
    const data = {};
    getFilteredHistory().forEach((h) => {
      const date = new Date(h.date).toLocaleDateString();
      let totalWeight = 0;
      h.logs.forEach((log, index) => {
        const exercise = h.routine.exercises[index];
        if (exercise) {
          log.forEach((set) => {
            if (set.weight) {
              totalWeight += set.weight;
            }
          });
        }
      });
      if (totalWeight > 0) {
        data[date] = (data[date] || 0) + totalWeight;
      }
    });
    return Object.entries(data).map(([date, weight]) => ({
      date,
      weight,
    }));
  };

  const getRepsProgress = () => {
    const data = {};
    getFilteredHistory().forEach((h) => {
      const date = new Date(h.date).toLocaleDateString();
      let totalReps = 0;
      h.logs.forEach((log, index) => {
        const exercise = h.routine.exercises[index];
        if (exercise) {
          log.forEach((set) => {
            totalReps += set.reps || 0;
          });
        }
      });
      if (totalReps > 0) {
        data[date] = (data[date] || 0) + totalReps;
      }
    });
    return Object.entries(data).map(([date, reps]) => ({
      date,
      reps,
    }));
  };

  const getWorkoutsPerPeriod = () => {
    const data = {};
    getFilteredHistory().forEach((h) => {
      const date = new Date(h.date);
      const key =
        filterPeriod === "week"
          ? date.toLocaleDateString()
          : date.toLocaleDateString();
      data[key] = (data[key] || 0) + 1;
    });
    return Object.entries(data).map(([date, count]) => ({
      date,
      workouts: count,
    }));
  };

  const saveNote = () => {
    const dateKey = new Date(
      selectedDate.year,
      selectedDate.month,
      selectedDate.day
    )
      .toISOString()
      .split("T")[0];
    const updatedNotes = { ...notes, [dateKey]: noteText };
    setNotes(updatedNotes);
    localStorage.setItem("workoutNotes", JSON.stringify(updatedNotes));
    setSelectedDate(null);
    setNoteText("");
  };

  const deleteNote = (dateKey) => {
    const updatedNotes = { ...notes };
    delete updatedNotes[dateKey];
    setNotes(updatedNotes);
    localStorage.setItem("workoutNotes", JSON.stringify(updatedNotes));
  };

  const addManualCount = () => {
    if (manualMuscle && manualCount > 0) {
      const updatedCounts = {
        ...manualMuscleCounts,
        [manualMuscle]: (manualMuscleCounts[manualMuscle] || 0) + manualCount,
      };
      setManualMuscleCounts(updatedCounts);
      localStorage.setItem("manualMuscleCounts", JSON.stringify(updatedCounts));
      setManualMuscle("");
      setManualCount(1);
    }
  };

  const clearAllManualCounts = () => {
    setManualMuscleCounts({});
    localStorage.setItem("manualMuscleCounts", JSON.stringify({}));
  };

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  const workoutDays = new Set(
    history.map((h) => {
      const date = new Date(h.date);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(date.getDate()).padStart(2, "0")}`;
    })
  );

  const noteDays = new Set(Object.keys(notes));

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth, currentYear);
    const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(
        2,
        "0"
      )}-${String(day).padStart(2, "0")}`;
      const hasWorkout = workoutDays.has(dateKey);
      const hasNote = noteDays.has(dateKey);
      days.push(
        <div
          key={day}
          className={`p-2 text-center rounded cursor-pointer ${
            hasWorkout
              ? "bg-green-200 text-green-800 font-bold"
              : hasNote
              ? "bg-blue-200 text-blue-800"
              : "text-gray-600 hover:bg-gray-200"
          }`}
          onClick={() => {
            setSelectedDate({ year: currentYear, month: currentMonth, day });
            setNoteText(notes[dateKey] || "");
          }}
        >
          {day}
        </div>
      );
    }

    return days;
  };

  const changeMonth = (direction) => {
    if (direction === "prev") {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
  };

  const renderSimpleBarChart = (data, dataKey, label) => {
    const maxValue = Math.max(...data.map((d) => d[dataKey]));
    return (
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center">
            <span className="w-24 text-sm truncate">{item.date}</span>
            <div className="flex-1 bg-gray-200 rounded h-6 relative">
              <div
                className="bg-blue-500 h-6 rounded flex items-center justify-end pr-2 text-white text-xs font-bold"
                style={{
                  width: `${
                    maxValue > 0 ? (item[dataKey] / maxValue) * 100 : 0
                  }%`,
                }}
              >
                {item[dataKey]}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderBarChart = () => {
    const combinedCounts = { ...stats.muscleCount };
    Object.keys(manualMuscleCounts).forEach((muscle) => {
      combinedCounts[muscle] =
        (combinedCounts[muscle] || 0) + manualMuscleCounts[muscle];
    });
    const muscles = Object.keys(combinedCounts);
    const maxCount = Math.max(
      ...Object.values(combinedCounts || { default: 1 })
    );
    return muscles.map((muscle) => {
      const count = combinedCounts[muscle];
      const width = maxCount > 0 ? (count / maxCount) * 100 : 0;
      return (
        <div key={muscle} className="mb-2">
          <div className="flex justify-between">
            <span className="capitalize">{muscle}</span>
            <span>{count}</span>
          </div>
          <div className="bg-gray-200 rounded h-4">
            <div
              className="bg-blue-500 h-4 rounded"
              style={{ width: `${width}%` }}
            ></div>
          </div>
        </div>
      );
    });
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">Workout History & Stats</h2>
      <div className="bg-gray-100 p-4 rounded-lg mb-6">
        <p className="mb-2">Workouts this week: {stats.thisWeek}</p>
        <p className="mb-2">Workouts this month: {stats.thisMonth}</p>
        <p className="mb-2">Total workout days: {stats.totalDays}</p>
        <p className="mb-2">Current streak: {stats.currentStreak} days</p>
        <p>Most trained muscle: {stats.mostTrained}</p>
      </div>
      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-4">Filters</h3>
        <div className="flex gap-4 mb-4">
          <input
            type="text"
            placeholder="Filter by exercise name"
            value={filterExercise}
            onChange={(e) => setFilterExercise(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded"
          />
          <select
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded"
          >
            <option value="all">All Time</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>
      <h3 className="text-xl font-semibold mb-4">Weight Progress Over Time</h3>
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        {getWeightProgress().length > 0 ? (
          renderSimpleBarChart(getWeightProgress(), "weight", "Weight")
        ) : (
          <p>No weight data available</p>
        )}
      </div>
      <h3 className="text-xl font-semibold mb-4">
        Repetitions Progress Over Time
      </h3>
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        {getRepsProgress().length > 0 ? (
          renderSimpleBarChart(getRepsProgress(), "reps", "Reps")
        ) : (
          <p>No reps data available</p>
        )}
      </div>
      <h3 className="text-xl font-semibold mb-4">Workouts Per Period</h3>
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        {getWorkoutsPerPeriod().length > 0 ? (
          renderSimpleBarChart(getWorkoutsPerPeriod(), "workouts", "Workouts")
        ) : (
          <p>No workout data available</p>
        )}
      </div>
      <h3 className="text-xl font-semibold mb-4">Muscle Group Workout Chart</h3>
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="mb-4">
          <h4 className="text-lg font-medium mb-2">Add Manual Data</h4>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Muscle group (e.g., chest)"
              value={manualMuscle}
              onChange={(e) => setManualMuscle(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded"
            />
            <input
              type="number"
              min="1"
              value={manualCount}
              onChange={(e) => setManualCount(parseInt(e.target.value) || 1)}
              className="px-3 py-2 border border-gray-300 rounded w-20"
            />
            <button
              onClick={addManualCount}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              Add
            </button>
            <button
              onClick={clearAllManualCounts}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Clear All
            </button>
          </div>
        </div>
        {renderBarChart()}
      </div>
      <h3 className="text-xl font-semibold mb-4">Workout Calendar</h3>
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => changeMonth("prev")}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Prev
          </button>
          <h4 className="text-lg font-semibold">
            {new Date(currentYear, currentMonth).toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </h4>
          <button
            onClick={() => changeMonth("next")}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Next
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="p-2 text-center font-semibold text-gray-700"
            >
              {day}
            </div>
          ))}
          {renderCalendar()}
        </div>
        <p className="mt-4 text-sm text-gray-600">
          Green days: workouts completed. Blue days: manual notes. Click a day
          to add/edit notes.
        </p>
      </div>
      {selectedDate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h3 className="text-lg font-semibold mb-4">
              Add Note for {selectedDate.day}/{selectedDate.month + 1}/
              {selectedDate.year}
            </h3>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write which muscles you trained..."
              className="w-full p-2 border border-gray-300 rounded mb-4"
              rows="4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSelectedDate(null)}
                className="px-4 py-2 bg-gray-500 text-white rounded"
              >
                Cancel
              </button>
              <button
                onClick={saveNote}
                className="px-4 py-2 bg-blue-500 text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      <h3 className="text-xl font-semibold mb-4">Recent Workouts & Notes</h3>
      <ul className="space-y-2">
        {history
          .slice(-10)
          .reverse()
          .map((log) => (
            <li key={log.id} className="bg-gray-100 p-3 rounded">
              {log.routine} - {new Date(log.date).toLocaleDateString()}
            </li>
          ))}
        {Object.entries(notes)
          .slice(-10)
          .reverse()
          .map(([dateKey, note]) => (
            <li
              key={dateKey}
              className="bg-blue-100 p-3 rounded flex justify-between items-center"
            >
              <span>
                Manual Note - {new Date(dateKey).toLocaleDateString()}: {note}
              </span>
              <button
                onClick={() => deleteNote(dateKey)}
                className="text-red-500 hover:text-red-700 ml-2"
              >
                ✕
              </button>
            </li>
          ))}
      </ul>
    </div>
  );
}

export default Progress;
