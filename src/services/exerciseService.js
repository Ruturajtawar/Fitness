import axios from "axios";

// Read RapidAPI settings from Vite environment variables.
// For local development create a `.env.local` file with:
// VITE_RAPIDAPI_KEY=your_key_here
// VITE_RAPIDAPI_HOST=exercisedb.p.rapidapi.com
const API_KEY = import.meta.env.VITE_RAPIDAPI_KEY || "";
const API_HOST =
  import.meta.env.VITE_RAPIDAPI_HOST || "exercisedb.p.rapidapi.com";
const BASE_URL = `https://${API_HOST}`.includes("https://")
  ? `https://${API_HOST}`
  : `https://${API_HOST}`;

if (!API_KEY) {
  // Helpful debug message but do not fail — developer will supply env var locally.
  // Note: exposing API keys in client builds is insecure for public repos; consider using a server-side proxy.
  // eslint-disable-next-line no-console
  console.warn(
    "VITE_RAPIDAPI_KEY is not set. Set it in .env.local (do not commit your key)."
  );
}

const api = axios.create({
  baseURL: "https://exercisedb.p.rapidapi.com",
  headers: {
    ...(API_KEY ? { "X-RapidAPI-Key": API_KEY } : {}),
    "X-RapidAPI-Host": "exercisedb.p.rapidapi.com",
  },
});

export const fetchBodyParts = async () => {
  try {
    const response = await api.get("/exercises/bodyPartList");
    return response.data;
  } catch (error) {
    console.error("Error fetching body parts:", error);
    return [];
  }
};

export const fetchTargets = async () => {
  try {
    const response = await api.get("/exercises/targetList");
    return response.data;
  } catch (error) {
    console.error("Error fetching targets:", error);
    return [];
  }
};

export const fetchEquipment = async () => {
  try {
    const response = await api.get("/exercises/equipmentList");
    return response.data;
  } catch (error) {
    console.error("Error fetching equipment:", error);
    return [];
  }
};

export const fetchExercises = async (params = {}) => {
  try {
    let url = "/exercises";
    if (params.bodyPart) url = `/exercises/bodyPart/${params.bodyPart}`;
    else if (params.target) url = `/exercises/target/${params.target}`;
    else if (params.equipment) url = `/exercises/equipment/${params.equipment}`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching exercises:", error);
    return [];
  }
};

export const fetchExerciseById = async (id) => {
  try {
    const response = await api.get(`/exercises/exercise/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching exercise:", error);
    return null;
  }
};
