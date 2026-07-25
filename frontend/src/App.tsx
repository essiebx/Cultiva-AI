import { useState } from 'react';
import { MOCK_PLOTS, MOCK_TELEMETRY, MOCK_DIAGNOSTICS, MOCK_WEATHER_5DAY, MOCK_ALERTS } from './mockData';
import { SoilHealthPanel } from './components/SoilHealthPanel';
import { CropHealthAIWidget } from './components/CropHealthAIWidget';

export default function App() {
  const [selectedPlotId, setSelectedPlotId] = useState<string>('plot-1');

  const selectedPlot = MOCK_PLOTS.find((p) => p.id === selectedPlotId) || MOCK_PLOTS[0];
  const currentTelemetry = MOCK_TELEMETRY[selectedPlotId] || MOCK_TELEMETRY['plot-1'];
  const currentDiagnostics = MOCK_DIAGNOSTICS[selectedPlotId] || [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-lg border-b border-slate-800/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-emerald-500/20">
              🌱
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
                Cultiva-AI <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">GeoCrops-Core v1.0</span>
              </h1>
              <p className="text-xs text-slate-400">Hyper-Local Spatial Intelligence • IoT Telemetry • AI Crop Diagnostics</p>
            </div>
          </div>

          {/* Quick System Indicators */}
          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-300">PostGIS Engine: Active</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span className="text-slate-300">IoT Mesh: 3 Nodes Connected</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Plot Selector Section */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-100 tracking-tight">Farm Plots & Land Boundaries</h2>
              <p className="text-xs text-slate-400">Select a registered plot polygon to view real-time soil telemetry & AI diagnosis</p>
            </div>
            <button className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-lg shadow-emerald-500/20 flex items-center gap-2">
              <span>+ Register New Plot (GeoJSON)</span>
            </button>
          </div>

          {/* Plot Switcher Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MOCK_PLOTS.map((plot) => {
              const isSelected = plot.id === selectedPlotId;
              return (
                <button
                  key={plot.id}
                  onClick={() => setSelectedPlotId(plot.id)}
                  className={`text-left p-5 rounded-2xl border transition-all duration-200 ${
                    isSelected
                      ? 'bg-slate-900 border-emerald-500 shadow-xl ring-1 ring-emerald-500/50'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/20">
                      {plot.cropType}
                    </span>
                    <span className="text-xs text-slate-400">{plot.areaAcres} Acres</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-100">{plot.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                    <span>📍</span> {plot.locationName}
                  </p>
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <span>Stage: <strong className="text-slate-200">{plot.growthStage}</strong></span>
                    <span className="font-mono text-[10px] text-slate-500">Centroid: {plot.centroid.lat.toFixed(2)}, {plot.centroid.lng.toFixed(2)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Plot Focus Section */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Active Plot Focus</span>
            <h2 className="text-xl font-bold text-white">{selectedPlot.name} ({selectedPlot.cropType})</h2>
            <p className="text-xs text-slate-400">
              Location: {selectedPlot.locationName} • Registered Growth Stage: <span className="text-emerald-400 font-semibold">{selectedPlot.growthStage}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">Boundary Polygon Check:</span>
            <span className="px-3 py-1 text-xs font-mono rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">ST_IsValid: TRUE</span>
          </div>
        </div>

        {/* Weather Forecast & Active Alerts Section */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 5-Day Weather Forecast */}
          <div className="lg:col-span-2 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <span>🌤️</span> 5-Day Hyper-Local Meteorological Forecast
                </h3>
                <p className="text-xs text-slate-400">Fetched for centroid ({selectedPlot.centroid.lat}, {selectedPlot.centroid.lng})</p>
              </div>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 px-2 py-1 rounded">OpenWeather API • 30m Cache</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {MOCK_WEATHER_5DAY.map((day) => (
                <div key={day.date} className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 text-center space-y-1.5 hover:border-slate-700 transition-colors">
                  <p className="text-xs font-bold text-slate-300">{day.dayName}</p>
                  <p className="text-[10px] text-slate-500">{day.date}</p>
                  <div className="text-2xl py-1">
                    {day.condition === 'clear' && '☀️'}
                    {day.condition === 'heatwave' && '🔥'}
                    {day.condition === 'rain' && '🌧️'}
                    {day.condition === 'cloudy' && '⛅'}
                  </div>
                  <div className="text-xs font-bold text-slate-200">
                    <span className="text-rose-400">{day.tempMax}°</span> / <span className="text-cyan-400">{day.tempMin}°C</span>
                  </div>
                  <p className="text-[10px] text-slate-400">💧 {day.humidityPct}% • 🌧️ {day.precipitationMm}mm</p>
                </div>
              ))}
            </div>
          </div>

          {/* Active Risk Alerts */}
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="pb-2 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <span>🚨</span> Real-Time Risk Alerts
              </h3>
              <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">2 Active</span>
            </div>

            <div className="space-y-3">
              {MOCK_ALERTS.map((alert) => (
                <div key={alert.id} className="p-3.5 rounded-xl bg-slate-950/80 border border-rose-500/30 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-400">{alert.title}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{alert.triggeredAt}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{alert.message}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Component 1: IoT Soil Health Telemetry */}
        <SoilHealthPanel telemetry={currentTelemetry} plotName={selectedPlot.name} />

        {/* Component 2: AI/ML Crop Health Computer Vision Diagnostics */}
        <CropHealthAIWidget diagnostics={currentDiagnostics} cropType={selectedPlot.cropType} plotName={selectedPlot.name} />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 px-6 text-center text-xs text-slate-500">
        <p>Cultiva-AI (GeoCrops-Core) • Production Agricultural Intelligence Platform</p>
        <p className="mt-1">PostGIS • Fastify • Prisma • React 19 • IoT Telemetry Engine • AI Vision Diagnostics</p>
      </footer>
    </div>
  );
}
