import React from 'react';
import { TempUnit, DailyForecast, HourlyData } from '../types';
import { getWeatherDetails, formatTemp, formatSunTime, getUvIndexLevel } from '../utils/weatherUtils';
import { 
  Calendar, 
  Thermometer, 
  Sun, 
  Droplets, 
  Sunrise, 
  Sunset, 
  X, 
  Wind,
  Sparkles
} from 'lucide-react';

interface SelectedDayDetailCardProps {
  selectedDate: string;
  daily: DailyForecast;
  hourlyData: HourlyData | null;
  unit: TempUnit;
  onClose: () => void;
}

export const SelectedDayDetailCard: React.FC<SelectedDayDetailCardProps> = ({
  selectedDate,
  daily,
  hourlyData,
  unit,
  onClose,
}) => {
  const index = daily.time.findIndex((t) => t === selectedDate);
  if (index === -1) return null;

  const dateObj = new Date(selectedDate + 'T00:00:00');
  const isToday = index === 0;
  const dayName = isToday ? 'Today' : dateObj.toLocaleDateString('en-US', { weekday: 'long' });
  const fullDateStr = dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const weatherCode = daily.weathercode[index];
  const maxTemp = daily.temperature_2m_max[index];
  const minTemp = daily.temperature_2m_min[index];
  const uvMax = daily.uv_index_max?.[index] ?? 0;
  const sunrise = daily.sunrise?.[index];
  const sunset = daily.sunset?.[index];

  const { label, icon: WeatherIcon, color, bgGradient } = getWeatherDetails(weatherCode);

  // Derive average or peak wind/humidity from hourly data if available
  let avgHumidity: number | null = null;
  if (hourlyData?.relative_humidity_2m && hourlyData.relative_humidity_2m.length > 0) {
    const sum = hourlyData.relative_humidity_2m.reduce((acc, curr) => acc + curr, 0);
    avgHumidity = Math.round(sum / hourlyData.relative_humidity_2m.length);
  }

  return (
    <div
      id="selected-day-detail-panel"
      className="bg-[#0A0A0A] border border-[#DA7756] p-6 relative overflow-hidden transition-all duration-300 animate-in fade-in"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6 pb-4 border-b border-[#262626]">
        <div className="flex items-center gap-4">
          <div className="p-3 border border-[#262626] bg-[#0A0A0A]">
            <WeatherIcon className={`w-8 h-8 ${color}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono bg-[#DA7756] text-white font-bold px-2 py-0.5 uppercase tracking-widest">
                {isToday ? 'Today' : dayName}
              </span>
              <span className="text-xs text-zinc-500 font-mono uppercase tracking-widest">{fullDateStr}</span>
            </div>
            <h3 className="text-2xl font-bold font-clash text-[#F5F0E8] uppercase tracking-wide mt-1">{label}</h3>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 text-zinc-400 hover:text-white hover:bg-[#181818] border border-[#262626] transition-colors cursor-pointer"
          title="Close details"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Detailed Grid Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
        {/* High / Low Temp */}
        <div className="bg-[#0A0A0A] p-4 border border-[#262626] flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-500 text-[10px] font-mono uppercase tracking-widest">
            <span>High / Low</span>
            <Thermometer className="w-3.5 h-3.5 text-[#DA7756]" />
          </div>
          <div className="mt-3 text-lg font-bold font-clash text-[#F5F0E8]">
            {formatTemp(maxTemp, unit)} / <span className="text-zinc-500">{formatTemp(minTemp, unit)}</span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Temperature Span</span>
        </div>

        {/* UV Index */}
        <div className="bg-[#0A0A0A] p-4 border border-[#262626] flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-500 text-[10px] font-mono uppercase tracking-widest">
            <span>Max UV Index</span>
            <Sun className="w-3.5 h-3.5 text-[#DA7756]" />
          </div>
          <div className="mt-3 text-lg font-bold font-clash text-[#F5F0E8] flex items-baseline gap-1.5">
            {uvMax.toFixed(1)}
            <span className="text-xs font-mono font-semibold text-[#DA7756]">({getUvIndexLevel(uvMax)})</span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Solar Intensity</span>
        </div>

        {/* Humidity */}
        <div className="bg-[#0A0A0A] p-4 border border-[#262626] flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-500 text-[10px] font-mono uppercase tracking-widest">
            <span>Humidity</span>
            <Droplets className="w-3.5 h-3.5 text-[#DA7756]" />
          </div>
          <div className="mt-3 text-lg font-bold font-clash text-[#F5F0E8]">
            {avgHumidity !== null ? `${avgHumidity}%` : '50% avg'}
          </div>
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Daily Moisture</span>
        </div>

        {/* Sun Times */}
        <div className="bg-[#0A0A0A] p-4 border border-[#262626] flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-500 text-[10px] font-mono uppercase tracking-widest">
            <span>Sunrise / Sunset</span>
            <div className="flex items-center gap-1">
              <Sunrise className="w-3.5 h-3.5 text-[#DA7756]" />
              <Sunset className="w-3.5 h-3.5 text-[#DA7756]" />
            </div>
          </div>
          <div className="mt-3 text-xs font-mono text-[#F5F0E8] space-y-0.5">
            <p className="flex justify-between"><span className="text-zinc-500">RISE:</span> {formatSunTime(sunrise)}</p>
            <p className="flex justify-between"><span className="text-zinc-500">SET:</span> {formatSunTime(sunset)}</p>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Daylight Cycle</span>
        </div>

        {/* Hourly Chart Sync Prompt */}
        <div className="col-span-2 sm:col-span-4 lg:col-span-1 bg-[#121212] p-4 border border-[#DA7756]/50 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#DA7756]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>24-Hr Graph Active</span>
          </div>
          <p className="text-xs text-zinc-300 font-normal mt-2 leading-relaxed">
            Temperature chart displaying the 24-hour hourly trend for this day.
          </p>
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-2">Hover chart for telemetry</span>
        </div>
      </div>
    </div>
  );
};
