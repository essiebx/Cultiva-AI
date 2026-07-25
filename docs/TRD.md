# Technical Requirements Document (TRD)

**Product:** Cultiva-AI (GeoCrops-Core)
**Version:** 1.0
**Status:** Draft
**Date:** 2026-07-26
**Owner:** Cultiva-AI Engineering Team

---

## 1. Overview

This document defines the technical architecture, system design, data models, API contracts, infrastructure requirements, and engineering constraints for Cultiva-AI. It serves as the authoritative reference for backend and frontend engineers building and maintaining the system.

---

## 2. Technology Stack

| Layer | Technology | Version | Rationale |
|---|---|---|---|
| **Runtime** | Node.js | 20.x LTS | Long-term support, strong async I/O performance |
| **Backend Framework** | Fastify | 5.x | High-throughput HTTP framework with schema validation via JSON Schema / Zod |
| **Language** | TypeScript | 6.x | Type safety across backend codebase |
| **Database** | PostgreSQL | 16 | ACID compliance, mature ecosystem |
| **Spatial Extension** | PostGIS | 3.x | Native support for geometry types, spatial queries, and centroid calculation |
| **ORM** | Prisma | 7.x | Type-safe query builder with migration management |
| **Validation** | Zod | 4.x | Runtime schema validation at API boundaries |
| **Auth** | @fastify/jwt | 10.x | JWT issuance and verification |
| **Security** | @fastify/helmet | 13.x | HTTP security headers |
| **Rate Limiting** | @fastify/rate-limit | 10.x | Per-IP and per-user throttling |
| **API Docs** | @fastify/swagger + swagger-ui | 9.x / 5.x | Auto-generated OpenAPI 3.0 documentation |
| **CORS** | @fastify/cors | 11.x | Cross-origin resource sharing configuration |
| **Frontend** | React | 19.x | Component-based UI library |
| **Frontend Build** | Vite | 8.x | Fast dev server and optimized production bundler |
| **Frontend Styling** | Tailwind CSS | 4.x | Utility-first CSS framework |
| **Maps** | Leaflet.js | 1.9.x | Interactive map rendering for plot boundaries |
| **Containerization** | Docker + Docker Compose | Latest stable | Reproducible environments for dev and production |

---

## 3. System Architecture

### 3.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│         React SPA (Vite, Tailwind, Leaflet.js)                  │
│         PWA: Service Worker + IndexedDB (Phase 3)               │
└─────────────────────────┬───────────────────────────────────────┘
                          │ HTTPS / REST
┌─────────────────────────▼───────────────────────────────────────┐
│                      API GATEWAY LAYER                          │
│         Fastify (TypeScript) — Port 3000                        │
│         Plugins: CORS, Helmet, JWT Auth, Rate Limit, Swagger    │
└──────┬──────────────────┬──────────────────┬────────────────────┘
       │                  │                  │
┌──────▼──────┐  ┌────────▼────────┐  ┌─────▼──────────┐
│  Plot       │  │  Advisor        │  │  Auth          │
│  Service    │  │  Service        │  │  Service       │
└──────┬──────┘  └────────┬────────┘  └─────┬──────────┘
       │                  │                  │
┌──────▼──────────────────▼──────────────────▼────────────────────┐
│                      DATA ACCESS LAYER                          │
│                  Prisma ORM (PostgreSQL 16 + PostGIS)           │
└──────────────────────────────────────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│                   BACKGROUND SERVICES                           │
│   ETL Scheduler (cron) → Weather Provider APIs → Cache Layer    │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Component Responsibilities

