import { 
  Sun, 
  Cloud, 
  CloudSun, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  Wind,
  LucideIcon
} from 'lucide-react';
import { TempUnit, AirQualityData } from '../types';

export interface WeatherCodeDetails {
  label: string;
  icon: LucideIcon;
  color: string;
  bgGradient: string;
}

export function getWeatherDetails(code: number): WeatherCodeDetails {
  switch (code) {
    case 0:
      return {
        label: 'Clear Sky',
        icon: Sun,
        color: 'text-amber-400',
        bgGradient: 'from-amber-500/20 to-orange-500/10',
      };
    case 1:
      return {
        label: 'Mainly Clear',
        icon: CloudSun,
        color: 'text-amber-300',
        bgGradient: 'from-amber-400/20 to-sky-500/10',
      };
    case 2:
      return {
        label: 'Partly Cloudy',
        icon: CloudSun,
        color: 'text-sky-300',
        bgGradient: 'from-sky-400/20 to-blue-500/10',
      };
    case 3:
      return {
        label: 'Overcast',
        icon: Cloud,
        color: 'text-slate-300',
        bgGradient: 'from-slate-400/20 to-gray-600/10',
      };
    case 45:
    case 48:
      return {
        label: 'Foggy',
        icon: CloudFog,
        color: 'text-slate-300',
        bgGradient: 'from-slate-300/20 to-slate-500/10',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Drizzle',
        icon: CloudDrizzle,
        color: 'text-cyan-300',
        bgGradient: 'from-cyan-400/20 to-blue-500/10',
      };
    case 56:
    case 57:
      return {
        label: 'Freezing Drizzle',
        icon: CloudDrizzle,
        color: 'text-teal-300',
        bgGradient: 'from-teal-300/20 to-blue-600/10',
      };
    case 61:
    case 63:
    case 65:
      return {
        label: 'Rain',
        icon: CloudRain,
        color: 'text-blue-400',
        bgGradient: 'from-blue-500/20 to-indigo-600/10',
      };
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        icon: CloudRain,
        color: 'text-indigo-300',
        bgGradient: 'from-indigo-400/20 to-cyan-600/10',
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label: 'Snowfall',
        icon: CloudSnow,
        color: 'text-indigo-200',
        bgGradient: 'from-indigo-200/20 to-sky-400/10',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Rain Showers',
        icon: CloudRain,
        color: 'text-blue-400',
        bgGradient: 'from-blue-600/20 to-cyan-500/10',
      };
    case 85:
    case 86:
      return {
        label: 'Snow Showers',
        icon: CloudSnow,
        color: 'text-blue-300',
        bgGradient: 'from-blue-300/20 to-slate-400/10',
      };
    case 95:
    case 96:
    case 99:
      return {
        label: 'Thunderstorm',
        icon: CloudLightning,
        color: 'text-purple-400',
        bgGradient: 'from-purple-500/20 to-indigo-700/10',
      };
    default:
      return {
        label: 'Windy / Mixed',
        icon: Wind,
        color: 'text-slate-300',
        bgGradient: 'from-slate-400/20 to-blue-500/10',
      };
  }
}

export function formatTemp(celsius: number, unit: TempUnit): string {
  if (unit === 'F') {
    const fahrenheit = (celsius * 9) / 5 + 32;
    return `${Math.round(fahrenheit)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function convertValue(celsius: number, unit: TempUnit): number {
  if (unit === 'F') {
    return Math.round(((celsius * 9) / 5 + 32) * 10) / 10;
  }
  return Math.round(celsius * 10) / 10;
}

export function formatSunTime(isoString?: string): string {
  if (!isoString) return '--:--';
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return '--:--';
  }
}

export function getUvIndexLevel(uv: number): string {
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  if (uv <= 10) return 'Very High';
  return 'Extreme';
}

export function parseAirQuality(aqi: number): AirQualityData {
  if (aqi <= 50) {
    return {
      aqi,
      label: 'Good',
      colorClass: 'text-emerald-400',
      bgClass: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    };
  }
  if (aqi <= 100) {
    return {
      aqi,
      label: 'Moderate',
      colorClass: 'text-amber-400',
      bgClass: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
    };
  }
  if (aqi <= 150) {
    return {
      aqi,
      label: 'Sensitive Groups',
      colorClass: 'text-orange-400',
      bgClass: 'bg-orange-500/10 border-orange-500/30 text-orange-300',
    };
  }
  if (aqi <= 200) {
    return {
      aqi,
      label: 'Unhealthy',
      colorClass: 'text-rose-400',
      bgClass: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
    };
  }
  if (aqi <= 300) {
    return {
      aqi,
      label: 'Very Unhealthy',
      colorClass: 'text-purple-400',
      bgClass: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
    };
  }
  return {
    aqi,
    label: 'Hazardous',
    colorClass: 'text-red-500',
    bgClass: 'bg-red-950/40 border-red-500/30 text-red-400',
  };
}

export function getPlanningRecommendation(code: number, maxTemp: number, minTemp: number): {
  headline: string;
  tip: string;
  badge: string;
} {
  if (code >= 95) {
    return {
      headline: 'Thunderstorms expected',
      tip: 'Severe weather alert. Keep indoor plans, charge electronic devices, and stay safe.',
      badge: 'Indoor Caution',
    };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      headline: 'Rainy conditions ahead',
      tip: 'Remember to carry an umbrella and wear waterproof footwear if heading out.',
      badge: 'Carry Umbrella',
    };
  }
  if (code >= 71 && code <= 86) {
    return {
      headline: 'Snowy conditions',
      tip: 'Dress in thermal layers, drive carefully, and enjoy hot drinks indoors.',
      badge: 'Cold Weather Gear',
    };
  }
  if (maxTemp >= 32) {
    return {
      headline: 'Hot & intense sunshine',
      tip: 'Stay well hydrated, apply SPF sunscreen, and schedule strenuous activities early in the morning.',
      badge: 'Stay Hydrated',
    };
  }
  if (minTemp <= 5) {
    return {
      headline: 'Chilly temperatures',
      tip: 'Wear a thick coat or jacket when stepping outside today.',
      badge: 'Bundle Up',
    };
  }
  if (code <= 3) {
    return {
      headline: 'Great day for outdoor plans',
      tip: 'Favorable conditions for walking, outdoor workouts, or dining outside.',
      badge: 'Outdoor Ideal',
    };
  }
  return {
    headline: 'Mild weather conditions',
    tip: 'Comfortable day overall. Perfect for regular daily errands and light outings.',
    badge: 'Good Conditions',
  };
}

