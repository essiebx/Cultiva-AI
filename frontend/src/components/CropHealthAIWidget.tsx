import React, { useState } from 'react';
import type { CropDiagnostic } from '../types';

interface CropHealthAIWidgetProps {
  diagnostics: CropDiagnostic[];
  cropType: string;
  plotName: string;
}

export const CropHealthAIWidget: React.FC<CropHealthAIWidgetProps> = ({
  diagnostics,
  cropType,
  plotName,
}) => {
  const [activeTab, setActiveTab] = useState<'history' | 'scan'>('history');
  const [isScanning, setIsScanning] = useState(false);
  const [newDiagnosis, setNewDiagnosis] = useState<CropDiagnostic | null>(null);

  // Simulated AI Image Analysis
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const imgData = reader.result as string;
      runAiDiagnosis(imgData);
    };
    reader.readAsDataURL(file);
  };

  const runAiDiagnosis = (imgUrl: string) => {
    setIsScanning(true);
    setNewDiagnosis(null);

    // Simulate ML model inference latency (1.8 seconds)
    setTimeout(() => {
      setIsScanning(false);
      setNewDiagnosis({
        id: `diag-live-${Date.now()}`,
        plotId: 'plot-1',
        cropType: cropType,
        imageUrl: imgUrl,
        diagnosisName: 'Early Blight (Alternaria solani)',
        confidenceScore: 0.963,
        severity: 'moderate',
        detectedSymptoms: [
          'Concentric ring patterns ("target spot") on lower leaves',
          'Yellow halo around necrotic lesions',
          'Incipient petiole girdling',
        ],
        remedySteps: [
          'Apply Chlorothalonil or Copper-based bio-fungicide every 7-10 days.',
          'Remove and burn heavily infected lower foliage to reduce inoculum.',
          'Avoid overhead sprinkler irrigation; drip irrigate to keep foliage dry.',
        ],
        preventativeMeasures: [
          'Practice 3-year crop rotation with non-solanaceous crops.',
          'Maintain adequate plant spacing for canopy airflow.',
        ],
        scannedAt: 'Just now',
      });
    }, 1800);
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'healthy':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Healthy</span>;
      case 'low':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">Low Risk</span>;
      case 'moderate':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Moderate Severity</span>;
      case 'severe':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse">Severe Threat</span>;
      default:
        return null;
    }
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl hover:border-slate-700/80 transition-all">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 font-mono text-xs">AI/ML</span>
            <h2 className="text-lg font-bold text-slate-100">Crop Health Diagnostic Vision</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Computer Vision leaf disease detection & pathogen identification for {plotName}
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-medium">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'history' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Diagnostic History
          </button>
          <button
            onClick={() => setActiveTab('scan')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'scan' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            + Run AI Scan
          </button>
        </div>
      </div>

      {/* Tab Content 1: AI Scan Upload / Simulation */}
      {activeTab === 'scan' && (
        <div className="space-y-6">
          <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500/50 rounded-xl p-8 text-center transition-colors bg-slate-950/40">
            <input
              type="file"
              accept="image/*"
              id="leaf-upload"
              onChange={handleImageUpload}
              className="hidden"
            />
            <label htmlFor="leaf-upload" className="cursor-pointer block">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-2xl border border-indigo-500/20">
                📷
              </div>
              <p className="text-sm font-semibold text-slate-200">
                Upload or capture crop leaf photo
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Drag & drop image or click to browse. Supports JPG, PNG, WEBP.
              </p>
            </label>
          </div>

          {/* Scanning animation */}
          {isScanning && (
            <div className="bg-slate-950 p-6 rounded-xl border border-indigo-500/30 text-center space-y-3">
              <div className="inline-block w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-semibold text-indigo-300">
                AI Vision Model analyzing leaf features...
              </p>
              <p className="text-xs text-slate-400">
                Extracting lesion contours, leaf necrosis, and cellular spot patterns
              </p>
            </div>
          )}

          {/* Newly Diagnostic Result */}
          {newDiagnosis && !isScanning && (
            <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {newDiagnosis.imageUrl && (
                    <img
                      src={newDiagnosis.imageUrl}
                      alt="Scanned crop leaf"
                      className="w-20 h-20 object-cover rounded-lg border border-slate-800"
                    />
                  )}
                  <div>
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded">
                      Scan Complete • {(newDiagnosis.confidenceScore * 100).toFixed(1)}% Confidence
                    </span>
                    <h3 className="text-base font-bold text-slate-100 mt-1">
                      {newDiagnosis.diagnosisName}
                    </h3>
                    <p className="text-xs text-slate-400">Crop: {newDiagnosis.cropType}</p>
                  </div>
                </div>
                {getSeverityBadge(newDiagnosis.severity)}
              </div>

              {/* Symptoms */}
              <div className="text-xs space-y-1 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                <p className="font-semibold text-slate-300">Detected Computer Vision Symptoms:</p>
                <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                  {newDiagnosis.detectedSymptoms.map((symptom, i) => (
                    <li key={i}>{symptom}</li>
                  ))}
                </ul>
              </div>

              {/* Action Plan */}
              <div className="text-xs space-y-2">
                <p className="font-semibold text-indigo-300 flex items-center gap-1.5">
                  <span>💡</span> Recommended Treatment Plan:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {newDiagnosis.remedySteps.map((step, i) => (
                    <div key={i} className="bg-indigo-950/20 border border-indigo-900/40 p-2.5 rounded-lg text-slate-300">
                      <span className="font-bold text-indigo-400 mr-1.5">Step {i + 1}:</span>
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Content 2: History */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {diagnostics.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No diagnostic scans recorded for this plot yet.</p>
          ) : (
            diagnostics.map((diag) => (
              <div
                key={diag.id}
                className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-4">
                    <img
                      src={diag.imageUrl}
                      alt={diag.diagnosisName}
                      className="w-16 h-16 object-cover rounded-lg border border-slate-800"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded">
                          {(diag.confidenceScore * 100).toFixed(1)}% AI Confidence
                        </span>
                        <span className="text-[11px] text-slate-500">{diag.scannedAt}</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-200 mt-1">{diag.diagnosisName}</h3>
                    </div>
                  </div>
                  {getSeverityBadge(diag.severity)}
                </div>

                {/* Detected Symptoms */}
                <div className="text-xs mb-3">
                  <span className="font-semibold text-slate-400">Key Symptoms Identified:</span>
                  <ul className="list-disc list-inside text-slate-400 mt-1 space-y-0.5">
                    {diag.detectedSymptoms.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                {/* Treatment Recommendations */}
                <div className="text-xs bg-slate-900/60 border border-slate-800 p-3 rounded-lg">
                  <span className="font-semibold text-emerald-400">Action Plan & Remedies:</span>
                  <ol className="list-decimal list-inside text-slate-300 mt-1 space-y-1">
                    {diag.remedySteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
