import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TempUnit, HourlyData } from '../types';
import { convertValue, getWeatherDetails } from '../utils/weatherUtils';
import { Thermometer, ArrowLeft, Clock, Loader2 } from 'lucide-react';

interface WeatherChartProps {
  dates: string[];
  maxTemps: number[];
  minTemps: number[];
  unit: TempUnit;
  selectedDate: string | null;
  hourlyData: HourlyData | null;
  hourlyLoading?: boolean;
  onSelectDay: (dateStr: string) => void;
  onResetTo7Day: () => void;
}

interface CustomLabelProps {
  x?: number;
  y?: number;
  value?: number;
  unit: TempUnit;
}

const CustomMaxLabel: React.FC<CustomLabelProps & { payload?: any; onSelectDay?: (date: string) => void }> = ({ x, y, value, unit, payload, onSelectDay }) => {
  if (x === undefined || y === undefined || value === undefined) return null;
  return (
    <text
      x={x}
      y={y - 12}
      fill="#DA7756"
      fontSize={12}
      fontWeight={700}
      fontFamily="Clash Display, sans-serif"
      textAnchor="middle"
      style={{ cursor: 'pointer', userSelect: 'none' }}
      onClick={(e) => {
        e.stopPropagation();
        if (payload?.rawDate && onSelectDay) onSelectDay(payload.rawDate);
      }}
    >
      {Math.round(value)}°{unit}
    </text>
  );
};

const CustomMinLabel: React.FC<CustomLabelProps & { payload?: any; onSelectDay?: (date: string) => void }> = ({ x, y, value, unit, payload, onSelectDay }) => {
  if (x === undefined || y === undefined || value === undefined) return null;
  return (
    <text
      x={x}
      y={y + 20}
      fill="#71717a"
      fontSize={11}
      fontWeight={600}
      fontFamily="system-ui, sans-serif"
      textAnchor="middle"
      style={{ cursor: 'pointer', userSelect: 'none' }}
      onClick={(e) => {
        e.stopPropagation();
        if (payload?.rawDate && onSelectDay) onSelectDay(payload.rawDate);
      }}
    >
      {Math.round(value)}°{unit}
    </text>
  );
};

const CustomHourlyLabel: React.FC<CustomLabelProps & { index?: number }> = ({ x, y, value, unit, index }) => {
  if (x === undefined || y === undefined || value === undefined || index === undefined) return null;
  // Label every 3 hours to avoid label collision
  if (index % 3 !== 0) return null;

  return (
    <text
      x={x}
      y={y - 10}
      fill="#DA7756"
      fontSize={11}
      fontWeight={700}
      textAnchor="middle"
    >
      {Math.round(value)}°{unit}
    </text>
  );
};

