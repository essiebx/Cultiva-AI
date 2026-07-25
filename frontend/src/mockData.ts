import type { Plot, SoilTelemetry, CropDiagnostic, WeatherDay, WeatherAlert } from './types';

export const MOCK_PLOTS: Plot[] = [
  {
    id: 'plot-1',
    name: 'North Maize Block A',
    cropType: 'Maize',
    growthStage: 'Vegetative (V6)',
    areaAcres: 4.5,
    locationName: 'Nyeri Highlands, Kenya',
    coordinates: [
      [-0.4167, 36.9500],
      [-0.4150, 36.9520],
      [-0.4180, 36.9540],
      [-0.4190, 36.9510],
    ],
    centroid: { lat: -0.4172, lng: 36.9517 },
  },
  {
    id: 'plot-2',
    name: 'South Greenhouse Tomato Plot',
    cropType: 'Tomato (F1 Hybrid)',
    growthStage: 'Flowering & Fruit Set',
    areaAcres: 2.1,
    locationName: 'Naivasha Basin, Kenya',
    coordinates: [
      [-0.7167, 36.4333],
      [-0.7150, 36.4350],
      [-0.7180, 36.4370],
      [-0.7190, 36.4340],
    ],
    centroid: { lat: -0.7172, lng: 36.4348 },
  },
  {
    id: 'plot-3',
    name: 'East Wheat Field #3',
    cropType: 'Wheat',
    growthStage: 'Grain Fill',
    areaAcres: 12.0,
    locationName: 'Narok County, Kenya',
    coordinates: [
      [-1.0833, 35.8667],
      [-1.0800, 35.8700],
      [-1.0870, 35.8730],
      [-1.0890, 35.8680],
    ],
    centroid: { lat: -1.0848, lng: 35.8694 },
  },
];

export const MOCK_TELEMETRY: Record<string, SoilTelemetry> = {
  'plot-1': {
    plotId: 'plot-1',
    sensorId: 'IOT-SOIL-NODE-894',
    moisturePct: 34.2,
    moistureStatus: 'low',
    phLevel: 6.4,
    phStatus: 'optimal',
    nitrogenMg: 42.0,
    phosphorusMg: 18.5,
    potassiumMg: 165.0,
    npkStatus: 'deficient',
    soilTempC: 22.8,
    lastUpdated: '10 mins ago',
  },
  'plot-2': {
    plotId: 'plot-2',
    sensorId: 'IOT-GH-NODE-201',
    moisturePct: 68.5,
    moistureStatus: 'optimal',
    phLevel: 6.8,
    phStatus: 'optimal',
    nitrogenMg: 78.0,
    phosphorusMg: 34.0,
    potassiumMg: 210.0,
    npkStatus: 'balanced',
    soilTempC: 24.2,
    lastUpdated: '2 mins ago',
  },
  'plot-3': {
    plotId: 'plot-3',
    sensorId: 'IOT-SOIL-NODE-512',
    moisturePct: 19.8,
    moistureStatus: 'critical',
    phLevel: 5.9,
    phStatus: 'acidic',
    nitrogenMg: 31.0,
    phosphorusMg: 12.0,
    potassiumMg: 130.0,
    npkStatus: 'deficient',
    soilTempC: 27.4,
    lastUpdated: '15 mins ago',
  },
};

