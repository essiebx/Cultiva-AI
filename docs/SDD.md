# System Design Document (SDD)

**Product:** Cultiva-AI (GeoCrops-Core)
**Version:** 1.0
**Status:** Draft
**Date:** 2026-07-26
**Owner:** Cultiva-AI Engineering Team

---

## 1. Purpose

This document describes the internal system design of Cultiva-AI: how components communicate, how data flows through the system, how the spatial advisory pipeline works end-to-end, and the design decisions underpinning these choices.

---

## 2. System Context

Cultiva-AI sits between:
- **Farmers / Developers** who consume data via the React SPA or REST API
- **External weather providers** (OpenWeatherMap, Open-Meteo, etc.) that supply meteorological data
- **PostgreSQL + PostGIS** as the single source of truth for spatial and application data

---

## 3. Component Design

### 3.1 Directory Structure

```
cultiva-ai/
├── backend/
│   ├── src/
│   │   ├── server.ts           # Fastify app entry point
│   │   ├── plugins/            # Fastify plugin registrations (auth, cors, swagger)
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── plots.routes.ts
│   │   │   └── advisor.routes.ts
│   │   ├── services/
│   │   │   ├── plot.service.ts
│   │   │   ├── advisor.service.ts
│   │   │   ├── weather/
│   │   │   │   ├── weather.interface.ts
│   │   │   │   ├── openweathermap.provider.ts
│   │   │   │   └── openmeteo.provider.ts
│   │   │   └── etl/
│   │   │       ├── etl.scheduler.ts
│   │   │       └── etl.runner.ts
│   │   ├── models/             # Prisma schema extensions and raw query helpers
│   │   ├── schemas/            # Zod validation schemas
│   │   └── generated/prisma/   # Prisma-generated client
│   ├── prisma/
│   │   └── schema.prisma
│   └── prisma.config.ts
│
├── frontend/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── Map/            # Leaflet map with plot polygon overlays
│   │   │   ├── PlotCard/       # Plot summary + advisory card
│   │   │   ├── AlertBanner/    # In-app alert notification
│   │   │   └── Auth/           # Login / Register forms
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── PlotDetail.tsx
│   │   │   └── Settings.tsx
│   │   ├── hooks/              # Custom React hooks (usePlots, useAdvisory)
│   │   ├── api/                # Typed API client (fetch wrappers)
│   │   └── store/              # Client state management
│   └── index.html
│
└── docs/                       # Project documentation
    ├── PRD.md
    ├── TRD.md
    ├── SDD.md
    ├── API.md
    └── CONTRIBUTING.md
```

---

## 4. Data Flow Diagrams

### 4.1 Plot Registration Flow

```
Client (React SPA)
    │
    │  POST /api/v1/plots  { GeoJSON Polygon, cropType, growthStage }
    ▼
Fastify Route Handler
    │
    ├─► Zod Schema Validation
    │       └─► 400 Bad Request on failure
    │
    ├─► JWT Auth Check
    │       └─► 401 Unauthorized on failure
    │
    └─► Plot Service
            │
            ├─► ST_IsValid(geometry) via Prisma.$queryRaw
            │       └─► 422 Unprocessable Entity on invalid geometry
            │
            ├─► ST_Centroid(geometry) computed
            │
            └─► INSERT INTO plots (id, user_id, name, boundary, centroid, ...)
                    │
                    └─► Return 201 Created with plot object
```

### 4.2 Advisory Fetch Flow

```
Client (React SPA)
    │
    │  GET /api/v1/advisor/:plotId
    ▼
Fastify Route Handler
    │
    ├─► JWT Auth + Ownership Check
    │
    └─► Advisor Service
            │
            ├─► Query WeatherCache WHERE plot_id = :plotId AND expires_at > now()
            │       ├─► Cache HIT → use cached WeatherPayload
            │       └─► Cache MISS → invoke WeatherProvider.fetchForecast(lat, lng)
            │                               └─► Normalize + write to weather_cache
            │
            ├─► Load CropThreshold for (cropType, growthStage)
            │
            ├─► Run AlertEngine.evaluate(forecast, threshold)
            │       └─► Generate Alert[] objects
            │
            └─► Return AdvisoryResponse { forecast, alerts, recommendations }
```

### 4.3 ETL Background Cycle

```
ETL Scheduler (cron every 30min)
    │
    └─► ETL Runner
            │
            ├─► SELECT id, centroid FROM plots WHERE deleted_at IS NULL
            │
            └─► For each plot:
                    │
                    ├─► Check cache validity
                    │
                    ├─► (If stale) WeatherProvider.fetchForecast(centroid.lat, centroid.lng)
                    │
                    ├─► Normalize to WeatherPayload
                    │
                    ├─► UPDATE weather_cache (upsert)
                    │
                    ├─► Run AlertEngine.evaluate()
                    │
                    └─► Dispatch notifications for new HIGH / CRITICAL alerts
```

### 4.4 IoT Soil Telemetry Ingestion Flow

```
IoT Hardware Node (LoRaWAN / Cellular / Gateway)
    │
    │  POST /api/v1/telemetry  { sensorId, plotId, moisturePct, phLevel, N, P, K, soilTempC }
    ▼
Fastify Telemetry Ingestion Handler
    │
    ├─► API Key / Sensor Auth Verification
    │
    ├─► Range & Sanity Check (e.g. Moisture 0-100%, pH 0-14)
    │
    └─► INSERT INTO soil_telemetry (id, plot_id, sensor_id, moisture_pct, ph_level, ...)
            │
            ├─► Evaluate Soil Threshold Engine (Check moisture < 20% or NPK imbalance)
            │
            └─► If threshold violated: Trigger Soil Alert -> Notify Farmer
```