| Component | Responsibility |
|---|---|
| **React SPA** | Renders plot management UI, interactive map, advisory cards, and alert notifications |
| **Fastify API** | Handles all HTTP routing, authentication, input validation, and orchestration |
| **Plot Service** | Manages CRUD for farm plots; invokes PostGIS spatial operations |
| **Advisor Service** | Consumes cached weather data; runs crop threshold logic; generates alert objects |
| **Auth Service** | Issues/validates JWTs; manages user sessions and API keys |
| **ETL Scheduler** | Cron-driven background process; fetches weather for all active plot centroids; normalizes and caches data |
| **PostgreSQL + PostGIS** | Persistent data store; all geometry stored as `GEOGRAPHY(POLYGON, 4326)` |

---

## 4. Data Models

### 4.1 `User`

```sql
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'farmer',  -- 'admin' | 'farm_manager' | 'viewer'
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);
```

### 4.2 `Plot`

```sql
CREATE TABLE plots (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  boundary    GEOGRAPHY(POLYGON, 4326) NOT NULL,  -- PostGIS spatial type
  centroid    GEOGRAPHY(POINT, 4326),              -- Computed on insert
  crop_type   TEXT,
  growth_stage TEXT,
  deleted_at  TIMESTAMPTZ,                         -- Soft delete
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_plots_boundary ON plots USING GIST(boundary);
CREATE INDEX idx_plots_user_id  ON plots(user_id);
```

### 4.3 `WeatherCache`

```sql
CREATE TABLE weather_cache (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plot_id     UUID NOT NULL REFERENCES plots(id) ON DELETE CASCADE,
  provider    TEXT NOT NULL,
  fetched_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL,
  payload     JSONB NOT NULL  -- Raw normalized forecast JSON
);

CREATE INDEX idx_weather_cache_plot_id ON weather_cache(plot_id);
CREATE INDEX idx_weather_cache_expires ON weather_cache(expires_at);
```

### 4.4 `Alert`

```sql
CREATE TABLE alerts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plot_id     UUID NOT NULL REFERENCES plots(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,  -- 'heat_stress' | 'frost_risk' | 'drought' | 'pest_risk'
  severity    TEXT NOT NULL,  -- 'low' | 'medium' | 'high' | 'critical'
  message     TEXT NOT NULL,
  triggered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  acknowledged_at TIMESTAMPTZ,
  delivery_status JSONB  -- { email: 'sent', webhook: 'pending' }
);
```

### 4.5 `SoilTelemetry`

```sql
CREATE TABLE soil_telemetry (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plot_id      UUID NOT NULL REFERENCES plots(id) ON DELETE CASCADE,
  sensor_id    TEXT NOT NULL,
  moisture_pct NUMERIC(5,2) NOT NULL, -- e.g., 42.5%
  ph_level     NUMERIC(3,1) NOT NULL, -- e.g., 6.5
  nitrogen_mg  NUMERIC(6,2) NOT NULL, -- Nitrogen (N) mg/kg
  phosphorus_mg NUMERIC(6,2) NOT NULL, -- Phosphorus (P) mg/kg
  potassium_mg NUMERIC(6,2) NOT NULL, -- Potassium (K) mg/kg
  soil_temp_c  NUMERIC(4,1) NOT NULL, -- Soil Temp °C
  recorded_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_telemetry_plot ON soil_telemetry(plot_id, recorded_at DESC);
```

### 4.6 `CropDiagnostic`

```sql
CREATE TABLE crop_diagnostics (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plot_id         UUID NOT NULL REFERENCES plots(id) ON DELETE CASCADE,
  image_url       TEXT NOT NULL,
  diagnosis_name  TEXT NOT NULL, -- e.g., "Northern Corn Leaf Blight"
  confidence_score NUMERIC(4,3) NOT NULL, -- e.g., 0.945 (94.5%)
  severity        TEXT NOT NULL, -- 'low' | 'moderate' | 'severe'
  remedy_steps    JSONB NOT NULL, -- Array of recommended actions
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_diagnostics_plot ON crop_diagnostics(plot_id, created_at DESC);
```

### 4.7 `CropThreshold`

