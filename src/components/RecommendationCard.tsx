import React from 'react';
import { getPlanningRecommendation } from '../utils/weatherUtils';
import { Compass, Sparkles, CheckCircle2 } from 'lucide-react';

interface RecommendationCardProps {
  weatherCode: number;
  maxTemp: number;
  minTemp: number;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  weatherCode,
  maxTemp,
  minTemp,
}) => {
  const recommendation = getPlanningRecommendation(weatherCode, maxTemp, minTemp);

  return (
    <div
      id="planning-recommendation-card"
      className="bg-[#0A0A0A] text-[#F5F0E8] p-6 border border-[#262626] flex flex-col justify-between relative"
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#DA7756]" />

      <div>
        <div className="flex items-center justify-between mb-4 pt-1">
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-widest text-[#DA7756] uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Planning Intel</span>
          </div>

          <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-[#DA7756] text-white px-2 py-0.5">
            {recommendation.badge}
          </span>
        </div>

        <h3 className="text-xl font-bold font-clash text-[#F5F0E8] mb-2 flex items-center gap-2">
          <Compass className="w-5 h-5 text-[#DA7756]" />
          {recommendation.headline}
        </h3>

        <p className="text-xs text-zinc-400 leading-relaxed font-normal">
          {recommendation.tip}
        </p>
      </div>

      <div className="mt-6 pt-3 border-t border-[#262626] flex items-center text-[10px] font-mono text-zinc-500 gap-1.5 uppercase tracking-widest">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#DA7756]" />
        <span>Live Open-Meteo 7-day model</span>
      </div>
    </div>
  );
};

