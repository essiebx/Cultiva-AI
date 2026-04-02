Project Overview

GeoCrops-Core is a production-grade agricultural intelligence platform designed to provide hyper-local weather insights and crop-specific recommendations. By integrating spatial data processing with real-time meteorological forecasting, the system enables precise decision-making for small-scale and commercial farming operations.

The architecture is built to handle complex geographical boundaries using PostGIS, ensuring that weather alerts are not generalized by city but are specific to the unique coordinates of an individual farm plot.
Technical Stack

    Backend: Node.js with Fastify (TypeScript)

    Database: PostgreSQL 16 with PostGIS extension

    ORM: Prisma

    Frontend: React 18, Tailwind CSS, Leaflet.js

    Environment: Docker / Docker Compose

    Data Pipeline: Scheduled ETL service for meteorological ingestion

Architecture Components
1. Spatial Data Layer

Unlike standard relational models, GeoCrops-Core utilizes PostGIS geometry types. This allows the system to store farm boundaries as polygons rather than single points. This enables spatial queries such as calculating the centroid of a farm for weather fetching or performing intersection checks with localized storm cells.
2. Meteorological ETL Engine

A background service manages the ingestion of weather data from external providers. The engine performs:

    Standardization of heterogeneous weather units.

    Centroid-based forecast retrieval for registered polygons.

    Caching layers to reduce API latency and costs.

3. Recommendation Logic

The advisor service cross-references specific crop phenotypes (e.g., heat sensitivity thresholds for specific growth stages) against the 5-day forecast to generate actionable alerts.
Getting Started
Prerequisites

    Docker and Docker Compose

    Node.js 20.x or higher

    A valid API key from a supported weather provider (OpenWeatherMap or similar)

Installation

    Clone the repository:
    Bash

git clone [https://github.com/essiebx/Cultiva-AI.git
cd Cultiva-AI

Configure environment variables:
Bash

cp .env.example .env
# Edit .env with your database credentials and API keys

Initialize the infrastructure:
Bash

docker-compose up -d

Install dependencies and run migrations:
Bash

npm install
npx prisma migrate dev

Start the development server:
Bash

    npm run dev

API Documentation
POST /api/v1/plots

Registers a new farm boundary.

    Payload: GeoJSON Polygon

    Description: Validates coordinates and persists the spatial boundary to the PostGIS-enabled database.

GET /api/v1/advisor/:plotId

Retrieves crop-specific insights for a defined plot.

    Response: JSON object containing weather forecast, risk assessment, and recommended agricultural actions.

Development Roadmap

    Phase 1: Core spatial infrastructure and plot registration.

    Phase 2: Integration of real-time weather ETL and basic heat/frost alerting.

    Phase 3: Offline-first mobile synchronization via Service Workers and IndexedDB.

    Phase 4: Multi-spectral satellite imagery integration for soil moisture monitoring.
