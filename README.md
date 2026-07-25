# Cultiva-AI (GeoCrops-Core)

> A production-grade agricultural intelligence platform delivering hyper-local weather insights and crop-specific recommendations.

---

## Overview

**Cultiva-AI** empowers farmers — from smallholders to commercial operations — with precise, spatially-aware agricultural intelligence. Unlike city-level weather apps, Cultiva-AI fetches weather data for the exact coordinates of each registered farm boundary using PostGIS spatial processing.

**Key capabilities:**
- 🌍 Register farm boundaries as GeoJSON Polygons, stored with PostGIS precision
- 🌤️ 5-day hyper-local forecasts fetched per farm centroid from weather providers
- 🚨 Crop-specific heat stress, frost risk, and drought alerts
- 📊 Actionable recommendations tailored to crop type and growth stage
- 📡 REST API with OpenAPI / Swagger documentation
- 📱 Offline-first PWA support (Phase 3)

---

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Node.js 20, Fastify 5 (TypeScript) |
| Database | PostgreSQL 16 + PostGIS |
| ORM | Prisma 7 |
| Validation | Zod 4 |
| Frontend | React 19, Vite 8, Tailwind CSS 4 |
| Maps | Leaflet.js |
| Containerization | Docker + Docker Compose |

---

## Quick Start

### Prerequisites

- [Docker](https://www.docker.com/) and Docker Compose
- [Node.js](https://nodejs.org/) 20.x or higher
- A weather provider API key (OpenWeatherMap or similar)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/essiebx/Cultiva-AI.git
cd Cultiva-AI

# 2. Configure environment variables
cp .env.example .env
# Edit .env with your database credentials and API keys

# 3. Start the database
docker-compose up -d postgres

# 4. Install backend dependencies and run migrations
cd backend
npm install
npx prisma migrate dev

# 5. Install frontend dependencies
cd ../frontend
npm install

# 6. Start development servers (in separate terminals)
# Backend → http://localhost:3000
cd backend && npm run dev

# Frontend → http://localhost:5173
cd frontend && npm run dev
```

API documentation (Swagger UI) is available at: **`http://localhost:3000/docs`**

---

## API Quick Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Register a new user |
| `POST` | `/api/v1/auth/login` | Authenticate and receive a JWT |
| `POST` | `/api/v1/plots` | Register a new farm boundary |
| `GET` | `/api/v1/plots` | List all user plots |
| `GET` | `/api/v1/plots/:id` | Get a single plot |
| `PATCH` | `/api/v1/plots/:id` | Update plot metadata |
| `DELETE` | `/api/v1/plots/:id` | Soft-delete a plot |
| `GET` | `/api/v1/advisor/:plotId` | Get crop advisory for a plot |
| `GET` | `/health` | Health check |

---

## Project Documentation

| Document | Description |
|---|---|
| [PRD.md](./docs/PRD.md) | Product Requirements Document — features, personas, success metrics, roadmap |
| [TRD.md](./docs/TRD.md) | Technical Requirements Document — architecture, data models, API contracts, infra |
| [SDD.md](./docs/SDD.md) | System Design Document — component design, data flows, design decisions |
| [API.md](./docs/API.md) | Full API Reference — all endpoints, request/response schemas, examples |
| [ADR.md](./docs/ADR.md) | Architecture Decision Records — rationale behind key technical choices |
| [CONTRIBUTING.md](./docs/CONTRIBUTING.md) | Contributor guide — setup, conventions, PR process, testing |

---

## Development Roadmap

| Phase | Milestone | Status |
|---|---|---|
| **Phase 1** | Core spatial infrastructure, plot CRUD, PostGIS schema | 🔄 In Progress |
| **Phase 2** | Weather ETL engine, 5-day forecast, heat/frost alert engine | 📋 Planned Q3 2026 |
| **Phase 3** | Offline-first PWA, IndexedDB sync, mobile-optimized UI | 📋 Planned Q4 2026 |
| **Phase 4** | Multi-spectral satellite imagery (NDVI, soil moisture) | 📋 Planned Q1 2027 |
| **Phase 5** | ML-driven predictive advisory, pest risk scoring | 📋 Planned Q2 2027 |

---

## Contributing

Please read [CONTRIBUTING.md](./docs/CONTRIBUTING.md) before submitting a pull request.

---

## License

ISC License — see `LICENSE` for details.
