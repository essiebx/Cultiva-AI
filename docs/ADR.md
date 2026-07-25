# Architecture Decision Records (ADR)

**Product:** Cultiva-AI (GeoCrops-Core)
**Date:** 2026-07-26

Architecture Decision Records document significant technical decisions made during the development of Cultiva-AI, including the context, alternatives considered, and the rationale for each choice.

---

## Index

| ID | Title | Status | Date |
|---|---|---|---|
| ADR-001 | Use PostGIS GEOGRAPHY over GEOMETRY type | Accepted | 2026-07-26 |
| ADR-002 | Use Fastify over Express for the API layer | Accepted | 2026-07-26 |
| ADR-003 | Use Prisma with raw spatial queries for PostGIS | Accepted | 2026-07-26 |
| ADR-004 | Use database-level weather caching in Phase 1 (not Redis) | Accepted | 2026-07-26 |
| ADR-005 | Use JWT RS256 over HS256 for authentication | Accepted | 2026-07-26 |
| ADR-006 | Soft-delete over hard-delete for plots | Accepted | 2026-07-26 |
| ADR-007 | Centroid-based weather fetch over full-polygon coverage | Accepted | 2026-07-26 |

---

## ADR-001: Use PostGIS `GEOGRAPHY` over `GEOMETRY` Type

**Status:** Accepted
**Date:** 2026-07-26

### Context

PostgreSQL with PostGIS supports two spatial data types: `GEOMETRY` (planar, Cartesian) and `GEOGRAPHY` (spheroidal, geodetic). For Cultiva-AI, farm plot boundaries are stored as polygons with coordinates in WGS84 (longitude/latitude).

### Decision

Use `GEOGRAPHY(POLYGON, 4326)` for all spatial columns.

### Rationale

- `GEOGRAPHY` computes distances and areas using the WGS84 ellipsoid, producing accurate results in metres regardless of geographic location. This is critical for farms distributed across Africa where Cartesian projections introduce non-trivial errors.
- PostGIS `ST_Centroid` on a `GEOGRAPHY` column produces a geodetically accurate centroid, ensuring the weather API is queried for the correct coordinates.
- Simplifies the data pipeline — no projection conversion required.

### Alternatives Considered

- `GEOMETRY(POLYGON, 4326)`: Faster for some operations but introduces area/distance distortion at the scales of individual farms outside equatorial regions.
- Storing coordinates as raw `NUMERIC` columns: Would require manual centroid computation, losing all PostGIS spatial indexing benefits.

### Consequences

- Some PostGIS functions work differently on `GEOGRAPHY` vs `GEOMETRY` types; team must be aware of which functions accept `GEOGRAPHY` directly.
- Slightly slower than `GEOMETRY` for complex overlay operations, but acceptable at expected scale.

---

## ADR-002: Use Fastify over Express for the API Layer

**Status:** Accepted
**Date:** 2026-07-26

### Context

The backend API requires a Node.js HTTP framework. The two primary candidates were Express (the most widely adopted) and Fastify (a performance-focused alternative).

### Decision

Use **Fastify 5.x**.

### Rationale

- Fastify is significantly faster than Express in benchmarks (~2x throughput for JSON-heavy workloads), which matters for the advisory endpoint that must aggregate and process forecast data.
- Native JSON Schema / Zod validation integration reduces boilerplate compared to Express middleware chains.
- First-class TypeScript support and plugin system (`@fastify/jwt`, `@fastify/swagger`, etc.) covers all required capabilities.
- Auto-generated OpenAPI / Swagger documentation is built into the framework via `@fastify/swagger`.

### Alternatives Considered

- **Express:** More community resources and ecosystem, but slower performance and looser TypeScript integration.
- **Hono:** Even lighter and faster, but smaller ecosystem and fewer production-tested plugins.

### Consequences

- Team members familiar with Express middleware patterns will need a brief onboarding period to Fastify's plugin model.
- Fastify's strict schema validation can surface edge cases earlier, requiring more explicit schema definitions.

---

## ADR-003: Use Prisma with Raw Spatial Queries for PostGIS

**Status:** Accepted
**Date:** 2026-07-26

### Context

Prisma is the selected ORM. Prisma's schema definition language (SDL) does not natively support PostGIS geometry/geography column types — these types are `Unsupported` in Prisma's type system.

### Decision

Use Prisma for all standard CRUD operations. Use `prisma.$queryRaw` tagged template literals for PostGIS-specific spatial queries (centroid computation, geometry validation, spatial indexing).

### Rationale

- Prisma provides excellent TypeScript type safety and migration management for non-spatial tables.
- Tagged template literals in `prisma.$queryRaw` are parameterized by default, protecting against SQL injection.
- Isolating raw queries to spatial repository functions maintains a clean architecture boundary and makes them testable.

### Alternatives Considered

- **Knex.js:** Query builder that handles raw SQL more naturally, but loses Prisma's type safety and migration tooling.
- **Drizzle ORM:** Emerging ORM with some PostGIS support via extensions, but immature compared to Prisma at this time.
- **Pure SQL (pg driver):** Maximum flexibility but loses type safety across the codebase.

