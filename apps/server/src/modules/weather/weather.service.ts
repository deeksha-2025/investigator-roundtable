import axios from "axios";

import { WeatherData } from "./weather.types.js";

const API_KEY = process.env.OPENWEATHER_API_KEY;

if (!API_KEY) {
  throw new Error("OPENWEATHER_API_KEY is missing");
}

export const getWeatherData = async (
  lat: number,
  lng: number,
): Promise<WeatherData> => {
  try {
    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          lat,
          lon: lng,
          appid: API_KEY,
          units: "metric",
        },

        timeout: 5000,
      },
    );

    const data = response.data;

    // Validate response structure
    if (!data?.main || !data?.weather?.[0] || !data?.wind) {
      throw new Error("Invalid weather API response structure");
    }

    return {
      temperature: data.main.temp,

      feelsLike: data.main.feels_like,

      humidity: data.main.humidity,

      condition: data.weather[0].main,

      description: data.weather[0].description,

      windSpeed: data.wind.speed,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        throw new Error("Weather API request timed out");
      }

      throw new Error(`Weather API request failed: ${error.message}`);
    }

    throw error;
  }
};

export const analyzeWeatherRisk = (condition: string, windSpeed: number) => {
  const normalized = condition.toLowerCase();

  if (normalized.includes("storm") || normalized.includes("snow")) {
    return "HIGH";
  }

  // Wind speed threshold in m/s
  // OpenWeather metric unit = m/s
  // 12 m/s ≈ 43 km/h
  // considered moderate-to-strong wind
  if (normalized.includes("rain") || windSpeed > 12) {
    return "MEDIUM";
  }

  return "LOW";
};

export type ForecastDay = {
  date: Date;
  minTemp: number;
  maxTemp: number;
  avgTemp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  rainChance: number;
  riskLevel: string;
  recommendation: string;
};

type OpenWeatherForecastItem = {
  dt_txt: string;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  weather: {
    main: string;
    description: string;
  }[];
  wind: {
    speed: number;
  };
  pop?: number;
};

export const getForecastData = async (
  lat: number,
  lng: number,
): Promise<ForecastDay[]> => {
  try {
    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/forecast",
      {
        params: {
          lat,
          lon: lng,
          appid: API_KEY,
          units: "metric",
        },
        timeout: 8000,
      },
    );

    const rawList: unknown = response.data?.list;

    if (!Array.isArray(rawList) || rawList.length === 0) {
      throw new Error("Invalid forecast API response structure");
    }

    const isValidForecastItem = (
      item: unknown,
    ): item is OpenWeatherForecastItem => {
      if (typeof item !== "object" || item === null) {
        return false;
      }

      const forecastItem = item as Partial<OpenWeatherForecastItem>;

      return (
        typeof forecastItem.dt_txt === "string" &&
        forecastItem.dt_txt.length > 0 &&
        typeof forecastItem.main === "object" &&
        forecastItem.main !== null &&
        typeof forecastItem.main.temp === "number" &&
        typeof forecastItem.main.humidity === "number" &&
        Array.isArray(forecastItem.weather) &&
        forecastItem.weather.length > 0 &&
        typeof forecastItem.weather[0]?.main === "string" &&
        typeof forecastItem.wind === "object" &&
        forecastItem.wind !== null &&
        typeof forecastItem.wind.speed === "number"
      );
    };

    const list = rawList.filter(isValidForecastItem);

    if (list.length === 0) {
      throw new Error("Forecast response contains no valid items");
    }

    return summarizeForecastByDay(list);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        throw new Error("Forecast API request timed out");
      }

      throw new Error(`Forecast API request failed: ${error.message}`);
    }

    throw error;
  }
};

function summarizeForecastByDay(
  items: OpenWeatherForecastItem[],
): ForecastDay[] {
  const grouped = new Map<string, OpenWeatherForecastItem[]>();

  for (const item of items) {
    if (typeof item.dt_txt !== "string" || !item.dt_txt) {
      continue;
    }

    const dateKey = item.dt_txt.split(" ")[0];

    if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
      continue;
    }

    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, []);
    }

    grouped.get(dateKey)?.push(item);
  }

  return Array.from(grouped.entries())
    .slice(0, 5)
    .map(([dateKey, dayItems]) => {
      const temps = dayItems.map((item) => item.main.temp);
      const humidities = dayItems.map((item) => item.main.humidity);
      const winds = dayItems.map((item) => item.wind.speed);
      const rainChances = dayItems.map((item) => item.pop ?? 0);

      const condition = getDominantCondition(dayItems);

      const minTemp = Math.min(...temps);
      const maxTemp = Math.max(...temps);
      const avgTemp =
        temps.reduce((sum, value) => sum + value, 0) / temps.length;

      const humidity = Math.round(
        humidities.reduce((sum, value) => sum + value, 0) / humidities.length,
      );

      const windSpeed =
        winds.reduce((sum, value) => sum + value, 0) / winds.length;

      const rainChance = Math.max(...rainChances) * 100;

      const riskLevel = analyzeForecastRisk({
        condition,
        maxTemp,
        minTemp,
        windSpeed,
        rainChance,
      });

      return {
        date: new Date(dateKey),
        minTemp: Number(minTemp.toFixed(1)),
        maxTemp: Number(maxTemp.toFixed(1)),
        avgTemp: Number(avgTemp.toFixed(1)),
        condition,
        humidity,
        windSpeed: Number(windSpeed.toFixed(1)),
        rainChance: Number(rainChance.toFixed(0)),
        riskLevel,
        recommendation: getForecastRecommendation(riskLevel, condition),
      };
    });
}

function getDominantCondition(items: OpenWeatherForecastItem[]) {
  const count = new Map<string, number>();

  for (const item of items) {
    const condition = item.weather[0]?.main ?? "Unknown";
    count.set(condition, (count.get(condition) ?? 0) + 1);
  }

  return (
    Array.from(count.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Unknown"
  );
}

function analyzeForecastRisk({
  condition,
  maxTemp,
  minTemp,
  windSpeed,
  rainChance,
}: {
  condition: string;
  maxTemp: number;
  minTemp: number;
  windSpeed: number;
  rainChance: number;
}) {
  const normalized = condition.toLowerCase();

  if (
    normalized.includes("storm") ||
    normalized.includes("thunder") ||
    normalized.includes("snow") ||
    windSpeed > 12 ||
    rainChance > 75
  ) {
    return "HIGH";
  }

  if (
    normalized.includes("rain") ||
    normalized.includes("drizzle") ||
    maxTemp > 38 ||
    minTemp < 6 ||
    rainChance > 40
  ) {
    return "MEDIUM";
  }

  return "LOW";
}

function getForecastRecommendation(riskLevel: string, condition: string) {
  const normalized = condition.toLowerCase();

  if (riskLevel === "HIGH") {
    return "Avoid travel if possible or keep an alternate route and buffer time ready.";
  }

  if (normalized.includes("rain") || normalized.includes("drizzle")) {
    return "Start early, carry rain gear, and avoid tight travel schedules.";
  }

  if (riskLevel === "MEDIUM") {
    return "Travel is possible, but avoid midday heat or risky weather windows.";
  }

  return "Good travel conditions. Morning travel is recommended for maximum buffer.";
}
