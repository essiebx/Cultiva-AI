export interface Plot {
  id: string;
  name: string;
  cropType: string;
  growthStage: string;
  areaAcres: number;
  locationName: string;
  coordinates: [number, number][]; // Polygon coordinates
  centroid: { lat: number; lng: number };
}

export interface SoilTelemetry {
  plotId: string;
  sensorId: string;
  moisturePct: number;      // e.g. 42%
  moistureStatus: 'optimal' | 'low' | 'high' | 'critical';
  phLevel: number;          // e.g. 6.5
  phStatus: 'optimal' | 'acidic' | 'alkaline';
  nitrogenMg: number;       // mg/kg
  phosphorusMg: number;     // mg/kg
  potassiumMg: number;      // mg/kg
  npkStatus: 'balanced' | 'deficient' | 'surplus';
  soilTempC: number;        // °C
  lastUpdated: string;
}

export interface CropDiagnostic {
  id: string;
  plotId: string;
  cropType: string;
  imageUrl: string;
  diagnosisName: string;
  confidenceScore: number;  // 0 - 1
  severity: 'healthy' | 'low' | 'moderate' | 'severe';
  detectedSymptoms: string[];
  remedySteps: string[];
  preventativeMeasures: string[];
  scannedAt: string;
}

export interface WeatherDay {
  date: string;
  dayName: string;
  tempMin: number;
  tempMax: number;
  precipitationMm: number;
  humidityPct: number;
  windSpeedMs: number;
  condition: 'clear' | 'rain' | 'cloudy' | 'storm' | 'heatwave';
}

export interface WeatherAlert {
  id: string;
  plotId: string;
  type: 'heat_stress' | 'frost_risk' | 'drought' | 'pest_risk' | 'soil_moisture';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  triggeredAt: string;
}