### 4.5 AI/ML Crop Health Diagnostics Pipeline

```
Farmer / Mobile PWA / Drone Camera
    │
    │  POST /api/v1/diagnose  (Multipart / Base64 Leaf Image + plotId)
    ▼
Fastify Diagnostic API Route
    │
    ├─► JWT Auth Check
    │
    ├─► Storage Upload (S3 / Cloud Object Storage -> returns image_url)
    │
    └─► Computer Vision ML Inference Service (PyTorch / ONNX TensorRT Model)
            │
            ├─► ResNet-50 / EfficientNet Leaf Disease Classifier
            │       ├─► Predict Pathogen Class (e.g. Northern Corn Leaf Blight)
            │       ├─► Output Confidence Score (e.g. 96.3%)
            │       └─► Calculate Lesion Severity Area (%)
            │
            ├─► Cross-reference Agronomic Knowledge Base -> Fetch Remedy Protocol
            │
            └─► INSERT INTO crop_diagnostics (id, plot_id, image_url, diagnosis_name, confidence_score, remedy_steps)
                    │
                    └─► Return Diagnostic Object to Client
```

---

## 5. Key Design Decisions

### 5.1 PostGIS `GEOGRAPHY` vs `GEOMETRY`

**Decision:** Use `GEOGRAPHY(POLYGON, 4326)` instead of `GEOMETRY(POLYGON, 4326)`.

**Rationale:**
- `GEOGRAPHY` uses the WGS84 spheroid model, yielding accurate distance and area calculations in metres rather than degrees.
- Farm plots distributed across Africa and other regions benefit from accurate geodetic computation.
- `GEOGRAPHY` indexes (GiST) remain efficient for point-in-polygon and centroid queries.

**Trade-off:** Slightly slower than `GEOMETRY` for some operations, but correctness outweighs raw speed at this scale.

---

### 5.2 Prisma + PostGIS Integration Strategy

**Problem:** Prisma does not model PostGIS geometry columns natively.

**Solution:**
- Define the `boundary` column as `Unsupported("geography(POLYGON, 4326)")` in schema.prisma.
- Use `prisma.$queryRaw` tagged template literals for all spatial reads/writes.
- Wrap raw spatial queries in dedicated repository functions to maintain type safety and testability.

---

### 5.3 ETL Caching Strategy

**Decision:** Database-level caching in `weather_cache` table (not Redis in Phase 1).

**Rationale:**
- Eliminates an external dependency in the initial phase.
- Cache entries are per-plot, queryable by `expires_at`.
- For Phase 2 (multi-instance production), replace with Redis for distributed cache consistency.

**Cache TTL:** 30 minutes (configurable via `ETL_INTERVAL_MINUTES` env var).

---

### 5.4 Alert Deduplication

To avoid flooding users with repeat alerts for the same event:
- Alerts are keyed by `(plot_id, type, date)`.
- Before inserting a new alert, check if an un-acknowledged alert for the same key exists within a 24-hour window.
- If duplicate found, skip insertion.

---

## 6. Sequence Diagrams

### 6.1 User Login Sequence

```
User → POST /auth/login { email, password }
  → Fastify Route Handler
    → Validate request schema (Zod)
    → Query DB: SELECT * FROM users WHERE email = $1
    → bcrypt.compare(password, user.passwordHash)
    → If match: sign JWT (RS256, 24h expiry)
    → Return 200 { token, expiresIn: 86400 }
```

### 6.2 Alert Notification Delivery

```
ETL Runner
  → Alert generated (HIGH severity)
  → Check delivery_status: { email: null, webhook: null }
  → Enqueue email via SMTP provider
  → If webhook_url registered: POST to webhook_url with alert payload
  → UPDATE alert.delivery_status = { email: 'sent', webhook: 'delivered' }
```

---

## 7. Error Handling Strategy

| Error Class | HTTP Status | Handling |
|---|---|---|
| Validation failure (Zod) | 400 | Return field-level error details |
| Auth missing / expired | 401 | Generic "Unauthorized" message |
| Insufficient permissions | 403 | Generic "Forbidden" message |
| Resource not found | 404 | `{ error: "Plot not found" }` |
| Invalid geometry | 422 | `{ error: "GeoJSON polygon is not geometrically valid" }` |
| Weather provider error | 503 | Serve cached data if available; else `{ error: "Advisory temporarily unavailable" }` |
| DB connection failure | 500 | Log error; return generic 500; trigger alert |

All errors are returned as:
```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "boundary: Expected valid GeoJSON Polygon"
}
```

---

## 8. Scalability Considerations

| Concern | Current Design | Production Upgrade Path |
|---|---|---|
| **API instances** | Single container | Horizontal scaling behind load balancer; stateless JWT auth enables this |
| **Database connections** | Direct Prisma pool | PgBouncer connection pooler in front of PostgreSQL |
| **Weather cache** | PostgreSQL table | Redis / ElastiCache for sub-millisecond cache reads |
| **ETL process** | Embedded cron | Separate containerized ETL worker; scale independently |
| **Notifications** | Synchronous in ETL | Message queue (BullMQ / SQS) for async delivery |

---

## 9. Dependency Graph

```
frontend (React + Vite)
    └── backend REST API (Fastify)
            ├── PostgreSQL + PostGIS
            ├── Weather Provider API (external)
            └── SMTP Provider (external, Phase 2)
```

---

*Document Owner: Cultiva-AI Engineering | Next Review: August 2026*