```sql
CREATE TABLE crop_thresholds (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_type       TEXT NOT NULL,
  growth_stage    TEXT NOT NULL,
  heat_max_celsius NUMERIC(5,2) NOT NULL,
  frost_min_celsius NUMERIC(5,2) NOT NULL,
  water_demand_mm_per_day NUMERIC(6,2),
  created_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE(crop_type, growth_stage)
);
```

---

## 5. API Specification

### 5.1 Base URL

- **Development:** `http://localhost:3000/api/v1`
- **Production:** `https://api.cultiva.ai/api/v1`

### 5.2 Authentication

All protected endpoints require the `Authorization: Bearer <JWT>` header.

JWTs are signed with RS256. Payload structure:

```json
{
  "sub": "<user-uuid>",
  "role": "farm_manager",
  "iat": 1753574400,
  "exp": 1753660800
}
```

---

### 5.3 Endpoints

#### `POST /auth/register`
Register a new user.

**Request Body:**
```json
{
  "email": "farmer@example.com",
  "password": "SecurePass123!"
}
```

**Response 201:**
```json
{
  "userId": "uuid",
  "email": "farmer@example.com",
  "token": "<jwt>"
}
```

---

#### `POST /auth/login`
Authenticate and receive a JWT.

**Request Body:**
```json
{
  "email": "farmer@example.com",
  "password": "SecurePass123!"
}
```

**Response 200:**
```json
{
  "token": "<jwt>",
  "expiresIn": 86400
}
```

---

#### `POST /plots`
Register a new farm plot. 🔒 Authenticated.

**Request Body:**
```json
{
  "name": "North Maize Field",
  "boundary": {
    "type": "Polygon",
    "coordinates": [[[36.82, -1.29], [36.83, -1.29], [36.83, -1.30], [36.82, -1.30], [36.82, -1.29]]]
  },
  "cropType": "maize",
  "growthStage": "vegetative"
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "name": "North Maize Field",
  "centroid": { "lat": -1.295, "lng": 36.825 },
  "cropType": "maize",
  "growthStage": "vegetative",
  "createdAt": "2026-07-26T00:00:00Z"
}
```

**Errors:**
- `400` — Invalid GeoJSON geometry
- `422` — Coordinates outside valid range

---

#### `GET /plots`
List all plots for the authenticated user. 🔒 Authenticated.

**Query Parameters:**
- `page` (default: 1), `limit` (default: 20, max: 100)

**Response 200:**
```json
{
  "data": [{ "id": "...", "name": "...", "cropType": "..." }],
  "pagination": { "page": 1, "limit": 20, "total": 5 }
}
```

---

#### `GET /plots/:plotId`
Get a single plot by ID. 🔒 Authenticated.

**Response 200:** Full plot object including boundary GeoJSON.

---

#### `PATCH /plots/:plotId`
Update plot metadata. 🔒 Authenticated.

**Request Body:** Any subset of `name`, `cropType`, `growthStage`, `boundary`.

---

#### `DELETE /plots/:plotId`
Soft-delete a plot. 🔒 Authenticated.

**Response 204:** No content.

---

#### `GET /advisor/:plotId`
Retrieve crop-specific advisory for a plot. 🔒 Authenticated.

**Response 200:**
```json
{
  "plotId": "uuid",
  "generatedAt": "2026-07-26T06:00:00Z",
  "forecast": {
    "provider": "openweathermap",
    "days": [
      {
        "date": "2026-07-27",
        "tempMin": 12.4,
        "tempMax": 28.7,
        "precipitation": 0.0,
        "humidity": 65,
        "windSpeed": 3.2
      }
    ]
  },
  "alerts": [
    {
      "type": "heat_stress",
      "severity": "high",
      "message": "Max temperature of 28.7°C exceeds maize vegetative stage threshold of 27°C on 2026-07-27. Consider irrigation to cool root zone."
    }
  ],
  "recommendations": [
    "Apply 15mm of irrigation on the evening of 2026-07-26.",
    "Monitor for signs of leaf curl over the next 48 hours."
  ]
}
```

