# Product Requirements Document (PRD)

**Product:** Cultiva-AI (GeoCrops-Core)
**Version:** 1.0
**Status:** Draft
**Date:** 2026-07-26
**Owner:** Cultiva-AI Team

---

## 1. Executive Summary

Cultiva-AI is a production-grade multimodal agricultural intelligence platform that delivers hyper-local, spatially-aware weather insights, real-time IoT soil health telemetry, and AI/ML computer vision crop diagnostics. By combining PostGIS-powered spatial data processing with real-time meteorological forecasting, IoT sensor telemetry (moisture, pH, NPK), AI leaf disease diagnostics, and an advisory recommendation engine, Cultiva-AI empowers farmers — from smallholders to commercial operations — to make data-driven decisions that protect crops, optimize yields, and eliminate preventable losses.

---

## 2. Problem Statement

Modern farmers face a fundamental information gap:

- **Generic weather data** is broadcast for entire cities or regions, ignoring the micro-climatic variation across individual farm plots separated by only a few kilometres.
- **Crop advisory services** are expensive, inaccessible to smallholders, and rarely integrate live environmental data.
- **Disconnected tooling** forces farmers to correlate weather apps, calendar reminders, and agronomist advice manually — an error-prone and time-consuming process.

**Result:** Preventable crop losses due to untimely planting decisions, missed frost or heat wave windows, and incorrect irrigation scheduling.

---

## 3. Product Vision

> *"Give every farmer — regardless of scale — a precision agronomist in their pocket, powered by the exact weather data of their specific plot of land."*

Cultiva-AI will be the single authoritative source of actionable intelligence for a registered farm boundary: weather is pulled for the precise coordinates of each farm, recommendations are tailored to the crop type and its current growth stage, and alerts are delivered before a damaging event — not after it.

---

## 4. Goals & Success Metrics

| Goal | Key Metric | Target (12 months) |
|---|---|---|
| Reduce preventable crop losses | % reduction in weather-related loss events reported by users | ≥ 30% reduction |
| Increase farmer adoption | Registered plots | 10,000+ active plots |
| Deliver timely alerts | Alert lead-time before weather event | ≥ 24 hours |
| High system availability | Uptime (SLA) | 99.5% |
| ETL data freshness | Weather data staleness threshold | < 30 minutes |
| User satisfaction | NPS score | ≥ 60 |

---

## 5. Target Users & Personas

### 5.1 Primary Personas

#### Persona 1 — Amara (Smallholder Farmer)
- **Background:** Runs a 2-acre maize and bean farm in rural Kenya.
- **Technical literacy:** Basic smartphone user, uses WhatsApp daily.
- **Pain points:** Cannot afford an agronomist. Relies on radio forecasts that cover entire provinces, not her specific village.
- **Goals:** Know exactly when to irrigate, plant, and harvest with minimal guesswork.
- **Key needs:** Simple UI, offline capability, local language support (future), mobile-first.

#### Persona 2 — David (Commercial Farm Manager)
- **Background:** Manages a 500-acre horticultural operation with multiple crop varieties.
- **Technical literacy:** Proficient. Uses dashboards and ERP tools.
- **Pain points:** Needs granular alerts per zone/plot. Cannot act on city-level forecasts across a large heterogeneous land area.
- **Goals:** Centralized dashboard showing risk levels across all registered plots. Integration with irrigation systems.
- **Key needs:** Multi-plot management, API access, exportable reports, webhook integrations.

#### Persona 3 — Sarah (Agri-tech Developer / Integrator)
- **Background:** Developer building a crop insurance or supply-chain application.
- **Technical literacy:** High. Builds on top of APIs.
- **Pain points:** No single API that returns spatially accurate crop risk data per GeoJSON polygon.
- **Goals:** Embed Cultiva-AI intelligence into third-party apps.
- **Key needs:** Well-documented REST API, JWT auth, rate limits, webhooks.

---

## 6. Feature Requirements

### 6.1 Plot Management

| ID | Feature | Priority | Description |
|---|---|---|---|
| F-01 | Plot Registration | P0 | Register a farm boundary as a GeoJSON Polygon. Validate coordinate geometry and persist to PostGIS. |
| F-02 | Plot Dashboard | P0 | View all registered plots on an interactive Leaflet.js map. |
| F-03 | Plot Editing | P1 | Update boundary geometry or crop metadata for an existing plot. |
| F-04 | Plot Deletion | P1 | Soft-delete a plot with audit trail. |
| F-05 | Multi-Plot Management | P1 | Manage and compare insights across multiple plots from a single account. |
| F-06 | Crop Type Assignment | P0 | Associate a registered crop type (e.g., maize, tomato, wheat) and growth stage to a plot. |
| F-07 | IoT Soil Telemetry | P0 | Ingest and display real-time sensor metrics (Moisture %, NPK mg/kg, pH, Soil Temp) for registered plots. |
| F-08 | AI/ML Crop Diagnosis | P0 | Analyze leaf/crop images using computer vision to diagnose diseases, calculate confidence score, and output treatment steps. |

### 6.2 Weather Intelligence

| ID | Feature | Priority | Description |
|---|---|---|---|
| W-01 | Centroid-Based Forecast Fetch | P0 | Compute the geographic centroid of each plot polygon and fetch a 5-day forecast from a weather provider (OpenWeatherMap or equivalent). |
| W-02 | Weather Data Caching | P0 | Cache forecast responses to minimize API costs; cache TTL = 30 minutes. |
| W-03 | Historical Weather Storage | P1 | Persist ingested weather records for trend analysis and model training. |
| W-04 | Multi-Provider Support | P2 | Abstract weather fetching behind a provider interface; support fallback providers. |
| W-05 | Weather Unit Standardization | P0 | Normalize all weather data to SI units (°C, mm, m/s, hPa). |