### Consequences

- Prisma migrations cannot introspect or manage PostGIS column types — PostGIS columns must be added via raw SQL migration files alongside Prisma migrations.
- Developers writing spatial queries must understand PostGIS SQL; cannot rely on Prisma's fluent query builder.

---

## ADR-004: Use Database-Level Weather Caching in Phase 1 (Not Redis)

**Status:** Accepted
**Date:** 2026-07-26

### Context

The ETL engine fetches weather forecasts for each registered plot. To avoid excessive calls to the weather provider API (cost and rate limits), responses must be cached with a 30-minute TTL.

### Decision

In Phase 1, cache weather responses in a `weather_cache` PostgreSQL table.

### Rationale

- Eliminates Redis as an infrastructure dependency in Phase 1, simplifying local development and initial deployment.
- PostgreSQL `TIMESTAMPTZ` expiry checks (`expires_at > now()`) are efficient with the right index.
- Acceptable performance for expected Phase 1 scale (< 10,000 plots, single API instance).

### Alternatives Considered

- **Redis:** Near-zero latency cache reads, but requires an additional managed service (ElastiCache, Upstash, etc.) and complicates local dev setup.
- **In-memory (Node.js Map):** Simplest approach but incompatible with multiple API instances and does not survive process restarts.

### Consequences

- When scaling to multiple API instances in Phase 2+, a distributed cache (Redis) will be required to prevent cache-busting race conditions.
- This decision is explicitly revisited at Phase 2 planning.

---

## ADR-005: Use JWT RS256 over HS256 for Authentication

**Status:** Accepted
**Date:** 2026-07-26

### Context

JWT authentication requires a signing algorithm. Common choices are HS256 (HMAC, symmetric secret) and RS256 (RSA, asymmetric key pair).

### Decision

Use **RS256** (RSA asymmetric signing).

### Rationale

- RS256 allows the public key to be distributed to third-party services (e.g., a webhook validator, a future microservice) for JWT verification without sharing the signing secret.
- Separation of signing (private key, held only by auth service) and verification (public key, distributable) aligns with the planned multi-service Phase 4+ architecture.
- Better suited for an API product where external developers may need to verify token authenticity.

### Alternatives Considered

- **HS256:** Simpler key management (single shared secret), but any service needing to verify JWTs must also hold the secret, creating a secret-sharing problem.

### Consequences

- Requires RSA key pair generation and secure storage of the private key.
- Slightly larger JWT payloads and marginally slower signing/verification vs. HS256, but negligible at scale.

---

## ADR-006: Soft-Delete over Hard-Delete for Plots

**Status:** Accepted
**Date:** 2026-07-26

### Context

When a user deletes a farm plot, the system must decide whether to permanently remove the record or mark it as deleted while retaining data.

### Decision

Use **soft-delete**: set `deleted_at = now()` on the plot record rather than executing a `DELETE` statement.

### Rationale

- Preserves historical `Alert` and `WeatherCache` records for audit, analytics, and potential ML training purposes.
- Allows future implementation of an "undo delete" / restore feature.
- Protects against accidental data loss.
- Simplifies compliance with data retention requirements.

### Alternatives Considered

- **Hard delete:** Simplest implementation but permanently destroys data that may be needed for analytics or dispute resolution.
- **Archive table:** Move deleted records to a separate archive schema — more complex, similar benefits.

### Consequences

- All queries against the `plots` table must include `WHERE deleted_at IS NULL` to exclude soft-deleted records.
- Application-level abstraction (e.g., a Prisma middleware extension) should enforce this filter automatically to prevent accidental data leakage.

---

## ADR-007: Centroid-Based Weather Fetch over Full-Polygon Coverage

**Status:** Accepted
**Date:** 2026-07-26

### Context

Weather APIs typically accept a single coordinate point (latitude/longitude) to return a forecast. Farm plots are polygons — they have spatial extent. Two strategies are possible:
1. Fetch weather for the **centroid** of the polygon.
2. Fetch weather for **multiple sample points** distributed across the polygon.

### Decision

Use the **centroid** of each plot polygon as the single coordinate for weather API requests.

### Rationale

- Weather API providers typically offer kilometre-scale spatial resolution (1–5km grid). For most farm plots (< 500 acres), weather variation within a single plot is smaller than the API's resolution anyway.
- Single API call per plot minimises cost and API rate limit consumption.
- PostGIS `ST_Centroid` is efficient and produces a geometrically appropriate single representative point.

### Alternatives Considered

- **Multiple sample points (grid):** More accurate for very large plots, but multiplies API call volume and cost proportionally. Appropriate for Phase 4 (large commercial farms with satellite imagery integration).
- **Bounding box centre:** Simpler than centroid but less representative for irregular shapes.

### Consequences

- For very large or irregularly shaped plots (> 500 acres), centroid weather may not accurately represent conditions at the polygon extremities.
- Multi-point sampling will be revisited in Phase 4 alongside satellite imagery integration for large commercial users.

---

*Document Owner: Cultiva-AI Engineering | New ADRs should be added to this file as decisions are made.*
