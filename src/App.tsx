import React, { useState, useEffect } from 'react';
import { 
  Search, 
  CloudSun, 
  MapPin, 
  Wind, 
  Loader2, 
  AlertCircle, 
  RefreshCw, 
  Droplets,
  Calendar,
  Globe2,
  Clock,
  X,
  Thermometer,
  Sun,
  Eye,
  Sunrise,
  Sunset,
  Activity
} from 'lucide-react';
import { WeatherData, TempUnit, GeoResult, AirQualityData, HourlyData } from './types';
import { 
  getWeatherDetails, 
  formatTemp, 
  formatSunTime, 
  getUvIndexLevel, 
  parseAirQuality 
} from './utils/weatherUtils';
import { ForecastCard } from './components/ForecastCard';
import { WeatherChart } from './components/WeatherChart';
import { RecommendationCard } from './components/RecommendationCard';
import { SelectedDayDetailCard } from './components/SelectedDayDetailCard';
import { SearchAutocomplete } from './components/SearchAutocomplete';

const POPULAR_CITIES = ['London', 'Tokyo', 'New York', 'Paris', 'Sydney', 'Singapore'];

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCityName, setActiveCityName] = useState('London');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [unit, setUnit] = useState<TempUnit>('C');

  // Recent Searches stored in localStorage
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('weather_recent_searches');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback if localStorage unavailable
    }
    return [];
  });

  const addRecentSearch = (cityName: string) => {
    const trimmed = cityName.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 5);
      try {
        localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
      } catch {
        // Fallback
      }
      return updated;
    });
  };

  const handleClearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('weather_recent_searches');
    } catch {
      // Fallback
    }
  };

  // Interactive Drill-Down State
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [hourlyData, setHourlyData] = useState<HourlyData | null>(null);
  const [hourlyLoading, setHourlyLoading] = useState(false);

  // Fetch hourly forecast telemetry for a specific day
  const fetchHourlyData = async (dateStr: string, lat: number, lon: number) => {
    setHourlyLoading(true);
    try {
      const hourlyUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,weathercode&timezone=auto&start_date=${dateStr}&end_date=${dateStr}`;
      const res = await fetch(hourlyUrl);
      if (res.ok) {
        const data = await res.json();
        if (data.hourly) {
          setHourlyData(data.hourly);
        } else {
          setHourlyData(null);
        }
      } else {
        setHourlyData(null);
      }
    } catch {
      setHourlyData(null);
    } finally {
      setHourlyLoading(false);
    }
  };

  const handleSelectDay = (dateStr: string) => {
    setSelectedDate(dateStr);
    if (weather) {
      fetchHourlyData(dateStr, weather.location.latitude, weather.location.longitude);
    }
  };

  const handleResetTo7Day = () => {
    setSelectedDate(null);
    setHourlyData(null);
  };

  // Fetch weather and air quality directly using location object from autocomplete
  const fetchWeatherByCoordinates = async (location: GeoResult) => {
    const { latitude, longitude, name, country, admin1 } = location;

    setLoading(true);
    setError(null);
    setSelectedDate(null);
    setHourlyData(null);
    setActiveCityName(name);

    try {
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,visibility,uv_index&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,uv_index_max,sunrise,sunset&timezone=auto`;
      const weatherRes = await fetch(weatherUrl);

      if (!weatherRes.ok) {
        throw new Error('Weather forecast service unavailable. Please try again in a moment.');
      }

      const weatherData = await weatherRes.json();

      if (!weatherData.daily) {
        throw new Error('Incomplete weather forecast data received from Open-Meteo.');
      }

      const currentWeather = {
        temperature: weatherData.current_weather?.temperature ?? weatherData.current?.temperature_2m ?? 0,
        apparent_temperature: weatherData.current?.apparent_temperature ?? weatherData.current_weather?.temperature ?? 0,
        relative_humidity_2m: weatherData.current?.relative_humidity_2m ?? 50,
        windspeed: weatherData.current_weather?.windspeed ?? weatherData.current?.wind_speed_10m ?? 0,
        winddirection: weatherData.current_weather?.winddirection ?? 0,
        weathercode: weatherData.current_weather?.weathercode ?? weatherData.current?.weather_code ?? 0,
        visibility: weatherData.current?.visibility ?? 10000,
        uv_index: weatherData.current?.uv_index ?? weatherData.daily?.uv_index_max?.[0] ?? 0,
        time: weatherData.current_weather?.time ?? new Date().toISOString(),
      };

      setWeather({
        current: currentWeather,
        daily: weatherData.daily,
        location: {
          name,
          country,
          admin1,
          latitude,
          longitude,
        },
      });

      // Air Quality API
      try {
        const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi`;
        const aqRes = await fetch(aqUrl);
        if (aqRes.ok) {
          const aqData = await aqRes.json();
          const usAqi = aqData.current?.us_aqi;
          if (typeof usAqi === 'number' && !isNaN(usAqi)) {
            setAirQuality(parseAirQuality(usAqi));
          } else {
            setAirQuality(null);
          }
        } else {
          setAirQuality(null);
        }
      } catch {
        setAirQuality(null);
      }

      addRecentSearch(name);

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred while fetching weather data.');
      }
      setWeather(null);
      setAirQuality(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch weather and air quality for a given city query
  const handleSearch = async (cityName: string) => {
    const trimmed = cityName.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setSelectedDate(null);
    setHourlyData(null);
    setActiveCityName(trimmed);

    try {
      // 1. Geocoding API
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        trimmed
      )}&count=5&language=en&format=json`;
      const geoRes = await fetch(geoUrl);

      if (!geoRes.ok) {
        throw new Error('Geocoding service unavailable. Please check your network connection.');
      }

      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`City "${trimmed}" not found. Please verify spelling and try again.`);
      }

      const location: GeoResult = geoData.results[0];
      const { latitude, longitude, name, country, admin1 } = location;

      // 2. Open-Meteo Forecast API
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,visibility,uv_index&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,uv_index_max,sunrise,sunset&timezone=auto`;
      const weatherRes = await fetch(weatherUrl);

      if (!weatherRes.ok) {
        throw new Error('Weather forecast service unavailable. Please try again in a moment.');
      }

      const weatherData = await weatherRes.json();

      if (!weatherData.daily) {
        throw new Error('Incomplete weather forecast data received from Open-Meteo.');
      }

      // Merge parameters into current weather structure
      const currentWeather = {
        temperature: weatherData.current_weather?.temperature ?? weatherData.current?.temperature_2m ?? 0,
        apparent_temperature: weatherData.current?.apparent_temperature ?? weatherData.current_weather?.temperature ?? 0,
        relative_humidity_2m: weatherData.current?.relative_humidity_2m ?? 50,
        windspeed: weatherData.current_weather?.windspeed ?? weatherData.current?.wind_speed_10m ?? 0,
        winddirection: weatherData.current_weather?.winddirection ?? 0,
        weathercode: weatherData.current_weather?.weathercode ?? weatherData.current?.weather_code ?? 0,
        visibility: weatherData.current?.visibility ?? 10000,
        uv_index: weatherData.current?.uv_index ?? weatherData.daily?.uv_index_max?.[0] ?? 0,
        time: weatherData.current_weather?.time ?? new Date().toISOString(),
      };

      setWeather({
        current: currentWeather,
        daily: weatherData.daily,
        location: {
          name,
          country,
          admin1,
          latitude,
          longitude,
        },
      });

      // 3. Open-Meteo Air Quality API
      try {
        const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi`;
        const aqRes = await fetch(aqUrl);
        if (aqRes.ok) {
          const aqData = await aqRes.json();
          const usAqi = aqData.current?.us_aqi;
          if (typeof usAqi === 'number' && !isNaN(usAqi)) {
            setAirQuality(parseAirQuality(usAqi));
          } else {
            setAirQuality(null);
          }
        } else {
          setAirQuality(null);
        }
      } catch {
        setAirQuality(null);
      }

      addRecentSearch(name);

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred while fetching weather data.');
      }
      setWeather(null);
      setAirQuality(null);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    handleSearch('London');
  }, []);

  const currentDetails = weather ? getWeatherDetails(weather.current.weathercode) : null;

  // Max UV Index today
  const todayUvIndex = weather
    ? (weather.daily.uv_index_max?.[0] ?? weather.current.uv_index ?? 0)
    : 0;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F0E8] font-sans selection:bg-[#DA7756] selection:text-white flex flex-col">
      {/* Top Header Navbar */}
      <header className="sticky top-0 z-30 bg-[#0A0A0A] border-b border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#DA7756] text-white border border-[#DA7756]">
                <CloudSun className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold font-clash uppercase tracking-wider text-[#F5F0E8] flex items-center gap-2">
                  Weather Intelligence
                </h1>
                <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 hidden sm:block">
                  Type-Foundry Telemetry // Open-Meteo
                </p>
              </div>
            </div>

            {/* Temperature Unit Switcher */}
            <div className="flex items-center bg-[#0A0A0A] p-0.5 border border-[#262626] text-xs font-mono">
              <button
                id="unit-toggle-c"
                onClick={() => setUnit('C')}
                className={`px-3 py-1 uppercase tracking-wider transition-all cursor-pointer ${
                  unit === 'C'
                    ? 'bg-[#DA7756] text-white font-bold'
                    : 'text-zinc-500 hover:text-[#F5F0E8]'
                }`}
              >
                °C
              </button>
              <button
                id="unit-toggle-f"
                onClick={() => setUnit('F')}
                className={`px-3 py-1 uppercase tracking-wider transition-all cursor-pointer ${
                  unit === 'F'
                    ? 'bg-[#DA7756] text-white font-bold'
                    : 'text-zinc-500 hover:text-[#F5F0E8]'
                }`}
              >
                °F
              </button>
            </div>
          </div>

          {/* Search Bar with Autocomplete & Recent Searches */}
          <SearchAutocomplete
            query={query}
            setQuery={setQuery}
            loading={loading}
            onSearchByName={handleSearch}
            onSelectLocation={fetchWeatherByCoordinates}
            recentSearches={recentSearches}
            onClearRecentSearches={handleClearRecentSearches}
          />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-8">
        {/* Quick Suggestion Pills - Popular & Recent */}
        <div id="quick-city-suggestion-rows" className="space-y-3">
          {/* Popular Cities Row */}
          <section className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
            <span className="text-zinc-500 font-mono uppercase text-[10px] tracking-widest whitespace-nowrap flex items-center gap-1.5 mr-1">
              <Globe2 className="w-3.5 h-3.5 text-[#DA7756]" /> Popular:
            </span>
            {POPULAR_CITIES.map((city) => (
              <button
                key={city}
                id={`quick-city-${city.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => {
                  setQuery(city);
                  handleSearch(city);
                }}
                className={`px-3 py-1 font-mono text-xs uppercase tracking-wider whitespace-nowrap border transition-all cursor-pointer ${
                  activeCityName.toLowerCase() === city.toLowerCase()
                    ? 'bg-[#DA7756] text-white border-[#DA7756] font-bold'
                    : 'bg-[#0A0A0A] text-[#F5F0E8] border-[#262626] hover:border-[#DA7756]'
                }`}
              >
                {city}
              </button>
            ))}
          </section>

          {/* Recent Cities Row */}
          {recentSearches.length > 0 && (
            <section className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none animate-in fade-in duration-200">
              <span className="text-zinc-500 font-mono uppercase text-[10px] tracking-widest whitespace-nowrap flex items-center gap-1.5 mr-1">
                <Clock className="w-3.5 h-3.5 text-[#DA7756]" /> Recent:
              </span>
              {recentSearches.slice(0, 5).map((city) => (
                <button
                  key={`recent-${city}`}
                  id={`recent-city-${city.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => {
                    setQuery(city);
                    handleSearch(city);
                  }}
                  className={`px-3 py-1 font-mono text-xs uppercase tracking-wider whitespace-nowrap border transition-all cursor-pointer ${
                    activeCityName.toLowerCase() === city.toLowerCase()
                      ? 'bg-[#DA7756] text-white border-[#DA7756] font-bold'
                      : 'bg-[#0A0A0A] text-[#F5F0E8] border-[#262626] border-dashed hover:border-[#DA7756]'
                  }`}
                >
                  {city}
                </button>
              ))}
            </section>
          )}
        </div>

        {/* Error Message Banner */}
        {error && (
          <div
            id="error-message-banner"
            className="bg-[#0A0A0A] border border-[#DA7756] text-[#F5F0E8] p-4 flex items-start gap-3 font-mono text-xs"
          >
            <AlertCircle className="w-5 h-5 text-[#DA7756] shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-bold text-[#DA7756] uppercase tracking-wider mb-0.5">City Search Exception</h4>
              <p className="text-zinc-400">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-[#DA7756] hover:underline uppercase tracking-widest font-bold text-[10px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 bg-[#0A0A0A] border border-[#262626]">
            <Loader2 className="w-10 h-10 text-[#DA7756] animate-spin mb-3" />
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#F5F0E8]">Retrieving Telemetry...</p>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">Open-Meteo atmospheric model query in progress</p>
          </div>
        )}

        {/* Main Weather Intelligence View */}
        {!loading && weather && currentDetails && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Top Grid: Current Weather Hero & Intelligence Recommendation */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Current Weather Hero Poster */}
              <div
                id="current-weather-card"
                className="lg:col-span-2 bg-[#0A0A0A] border border-[#262626] p-6 sm:p-8 flex flex-col justify-between relative"
              >
                {/* Header info */}
                <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#262626]">
                  <div>
                    <div className="flex items-center gap-2 text-[#DA7756] font-mono text-xs uppercase tracking-widest mb-1">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>
                        {weather.location.name}
                        {weather.location.admin1 ? `, ${weather.location.admin1}` : ''},{' '}
                        <span className="text-zinc-500">{weather.location.country}</span>
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                      LAT {weather.location.latitude.toFixed(2)}° N // LON {weather.location.longitude.toFixed(2)}° E
                    </p>
                  </div>

                  <button
                    onClick={() => handleSearch(weather.location.name)}
                    className="p-2 text-zinc-400 hover:text-white border border-[#262626] hover:border-[#DA7756] transition-all cursor-pointer"
                    title="Refresh telemetry"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                {/* Hero Temperature Display */}
                <div className="py-6 my-2 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-7 flex flex-col justify-center">
                    <div className="flex items-baseline gap-2">
                      <span className="text-7xl sm:text-8xl md:text-9xl font-bold font-clash tracking-tighter text-[#F5F0E8] leading-none">
                        {formatTemp(weather.current.temperature, unit)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-3">
                      <currentDetails.icon className={`w-8 h-8 ${currentDetails.color}`} />
                      <span className="text-xl sm:text-2xl font-bold font-clash uppercase tracking-wide text-[#DA7756]">
                        {currentDetails.label}
                      </span>
                    </div>
                  </div>

                  {/* Quick telemetry column */}
                  <div className="sm:col-span-5 bg-[#0A0A0A] border border-[#262626] p-4 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-[#262626]">
                      <span className="flex items-center gap-1.5 text-zinc-500 uppercase tracking-wider text-[10px]">
                        <Thermometer className="w-3.5 h-3.5 text-[#DA7756]" /> High / Low
                      </span>
                      <span className="font-bold text-[#F5F0E8]">
                        {formatTemp(weather.daily.temperature_2m_max[0], unit)} / {formatTemp(weather.daily.temperature_2m_min[0], unit)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pb-2 border-b border-[#262626]">
                      <span className="flex items-center gap-1.5 text-zinc-500 uppercase tracking-wider text-[10px]">
                        <Wind className="w-3.5 h-3.5 text-[#DA7756]" /> Wind Velocity
                      </span>
                      <span className="font-bold text-[#F5F0E8]">
                        {weather.current.windspeed} km/h
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-zinc-500 uppercase tracking-wider text-[10px]">
                        <Activity className="w-3.5 h-3.5 text-[#DA7756]" /> Condition Code
                      </span>
                      <span className="font-bold text-[#F5F0E8]">
                        WMO #{weather.current.weathercode}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendation Card */}
              <RecommendationCard
                weatherCode={weather.current.weathercode}
                maxTemp={weather.daily.temperature_2m_max[0]}
                minTemp={weather.daily.temperature_2m_min[0]}
              />
            </div>

            {/* KPI METRIC CARDS */}
            <section id="kpi-metric-cards-section" className="space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <span className="w-2 h-2 bg-[#DA7756]"></span>
                Detailed Atmospheric Telemetry
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {/* Real Feel / Apparent Temp */}
                <div className="bg-[#0A0A0A] border border-[#262626] p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between text-zinc-500 mb-2 font-mono text-[10px] uppercase tracking-widest">
                    <span>Real Feel</span>
                    <Thermometer className="w-3.5 h-3.5 text-[#DA7756]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-clash text-[#F5F0E8]">
                    {formatTemp(weather.current.apparent_temperature ?? weather.current.temperature, unit)}
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Apparent Temp</span>
                </div>

                {/* UV Index */}
                <div className="bg-[#0A0A0A] border border-[#262626] p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between text-zinc-500 mb-2 font-mono text-[10px] uppercase tracking-widest">
                    <span>UV Index</span>
                    <Sun className="w-3.5 h-3.5 text-[#DA7756]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-clash text-[#F5F0E8]">
                    {todayUvIndex.toFixed(1)}
                  </div>
                  <span className="text-[10px] font-mono text-[#DA7756] uppercase tracking-widest font-bold mt-2">
                    {getUvIndexLevel(todayUvIndex)}
                  </span>
                </div>

                {/* Humidity */}
                <div className="bg-[#0A0A0A] border border-[#262626] p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between text-zinc-500 mb-2 font-mono text-[10px] uppercase tracking-widest">
                    <span>Humidity</span>
                    <Droplets className="w-3.5 h-3.5 text-[#DA7756]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-clash text-[#F5F0E8]">
                    {weather.current.relative_humidity_2m ?? '--'}%
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Relative Moisture</span>
                </div>

                {/* Visibility */}
                <div className="bg-[#0A0A0A] border border-[#262626] p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between text-zinc-500 mb-2 font-mono text-[10px] uppercase tracking-widest">
                    <span>Visibility</span>
                    <Eye className="w-3.5 h-3.5 text-[#DA7756]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-clash text-[#F5F0E8]">
                    {weather.current.visibility 
                      ? (unit === 'F' 
                          ? `${(weather.current.visibility / 1609.34).toFixed(1)} mi` 
                          : `${(weather.current.visibility / 1000).toFixed(1)} km`)
                      : '10 km'}
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Atmospheric Sight</span>
                </div>

                {/* Sunrise & Sunset */}
                <div className="bg-[#0A0A0A] border border-[#262626] p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between text-zinc-500 mb-2 font-mono text-[10px] uppercase tracking-widest">
                    <span>Sun Times</span>
                    <div className="flex items-center gap-1">
                      <Sunrise className="w-3.5 h-3.5 text-[#DA7756]" />
                      <Sunset className="w-3.5 h-3.5 text-[#DA7756]" />
                    </div>
                  </div>
                  <div className="text-xs font-mono text-[#F5F0E8] space-y-0.5">
                    <p className="flex justify-between items-center"><span className="text-zinc-500">RISE:</span> {formatSunTime(weather.daily.sunrise?.[0])}</p>
                    <p className="flex justify-between items-center"><span className="text-zinc-500">SET:</span> {formatSunTime(weather.daily.sunset?.[0])}</p>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Local Daylight</span>
                </div>

                {/* Air Quality */}
                {airQuality ? (
                  <div className="bg-[#0A0A0A] border border-[#262626] p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors">
                    <div className="flex items-center justify-between text-zinc-500 mb-2 font-mono text-[10px] uppercase tracking-widest">
                      <span>Air Quality</span>
                      <Wind className="w-3.5 h-3.5 text-[#DA7756]" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold font-clash text-[#F5F0E8]">
                      AQI {airQuality.aqi}
                    </div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#DA7756] mt-2">
                      {airQuality.label}
                    </span>
                  </div>
                ) : (
                  <div className="bg-[#0A0A0A] border border-[#262626] p-4 flex flex-col justify-between opacity-50">
                    <div className="flex items-center justify-between text-zinc-500 mb-2 font-mono text-[10px] uppercase tracking-widest">
                      <span>Air Quality</span>
                      <Wind className="w-3.5 h-3.5 text-zinc-600" />
                    </div>
                    <div className="text-sm font-mono text-zinc-400">AQI N/A</div>
                    <span className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest mt-2">No data</span>
                  </div>
                )}
              </div>
            </section>

            {/* Temperature Trend Line Chart with Interactive Hourly Drill-Down */}
            <WeatherChart
              dates={weather.daily.time}
              maxTemps={weather.daily.temperature_2m_max}
              minTemps={weather.daily.temperature_2m_min}
              unit={unit}
              selectedDate={selectedDate}
              hourlyData={hourlyData}
              hourlyLoading={hourlyLoading}
              onSelectDay={handleSelectDay}
              onResetTo7Day={handleResetTo7Day}
            />

            {/* Expanded Day Detail View (Shows when a day card or chart point is clicked) */}
            {selectedDate && (
              <SelectedDayDetailCard
                selectedDate={selectedDate}
                daily={weather.daily}
                hourlyData={hourlyData}
                unit={unit}
                onClose={handleResetTo7Day}
              />
            )}

            {/* 7-Day Extended Forecast Interactive Row */}
            <section id="seven-day-forecast-section" className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#262626]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#DA7756]" />
                  <h3 className="text-base font-bold font-clash text-[#F5F0E8] uppercase tracking-wide">
                    7-Day Extended Forecast
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest hidden sm:inline-block">
                  Click card to inspect 24-hr breakdown
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                {weather.daily.time.map((dateStr, idx) => (
                  <ForecastCard
                    key={dateStr}
                    dateStr={dateStr}
                    maxTemp={weather.daily.temperature_2m_max[idx]}
                    minTemp={weather.daily.temperature_2m_min[idx]}
                    weatherCode={weather.daily.weathercode[idx]}
                    isToday={idx === 0}
                    isSelected={dateStr === selectedDate}
                    unit={unit}
                    onClick={() => handleSelectDay(dateStr)}
                  />
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#262626] bg-[#0A0A0A] py-6 text-center text-xs font-mono text-zinc-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 uppercase tracking-widest text-[10px]">
          <span>Weather Intelligence • Open-Meteo Public Analytics API</span>
          <span>Single-Page Application • Type-Foundry Aesthetic</span>
        </div>
      </footer>
    </div>
  );
}


