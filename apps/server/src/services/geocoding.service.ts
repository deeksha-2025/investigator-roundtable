import axios from "axios";

const API_KEY = process.env.OPENROUTE_API_KEY;

if (!API_KEY) {
  throw new Error("OPENROUTE_API_KEY is missing");
}

export const geocodeLocation = async (location: string) => {
  try {
    const response = await axios.get(
      "https://api.openrouteservice.org/geocode/search",
      {
        params: {
          api_key: API_KEY,

          // Bias search toward India
          text: location,
        },

        timeout: 5000,
      },
    );

    const features = response.data.features;

    if (!features?.length) {
      throw new Error(`Could not geocode location: ${location}`);
    }

    // Intelligent ranking strategy
    const sortedFeatures = features.sort((a: any, b: any) => {
      const aProps = a.properties;

      const bProps = b.properties;

      // Prefer locality (cities/towns)
      if (aProps.layer === "locality" && bProps.layer !== "locality") {
        return -1;
      }

      if (bProps.layer === "locality" && aProps.layer !== "locality") {
        return 1;
      }

      // Higher confidence first
      return bProps.confidence - aProps.confidence;
    });

    const feature = sortedFeatures[0];

    if (!feature) {
      throw new Error(`Could not geocode location: ${location}`);
    }

    console.log("Selected Geocode:", feature.properties.label);

    return {
      coordinates: feature.geometry.coordinates,

      label: feature.properties.label,

      metadata: {
        country: feature.properties.country,

        region: feature.properties.region,

        confidence: feature.properties.confidence,

        layer: feature.properties.layer,
      },
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        throw new Error("Geocoding request timed out");
      }

      throw new Error(`Geocoding API failed: ${error.message}`);
    }

    throw error;
  }
};
