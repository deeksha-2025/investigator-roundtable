import axios from "axios";

const API_KEY = process.env.OPENROUTE_API_KEY;

if (!API_KEY) {
  throw new Error("OPENROUTE_API_KEY is missing");
}

export const getDirections = async (
  originCoords: number[],
  destinationCoords: number[],
) => {
  try {
    const response = await axios.post(
      "https://api.openrouteservice.org/v2/directions/driving-car",
      {
        coordinates: [originCoords, destinationCoords],
      },
      {
        headers: {
          Authorization: API_KEY,

          "Content-Type": "application/json",
        },

        timeout: 10000,
      },
    );

    const route = response.data.routes?.[0];

    if (!route) {
      throw new Error("Could not calculate route");
    }

    return {
      distanceKm: route.summary.distance / 1000,

      durationHours: route.summary.duration / 3600,

      geometry: route.geometry,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        throw new Error("Directions request timed out");
      }

      const apiMessage =
        error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message;

      throw new Error(`Directions API failed: ${apiMessage}`);
    }

    throw error;
  }
};