---

#### `GET /health`
Health check endpoint. Public.

**Response 200:**
```json
{
  "status": "ok",
  "db": "connected",
  "timestamp": "2026-07-26T00:00:00Z"
}
```

---

## 6. Spatial Processing

### 6.1 Centroid Calculation

On plot creation, the centroid is computed via PostGIS:

```sql
SELECT ST_AsGeoJSON(ST_Centroid(boundary::geometry)) AS centroid
FROM plots WHERE id = $1;
```

The centroid is stored and used for all weather API calls to avoid re-computing on each ETL cycle.

### 6.2 Geometry Validation

All incoming polygons are validated client-side (GeoJSON schema) and server-side:

```sql
SELECT ST_IsValid(ST_GeomFromGeoJSON($1));
```

If `ST_IsValid` returns false, the API returns a `422 Unprocessable Entity`.

---

## 7. ETL Engine

### 7.1 Scheduler Design

The ETL service runs as an independent process (or containerized job) on a configurable cron interval (default: every 30 minutes).

**Algorithm:**
1. Query all active plots (`deleted_at IS NULL`).
2. For each plot, check if a valid cache entry exists (`expires_at > now()`).
3. If cache is stale or absent, fetch forecast from weather provider using plot centroid coordinates.
4. Normalize response to internal `WeatherPayload` schema.
5. Write to `weather_cache` with `expires_at = now() + 30 minutes`.
6. Run advisory engine against fresh data; persist new `Alert` records.
7. Dispatch alert notifications (email / webhook) for un-acknowledged alerts.

### 7.2 Weather Provider Interface

```typescript
interface WeatherProvider {
  name: string;
  fetchForecast(lat: number, lng: number): Promise<WeatherPayload>;
}

interface WeatherPayload {
  provider: string;
  fetchedAt: Date;
  days: DailyForecast[];
}

interface DailyForecast {
  date: string;          // ISO date 'YYYY-MM-DD'
  tempMin: number;       // Celsius
  tempMax: number;       // Celsius
  precipitation: number; // mm
  humidity: number;      // %
  windSpeed: number;     // m/s
  conditions: string;    // 'clear' | 'rain' | 'storm' | 'snow' | ...
}
```

---

## 8. Advisory Engine

### 8.1 Alert Generation Logic

```typescript
function evaluateAlerts(forecast: WeatherPayload, threshold: CropThreshold): Alert[] {
  const alerts: Alert[] = [];

  for (const day of forecast.days) {
    if (day.tempMax > threshold.heatMaxCelsius) {
      alerts.push({
        type: 'heat_stress',
        severity: getSeverity(day.tempMax - threshold.heatMaxCelsius),
        message: `...`
      });
    }
    if (day.tempMin < threshold.frostMinCelsius) {
      alerts.push({
        type: 'frost_risk',
        severity: getSeverity(threshold.frostMinCelsius - day.tempMin),
        message: `...`
      });
    }
  }

  return alerts;
}
```

### 8.2 Severity Scoring

| Delta from Threshold | Severity |
|---|---|
| 0–2°C | `low` |
| 2–5°C | `medium` |
| 5–10°C | `high` |
| > 10°C | `critical` |

---

## 9. Security Architecture

| Control | Implementation |
|---|---|
| **Transport** | TLS 1.2+ enforced at load balancer or reverse proxy (Nginx) |
| **Authentication** | JWT RS256; tokens expire in 24 hours; refresh tokens (Phase 2) |
| **Authorization** | Ownership check on all plot operations (`plot.userId === req.user.sub`) |
| **Input Validation** | Zod schemas validate all request bodies before handler execution |
| **SQL Injection** | Fully parameterized queries via Prisma; no raw string interpolation |
| **Rate Limiting** | 100 req/min per IP on public endpoints; 1000 req/min per authenticated user |
| **Security Headers** | `@fastify/helmet` enforces CSP, HSTS, X-Frame-Options, X-Content-Type-Options |
| **Secrets Management** | All secrets loaded from environment variables; never committed to git |

