import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./components/Home";
import Exercises from "./components/Exercises";
import MyRoutines from "./components/MyRoutines";
import WorkoutBuilder from "./components/WorkoutBuilder";
import WorkoutSession from "./components/WorkoutSession";
import Progress from "./components/Progress";
import Favorites from "./components/Favorites";

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/exercises" element={<Exercises />} />
          <Route path="/my-routines" element={<MyRoutines />} />
          <Route path="/workout-builder" element={<WorkoutBuilder />} />
          <Route path="/workout-builder/:id" element={<WorkoutBuilder />} />
          <Route path="/workout-session" element={<WorkoutSession />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/favorites" element={<Favorites />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
