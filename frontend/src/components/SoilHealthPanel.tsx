import React from 'react';
import type { SoilTelemetry } from '../types';

interface SoilHealthPanelProps {
  telemetry: SoilTelemetry;
  plotName: string;
}

export const SoilHealthPanel: React.FC<SoilHealthPanelProps> = ({ telemetry, plotName }) => {
  // Helper badges
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'optimal':
      case 'balanced':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Optimal</span>;
      case 'low':
      case 'deficient':
      case 'acidic':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Warning</span>;
      case 'critical':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse">Critical</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/20">{status}</span>;
    }
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl hover:border-slate-700/80 transition-all">
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <h2 className="text-lg font-bold text-slate-100">IoT Soil Telemetry</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Node: <code className="text-emerald-400 font-mono bg-slate-950 px-1.5 py-0.5 rounded">{telemetry.sensorId}</code> • {plotName}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">Updated: {telemetry.lastUpdated}</span>
          {getStatusBadge(telemetry.moistureStatus)}
        </div>
      </div>

      {/* Grid of Telemetry Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Metric 1: Soil Moisture */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/30 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Soil Moisture</span>
            <span className="text-cyan-400 font-mono">30-80% Target</span>
          </div>
          <div className="flex items-baseline justify-between my-1">
            <span className="text-3xl font-extrabold text-white tracking-tight">{telemetry.moisturePct}%</span>
            {getStatusBadge(telemetry.moistureStatus)}
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                telemetry.moistureStatus === 'critical'
                  ? 'bg-rose-500'
                  : telemetry.moistureStatus === 'low'
                  ? 'bg-amber-400'
                  : 'bg-cyan-400'
              }`}
              style={{ width: `${Math.min(telemetry.moisturePct, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 2: pH Level */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/30 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Soil pH Level</span>
            <span className="text-purple-400 font-mono">6.0 - 7.2 Optimal</span>
          </div>
          <div className="flex items-baseline justify-between my-1">
            <span className="text-3xl font-extrabold text-white tracking-tight">{telemetry.phLevel}</span>
            {getStatusBadge(telemetry.phStatus)}
          </div>
          {/* pH Indicator Bar */}
          <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden flex">
            <div className="h-full bg-amber-500" style={{ width: '30%' }} title="Acidic (<6.0)"></div>
            <div className="h-full bg-emerald-400" style={{ width: '40%' }} title="Optimal (6.0-7.2)"></div>
            <div className="h-full bg-indigo-500" style={{ width: '30%' }} title="Alkaline (>7.2)"></div>
          </div>
        </div>

        {/* Metric 3: Soil Temperature */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/30 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Soil Temperature</span>
            <span className="text-amber-400 font-mono">Root Zone</span>
          </div>
          <div className="flex items-baseline justify-between my-1">
            <span className="text-3xl font-extrabold text-white tracking-tight">{telemetry.soilTempC}°C</span>
            <span className="text-xs text-slate-400 font-mono">73.0°F</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-400"
              style={{ width: `${Math.min((telemetry.soilTempC / 40) * 100, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 4: NPK Health Rating */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/30 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Nutrient Ratio (NPK)</span>
            <span className="text-emerald-400 font-mono">Soil Chemistry</span>
          </div>
          <div className="flex items-baseline justify-between my-1">
            <span className="text-xl font-bold text-slate-200">
              <span className="text-blue-400">{telemetry.nitrogenMg}</span> /{' '}
              <span className="text-emerald-400">{telemetry.phosphorusMg}</span> /{' '}
              <span className="text-amber-400">{telemetry.potassiumMg}</span>
            </span>
            {getStatusBadge(telemetry.npkStatus)}
          </div>
          <p className="text-[10px] text-slate-500 mt-2">N - P - K values measured in mg/kg soil sample.</p>
        </div>
      </div>

      {/* Detailed NPK Breakdown */}
      <div className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Macronutrient Concentration Analysis
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Nitrogen */}
          <div className="p-3 rounded-lg bg-blue-950/20 border border-blue-900/30">
            <div className="flex justify-between text-blue-300 font-medium mb-1">
              <span>Nitrogen (N)</span>
              <span>{telemetry.nitrogenMg} mg/kg</span>
            </div>
            <p className="text-[11px] text-slate-400">Essential for foliage growth & chlorophyll synthesis.</p>
          </div>
          {/* Phosphorus */}
          <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/30">
            <div className="flex justify-between text-emerald-300 font-medium mb-1">
              <span>Phosphorus (P)</span>
              <span>{telemetry.phosphorusMg} mg/kg</span>
            </div>
            <p className="text-[11px] text-slate-400">Drives root establishment & flowering maturity.</p>
          </div>
          {/* Potassium */}
          <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-900/30">
            <div className="flex justify-between text-amber-300 font-medium mb-1">
              <span>Potassium (K)</span>
              <span>{telemetry.potassiumMg} mg/kg</span>
            </div>
            <p className="text-[11px] text-slate-400">Regulates water uptake & pathogen resistance.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