---

## 10. Infrastructure & Deployment

### 10.1 Docker Compose (Development)

```yaml
# docker-compose.yml (abbreviated)
services:
  postgres:
    image: postgis/postgis:16-3.4-alpine
    environment:
      POSTGRES_DB: cultivaai
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports: ["5432:5432"]
    volumes: ["postgres_data:/var/lib/postgresql/data"]

  backend:
    build: ./backend
    ports: ["3000:3000"]
    depends_on: [postgres]
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/cultivaai

  frontend:
    build: ./frontend
    ports: ["5173:5173"]
    depends_on: [backend]
```

### 10.2 Environment Variables

| Variable | Description | Required |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string with PostGIS | Yes |
| `JWT_PRIVATE_KEY` | RS256 private key for JWT signing | Yes |
| `JWT_PUBLIC_KEY` | RS256 public key for JWT verification | Yes |
| `WEATHER_API_KEY` | API key for weather provider | Yes |
| `WEATHER_PROVIDER` | `openweathermap` \| `openmeteo` | Yes |
| `ETL_INTERVAL_MINUTES` | Weather refresh interval (default: 30) | No |
| `CORS_ORIGIN` | Allowed frontend origin | Yes |
| `NODE_ENV` | `development` \| `production` | Yes |

### 10.3 Production Deployment Targets

- **Cloud:** AWS ECS (Fargate) or GCP Cloud Run for containerized API
- **Database:** AWS RDS for PostgreSQL with PostGIS extension, or Supabase (includes PostGIS)
- **CDN / Static Hosting:** Frontend via Vercel or AWS CloudFront + S3
- **Reverse Proxy:** Nginx for SSL termination and load balancing

---

## 11. Observability

| Concern | Approach |
|---|---|
| **Logging** | Structured JSON logs via Fastify's built-in Pino logger; log levels: error, warn, info, debug |
| **Health Check** | `GET /health` returns DB connectivity and service uptime |
| **Metrics (Phase 2)** | Prometheus-compatible metrics endpoint via `fastify-metrics` |
| **Error Tracking (Phase 2)** | Sentry integration for unhandled exceptions |
| **Alerting** | Cloud provider alerts on CPU/memory thresholds and 5xx error rate spikes |

---

## 12. Testing Strategy

| Type | Tooling | Coverage Target |
|---|---|---|
| Unit | Vitest (frontend), Jest or Node built-in test runner (backend) | ≥ 80% on advisory engine logic |
| Integration | Supertest + Docker test DB with PostGIS | All API endpoints |
| E2E | Playwright | Critical user flows (register, add plot, view advisory) |
| Spatial | pgTAP or manual SQL assertions | Centroid accuracy, geometry validation |

---

## 13. API Versioning

- All routes are prefixed with `/api/v1`.
- Breaking changes require incrementing the version to `/api/v2`.
- Previous versions supported for a minimum of 6 months after deprecation notice.

---

## 14. Open Technical Decisions

1. **Prisma raw queries for PostGIS:** Prisma does not natively support PostGIS geometry types. Spatial queries (`ST_Centroid`, `ST_IsValid`, `ST_AsGeoJSON`) will use `prisma.$queryRaw` tagged template literals. We must ensure all inputs to raw queries are parameterized.
2. **Cache backend:** In-memory cache (acceptable for single-node dev) vs. Redis (required for multi-instance production). Decision needed before Phase 2 deployment.
3. **ETL as separate service vs. main process:** Running ETL as a cron within the main Fastify process is simpler but couples concerns. A separate `etl` container is recommended for production.

---

*Document Owner: Cultiva-AI Engineering Team | Next Review: August 2026*