export const MOCK_DIAGNOSTICS: Record<string, CropDiagnostic[]> = {
  'plot-1': [
    {
      id: 'diag-101',
      plotId: 'plot-1',
      cropType: 'Maize',
      imageUrl: 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=600&q=80',
      diagnosisName: 'Northern Corn Leaf Blight (Exserohilum turcicum)',
      confidenceScore: 0.948,
      severity: 'moderate',
      detectedSymptoms: [
        'Elliptical grayish-green lesions on middle leaves',
        'Necrotic leaf tissue along margins',
        'Early sporulation in center of spots',
      ],
      remedySteps: [
        'Apply systemic fungicide (Azoxystrobin + Difenoconazole) at 200ml/ha.',
        'Prune and safely burn infected lower canopy leaves to halt spore dissemination.',
        'Adjust sprinkler irrigation timing to morning hours to allow leaf drying before nightfall.',
      ],
      preventativeMeasures: [
        'Rotate with non-host legume crops (e.g. Soybeans/Beans) next season.',
        'Select leaf blight-resistant hybrid seed varieties (e.g., DH04).',
      ],
      scannedAt: 'Today at 08:30 AM',
    },
  ],
  'plot-2': [
    {
      id: 'diag-102',
      plotId: 'plot-2',
      cropType: 'Tomato',
      imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19657?auto=format&fit=crop&w=600&q=80',
      diagnosisName: 'Healthy Crop — High Vigour',
      confidenceScore: 0.982,
      severity: 'healthy',
      detectedSymptoms: [
        'Vibrant chlorophyll density across upper & lower canopy',
        'Sturdy stem thickness with zero leaf curling or chlorosis',
        'Optimal blossom retention',
      ],
      remedySteps: [
        'Maintain current fertigation schedule (EC 2.2 mS/cm).',
        'Ensure continuous ventilation inside greenhouse enclosure.',
      ],
      preventativeMeasures: [
        'Inspect yellow sticky traps weekly for early whitefly detection.',
      ],
      scannedAt: 'Yesterday at 04:15 PM',
    },
  ],
  'plot-3': [
    {
      id: 'diag-103',
      plotId: 'plot-3',
      cropType: 'Wheat',
      imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
      diagnosisName: 'Severe Moisture Stress & Nitrogen Deficiency',
      confidenceScore: 0.912,
      severity: 'severe',
      detectedSymptoms: [
        'Widespread leaf tip firing and yellowing (chlorosis)',
        'Premature spikelet senescence',
        'Stunted stem elongation',
      ],
      remedySteps: [
        'Emergency top-dressing: Apply Calcium Ammonium Nitrate (CAN) at 50kg/acre.',
        'Schedule immediate 25mm overhead sprinkler irrigation cycle.',
      ],
      preventativeMeasures: [
        'Install soil moisture sensors at 30cm root depth for real-time alerts.',
      ],
      scannedAt: 'Today at 07:10 AM',
    },
  ],
};

export const MOCK_WEATHER_5DAY: WeatherDay[] = [
  { date: '2026-07-26', dayName: 'Today', tempMin: 14.5, tempMax: 28.2, precipitationMm: 0.0, humidityPct: 54, windSpeedMs: 3.2, condition: 'clear' },
  { date: '2026-07-27', dayName: 'Mon', tempMin: 15.0, tempMax: 31.5, precipitationMm: 0.0, humidityPct: 48, windSpeedMs: 4.1, condition: 'heatwave' },
  { date: '2026-07-28', dayName: 'Tue', tempMin: 16.2, tempMax: 29.0, precipitationMm: 12.4, humidityPct: 78, windSpeedMs: 5.5, condition: 'rain' },
  { date: '2026-07-29', dayName: 'Wed', tempMin: 13.8, tempMax: 25.4, precipitationMm: 4.2, humidityPct: 65, windSpeedMs: 2.8, condition: 'cloudy' },
  { date: '2026-07-30', dayName: 'Thu', tempMin: 14.0, tempMax: 26.8, precipitationMm: 0.0, humidityPct: 58, windSpeedMs: 3.0, condition: 'clear' },
];

export const MOCK_ALERTS: WeatherAlert[] = [
  {
    id: 'alt-1',
    plotId: 'plot-1',
    type: 'heat_stress',
    severity: 'high',
    title: 'Heatwave Alert (+31.5°C)',
    message: 'Forecast max temp exceeds maize vegetative threshold (27°C) on Mon 27 Jul. Pre-irrigate to protect root zone.',
    triggeredAt: '1 hour ago',
  },
  {
    id: 'alt-2',
    plotId: 'plot-3',
    type: 'soil_moisture',
    severity: 'critical',
    title: 'Critical Drought Deficit (19.8%)',
    message: 'IoT sensor NODE-512 detected root zone moisture below 20%. Grain fill yield at severe risk.',
    triggeredAt: '15 mins ago',
  },
];