### 6.3 Crop Advisory & Alerts

| ID | Feature | Priority | Description |
|---|---|---|---|
| A-01 | Heat Stress Alert | P0 | Fire alert when forecast temperature exceeds crop-specific heat tolerance threshold for the registered growth stage. |
| A-02 | Frost Risk Alert | P0 | Fire alert when forecast minimum temperature drops below crop-specific frost threshold. |
| A-03 | Drought / Irrigation Advisory | P1 | Generate irrigation recommendation based on precipitation forecast and crop water demand model. |
| A-04 | Pest & Disease Risk Scoring | P2 | Calculate risk index based on humidity + temperature combinations correlated with known pathogen conditions. |
| A-05 | Planting Window Recommendation | P1 | Suggest optimal planting windows based on seasonal forecast and crop calendar. |
| A-06 | Alert Delivery | P1 | Deliver alerts via in-app notification, email, and webhook. |

### 6.4 User Authentication & Access Control

| ID | Feature | Priority | Description |
|---|---|---|---|
| U-01 | User Registration & Login | P0 | Email/password-based auth with JWT sessions. |
| U-02 | Role-Based Access Control | P1 | Roles: Admin, Farm Manager, Viewer. |
| U-03 | API Key Management | P1 | Generate and revoke API keys for developer access. |
| U-04 | Rate Limiting | P0 | Enforce per-user and per-IP rate limits on all public endpoints. |

### 6.5 Developer API

| ID | Feature | Priority | Description |
|---|---|---|---|
| D-01 | REST API | P0 | Full CRUD for plots and advisory retrieval via RESTful JSON API. |
| D-02 | OpenAPI / Swagger Docs | P0 | Auto-generated Swagger UI available at `/docs`. |
| D-03 | Webhook Support | P1 | Register webhook URLs to receive push notifications when alerts fire. |
| D-04 | Bulk Plot Import | P2 | Upload a GeoJSON FeatureCollection to register multiple plots in one request. |

### 6.6 Offline & Mobile

| ID | Feature | Priority | Description |
|---|---|---|---|
| M-01 | Progressive Web App (PWA) | P1 | Service Worker for offline caching of last known advisory data. |
| M-02 | IndexedDB Sync | P1 | Local data store syncs with server when connectivity is restored. |
| M-03 | Responsive UI | P0 | All views render correctly on mobile (320px+) and desktop. |

---

## 7. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Performance** | API p95 response time < 300ms (excluding weather provider latency). |
| **Scalability** | System must support horizontal scaling of the API layer via container orchestration. |
| **Availability** | 99.5% monthly uptime SLA for production. |
| **Security** | All data in transit encrypted via TLS 1.2+. JWTs signed with RS256. Helmet.js security headers enforced. |
| **Data Integrity** | Spatial data validated with PostGIS geometry validation before write. |
| **Observability** | Structured JSON logs; health check endpoint at `/health`. |
| **Compliance** | GDPR-compliant data handling for EU users; PII minimization by design. |
| **Accessibility** | WCAG 2.1 AA compliance for the frontend UI. |

---

## 8. Out of Scope (v1.0)

- Native mobile applications (iOS / Android)
- Multi-spectral satellite imagery integration (planned Phase 4)
- Multi-language / localization support
- Direct hardware IoT sensor integrations
- Machine learning model training pipeline (v2 roadmap)

---

## 9. Release Roadmap

| Phase | Milestone | Target |
|---|---|---|
| **Phase 1** | Core spatial infrastructure, plot CRUD, PostGIS schema | In Progress |
| **Phase 2** | Weather ETL engine, 5-day forecast, heat/frost alert engine | Q3 2026 |
| **Phase 3** | Offline PWA, IndexedDB sync, mobile-optimized UI | Q4 2026 |
| **Phase 4** | Satellite imagery integration (NDVI, soil moisture) | Q1 2027 |
| **Phase 5** | ML-driven predictive advisory, pest risk scoring | Q2 2027 |

---

## 10. Assumptions & Constraints

- Weather API provider (OpenWeatherMap or similar) is available and reliable.
- Farmers have at minimum intermittent internet connectivity.
- Farm boundaries are submitted as valid GeoJSON Polygons by the client.
- Initial deployment targets East Africa as the primary market.

---

## 11. Dependencies

| Dependency | Type | Risk |
|---|---|---|
| OpenWeatherMap API | External weather provider | Medium — provider downtime or pricing changes |
| PostGIS extension | Database capability | Low — well-established open source |
| Docker / Compose | Deployment runtime | Low |
| Prisma ORM | Data access layer | Low |

---

## 12. Open Questions

1. Should the initial release support OAuth 2.0 (Google/GitHub) in addition to email/password?
2. What is the maximum polygon vertex count we will accept per plot?
3. Which weather provider is primary for Phase 2 — OpenWeatherMap, Open-Meteo, or Tomorrow.io?
4. Is SMS alert delivery required for Phase 2 (important for low-smartphone markets)?
5. Will there be a freemium pricing tier with limited plot registrations?

---

*Document Owner: Cultiva-AI Product Team | Next Review: August 2026*
