export interface GeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code?: string;
  admin1?: string;
}

export interface CurrentWeather {
  temperature: number;
  apparent_temperature?: number;
  relative_humidity_2m?: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  visibility?: number;
  uv_index?: number;
  is_day?: number;
  time: string;
}

export interface DailyForecast {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weathercode: number[];
  uv_index_max?: number[];
  sunrise?: string[];
  sunset?: string[];
}

export interface WeatherData {
  current: CurrentWeather;
  daily: DailyForecast;
  location: {
    name: string;
    country: string;
    admin1?: string;
    latitude: number;
    longitude: number;
  };
}

export interface AirQualityData {
  aqi: number;
  label: string;
  colorClass: string;
  bgClass: string;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  humidity?: number;
  weatherCode?: number;
}

export interface HourlyData {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m?: number[];
  weathercode?: number[];
}

export type TempUnit = 'C' | 'F';

