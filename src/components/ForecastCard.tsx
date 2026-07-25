import React from 'react';
import { TempUnit } from '../types';
import { getWeatherDetails, formatTemp } from '../utils/weatherUtils';

interface ForecastCardProps {
  dateStr: string;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  isToday: boolean;
  isSelected?: boolean;
  unit: TempUnit;
  onClick?: () => void;
}

export const ForecastCard: React.FC<ForecastCardProps> = ({
  dateStr,
  maxTemp,
  minTemp,
  weatherCode,
  isToday,
  isSelected = false,
  unit,
  onClick,
}) => {
  const d = new Date(dateStr + 'T00:00:00');
  const dayName = isToday ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
  const formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const { label, icon: Icon, color, bgGradient } = getWeatherDetails(weatherCode);

  return (
    <button
      type="button"
      id={`forecast-card-${dateStr}`}
      onClick={onClick}
      className={`relative w-full p-4 border text-center transition-all duration-200 flex flex-col items-center justify-between cursor-pointer focus:outline-none ${
        isSelected
          ? 'bg-[#141414] border-[#DA7756] text-[#F5F0E8]'
          : isToday
          ? 'bg-[#0F0F0F] border-[#DA7756]/60 text-[#F5F0E8] hover:border-[#DA7756]'
          : 'bg-[#0A0A0A] border-[#262626] text-[#F5F0E8] hover:border-zinc-700 hover:bg-[#121212]'
      }`}
    >
      {isToday && (
        <span className="absolute -top-2.5 bg-[#DA7756] text-white text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5">
          Today
        </span>
      )}

      {isSelected && !isToday && (
        <span className="absolute -top-2.5 bg-[#DA7756] text-white text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5">
          Active
        </span>
      )}

      <div className="mb-2">
        <span className={`block font-clash font-bold text-sm tracking-wide uppercase ${isSelected ? 'text-[#DA7756]' : 'text-[#F5F0E8]'}`}>
          {dayName}
        </span>
        <span className="block text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">{formattedDate}</span>
      </div>

      <div className="p-2 my-2 border border-[#262626] bg-[#0A0A0A] flex items-center justify-center">
        <Icon className={`w-6 h-6 ${color}`} />
      </div>

      <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 truncate max-w-full my-1" title={label}>
        {label}
      </span>

      <div className="mt-3 flex items-baseline justify-center gap-2 w-full pt-2 border-t border-[#262626]">
        <span className="font-clash font-bold text-[#F5F0E8] text-sm">{formatTemp(maxTemp, unit)}</span>
        <span className="text-xs text-zinc-500 font-mono">{formatTemp(minTemp, unit)}</span>
      </div>
    </button>
  );
};


