export interface CreateWeatherBody {
  routePlanId: string;
  location: string;
  lat: number;
  lng: number;
}

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  condition: string;
  description: string;
  windSpeed: number;
}

export interface CreateForecastBody {
  routePlanId: string;
  location: string;
  lat: number;
  lng: number;
}