export const WeatherChart: React.FC<WeatherChartProps> = ({
  dates,
  maxTemps,
  minTemps,
  unit,
  selectedDate,
  hourlyData,
  hourlyLoading = false,
  onSelectDay,
  onResetTo7Day,
}) => {
  // Check if we are in hourly drill-down view
  const isHourlyMode = Boolean(selectedDate);

  // 1. Data for 7-Day Trend View
  const chartData7Day = dates.map((dateStr, idx) => {
    const d = new Date(dateStr + 'T00:00:00');
    const dayLabel = idx === 0 
      ? 'Today' 
      : d.toLocaleDateString('en-US', { weekday: 'short' });
    const fullDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return {
      day: dayLabel,
      fullDate,
      rawDate: dateStr,
      max: convertValue(maxTemps[idx], unit),
      min: convertValue(minTemps[idx], unit),
    };
  });

  // 2. Data for Hourly View
  const hourlyChartData = (hourlyData?.time || []).map((tIso, idx) => {
    const dateObj = new Date(tIso);
    const hourFormatted = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const hourLabel = dateObj.toLocaleTimeString([], { hour: 'numeric', hour12: true });
    const celsius = hourlyData?.temperature_2m[idx] ?? 0;
    const humidity = hourlyData?.relative_humidity_2m?.[idx];
    const code = hourlyData?.weathercode?.[idx];

    return {
      time: hourFormatted,
      displayTime: hourLabel,
      temp: convertValue(celsius, unit),
      humidity,
      code,
      index: idx,
    };
  });

  // Render functions for 7-Day interactive dots with enlarged hit areas & hand cursor
  const renderMaxDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (cx === undefined || cy === undefined || !payload) return null;
    return (
      <g
        key={`max-dot-${payload.rawDate}`}
        style={{ cursor: 'pointer' }}
        onClick={(e) => {
          e.stopPropagation();
          if (payload.rawDate) onSelectDay(payload.rawDate);
        }}
      >
        {/* Transparent hit area (radius 16px) */}
        <circle cx={cx} cy={cy} r={16} fill="transparent" />
        {/* Visual dot marker */}
        <circle cx={cx} cy={cy} r={5} fill="#DA7756" stroke="#121520" strokeWidth={2} />
      </g>
    );
  };

  const renderActiveMaxDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (cx === undefined || cy === undefined || !payload) return null;
    return (
      <g
        key={`active-max-dot-${payload.rawDate}`}
        style={{ cursor: 'pointer' }}
        onClick={(e) => {
          e.stopPropagation();
          if (payload.rawDate) onSelectDay(payload.rawDate);
        }}
      >
        <circle cx={cx} cy={cy} r={20} fill="transparent" />
        <circle cx={cx} cy={cy} r={8} fill="#DA7756" stroke="#ffffff" strokeWidth={2.5} />
      </g>
    );
  };

  const renderMinDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (cx === undefined || cy === undefined || !payload) return null;
    return (
      <g
        key={`min-dot-${payload.rawDate}`}
        style={{ cursor: 'pointer' }}
        onClick={(e) => {
          e.stopPropagation();
          if (payload.rawDate) onSelectDay(payload.rawDate);
        }}
      >
        {/* Transparent hit area (radius 16px) */}
        <circle cx={cx} cy={cy} r={16} fill="transparent" />
        {/* Visual dot marker */}
        <circle cx={cx} cy={cy} r={4} fill="#94a3b8" stroke="#121520" strokeWidth={2} />
      </g>
    );
  };

  const renderActiveMinDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (cx === undefined || cy === undefined || !payload) return null;
    return (
      <g
        key={`active-min-dot-${payload.rawDate}`}
        style={{ cursor: 'pointer' }}
        onClick={(e) => {
          e.stopPropagation();
          if (payload.rawDate) onSelectDay(payload.rawDate);
        }}
      >
        <circle cx={cx} cy={cy} r={20} fill="transparent" />
        <circle cx={cx} cy={cy} r={7} fill="#94a3b8" stroke="#ffffff" strokeWidth={2.5} />
      </g>
    );
  };

  // Display title for selected date
  const selectedDateFormatted = selectedDate
    ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <div id="temperature-trend-chart" className="bg-[#0A0A0A] p-6 border border-[#262626] transition-all duration-300">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-[#0A0A0A] text-[#DA7756] border border-[#262626]">
            {isHourlyMode ? <Clock className="w-5 h-5 text-[#DA7756]" /> : <Thermometer className="w-5 h-5 text-[#DA7756]" />}
          </div>
          <div>
            <h3 className="text-base font-bold font-clash text-[#F5F0E8] flex items-center gap-2">
              {isHourlyMode ? `24-Hour Temperature Drill-Down` : '7-Day Temperature Trend'}
              {isHourlyMode && (
                <span className="text-xs font-mono bg-[#DA7756] text-white px-2 py-0.5 font-bold uppercase tracking-widest">
                  {selectedDateFormatted}
                </span>
              )}
            </h3>
            <p className="text-xs text-zinc-500 font-mono mt-0.5">
              {isHourlyMode
                ? `Hourly temperature curve for ${selectedDateFormatted} (${`°${unit}`})`
                : `High vs. Low temperature forecast with point markers (${`°${unit}`}). Click point for hourly breakdown.`}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {isHourlyMode ? (
            <button
              type="button"
              id="back-to-7day-chart-btn"
              onClick={onResetTo7Day}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#DA7756] hover:bg-[#c86343] text-white text-xs font-mono font-bold uppercase tracking-widest transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to 7-Day View</span>
            </button>
          ) : (
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#DA7756] inline-block"></span>
                <span className="text-zinc-300">Max Temp</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-zinc-500 inline-block"></span>
                <span className="text-zinc-500">Min Temp</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="h-72 w-full pt-4 relative">
        {hourlyLoading && isHourlyMode && (
          <div className="absolute inset-0 bg-[#0A0A0A]/90 flex flex-col items-center justify-center z-10 border border-[#262626]">
            <Loader2 className="w-8 h-8 text-[#DA7756] animate-spin mb-2" />
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">Fetching telemetry...</span>
          </div>
        )}

        <ResponsiveContainer width="100%" height="100%">
          {isHourlyMode ? (
            /* HOURLY DRILL-DOWN CHART */
            <AreaChart data={hourlyChartData} margin={{ top: 20, right: 15, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="hourlyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#DA7756" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#DA7756" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#262626" />
              <XAxis
                dataKey="displayTime"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'monospace' }}
                interval={2}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#52525b', fontSize: 11, fontFamily: 'monospace' }}
                unit={`°`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const details = typeof data.code === 'number' ? getWeatherDetails(data.code) : null;
                    return (
                      <div className="bg-[#0A0A0A] text-[#F5F0E8] px-3.5 py-2.5 text-xs border border-[#262626] font-mono space-y-1">
                        <p className="font-bold text-[#DA7756] uppercase tracking-widest">{data.time} ({data.displayTime})</p>
                        <p className="text-zinc-300">
                          Temperature: <span className="font-bold text-[#F5F0E8]">{data.temp}°{unit}</span>
                        </p>
                        {data.humidity !== undefined && (
                          <p className="text-zinc-500">
                            Humidity: <span className="font-semibold text-zinc-300">{data.humidity}%</span>
                          </p>
                        )}
                        {details && (
                          <p className="text-zinc-400 flex items-center gap-1.5 mt-0.5 uppercase text-[10px]">
                            <details.icon className={`w-3.5 h-3.5 ${details.color}`} />
                            <span>{details.label}</span>
                          </p>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#DA7756"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#hourlyGradient)"
                dot={(props) => {
                  const { cx, cy, index } = props;
                  if (index % 3 === 0) {
                    return <circle key={`dot-${index}`} cx={cx} cy={cy} r={4} fill="#DA7756" stroke="#0A0A0A" strokeWidth={2} />;
                  }
                  return <circle key={`dot-${index}`} cx={cx} cy={cy} r={2} fill="#DA7756" opacity={0.6} />;
                }}
                activeDot={{ r: 6, fill: '#DA7756', stroke: '#F5F0E8', strokeWidth: 2 }}
                label={(props) => <CustomHourlyLabel {...props} unit={unit} />}
              />
            </AreaChart>
          ) : (
            /* 7-DAY TREND CHART */
            <AreaChart
              data={chartData7Day}
              margin={{ top: 20, right: 15, left: -20, bottom: 5 }}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload[0]) {
                  const targetDate = e.activePayload[0].payload.rawDate;
                  if (targetDate) onSelectDay(targetDate);
                }
              }}
            >
              <defs>
                <linearGradient id="maxGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#DA7756" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#DA7756" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="minGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#52525b" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#52525b" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#262626" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'monospace' }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#52525b', fontSize: 11, fontFamily: 'monospace' }}
                unit={`°`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#0A0A0A] text-[#F5F0E8] px-3.5 py-2.5 text-xs border border-[#262626] font-mono">
                        <p className="font-semibold text-zinc-300 mb-1 uppercase">{data.day} ({data.fullDate})</p>
                        <div className="space-y-1">
                          <p className="text-[#DA7756] font-medium">Max Temp: <span className="font-bold text-[#F5F0E8]">{data.max}°{unit}</span></p>
                          <p className="text-zinc-500 font-medium">Min Temp: <span className="font-bold text-[#F5F0E8]">{data.min}°{unit}</span></p>
                          <p className="text-[10px] text-[#DA7756] font-semibold pt-1 border-t border-[#262626] uppercase">
                            Click point to view hourly breakdown →
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="max"
                stroke="#DA7756"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#maxGradient)"
                dot={renderMaxDot}
                activeDot={renderActiveMaxDot}
                label={(props) => <CustomMaxLabel {...props} unit={unit} onSelectDay={onSelectDay} />}
              />
              <Area
                type="monotone"
                dataKey="min"
                stroke="#71717a"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#minGradient)"
                dot={renderMinDot}
                activeDot={renderActiveMinDot}
                label={(props) => <CustomMinLabel {...props} unit={unit} onSelectDay={onSelectDay} />}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};


