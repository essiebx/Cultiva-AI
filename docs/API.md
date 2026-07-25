# API Reference

**Product:** Cultiva-AI (GeoCrops-Core)
**Version:** v1
**Base URL (Dev):** `http://localhost:3000/api/v1`
**Base URL (Prod):** `https://api.cultiva.ai/api/v1`
**Swagger UI:** `http://localhost:3000/docs`
**Date:** 2026-07-26

---

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

Obtain a token via `POST /auth/login` or `POST /auth/register`.

---

## Response Format

All responses return JSON. Errors follow a consistent structure:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Description of the error"
}
```

---

## Endpoints

### Auth

---

#### `POST /auth/register`

Register a new user account.

**Request Body**

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | `string` | Yes | Valid email address |
| `password` | `string` | Yes | Min 8 chars, must include a number |

```json
{
  "email": "farmer@example.com",
  "password": "SecurePass1!"
}
```

**Response `201 Created`**

```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "farmer@example.com",
  "token": "eyJhbGc..."
}
```

**Errors:** `400` (validation), `409` (email already registered)

---

#### `POST /auth/login`

Authenticate and receive a JWT.

**Request Body**

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | `string` | Yes | Registered email |
| `password` | `string` | Yes | Account password |

**Response `200 OK`**

```json
{
  "token": "eyJhbGc...",
  "expiresIn": 86400
}
```

**Errors:** `400` (validation), `401` (invalid credentials)

---

### Plots

---

#### `POST /plots` 🔒

Register a new farm boundary.

**Request Body**

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | `string` | Yes | Human-readable plot name |
| `boundary` | `GeoJSON Polygon` | Yes | Farm boundary as a GeoJSON Polygon object |
| `cropType` | `string` | No | Crop being grown (e.g., `maize`, `tomato`, `wheat`) |
| `growthStage` | `string` | No | Current growth stage (e.g., `seedling`, `vegetative`, `flowering`, `harvest`) |

**Request Example**

```json
{
  "name": "North Maize Field",
  "boundary": {
    "type": "Polygon",
    "coordinates": [
      [
        [36.820, -1.290],
        [36.830, -1.290],
        [36.830, -1.300],
        [36.820, -1.300],
        [36.820, -1.290]
      ]
    ]
  },
  "cropType": "maize",
  "growthStage": "vegetative"
}
```

**Response `201 Created`**

```json
{
  "id": "a7c3f1d0-...",
  "name": "North Maize Field",
  "centroid": {
    "lat": -1.295,
    "lng": 36.825
  },
  "cropType": "maize",
  "growthStage": "vegetative",
  "createdAt": "2026-07-26T00:00:00Z"
}
```

**Errors:** `400` (invalid GeoJSON schema), `401` (unauthorized), `422` (invalid geometry)

---

#### `GET /plots` 🔒

List all plots belonging to the authenticated user.

**Query Parameters**

| Param | Type | Default | Description |
|---|---|---|---|
| `page` | `integer` | `1` | Page number |
| `limit` | `integer` | `20` | Results per page (max: 100) |

**Response `200 OK`**

```json
{
  "data": [
    {
      "id": "a7c3f1d0-...",
      "name": "North Maize Field",
      "cropType": "maize",
      "growthStage": "vegetative",
      "centroid": { "lat": -1.295, "lng": 36.825 },
      "createdAt": "2026-07-26T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 3
  }
}
```

---

#### `GET /plots/:plotId` 🔒

Get details of a specific plot, including its full boundary GeoJSON.

**Path Parameters**

| Param | Type | Description |
|---|---|---|
| `plotId` | `UUID` | The unique plot identifier |

**Response `200 OK`**

```json
{
  "id": "a7c3f1d0-...",
  "name": "North Maize Field",
  "boundary": {
    "type": "Polygon",
    "coordinates": [...]
  },
  "centroid": { "lat": -1.295, "lng": 36.825 },
  "cropType": "maize",
  "growthStage": "vegetative",
  "createdAt": "2026-07-26T00:00:00Z",
  "updatedAt": "2026-07-26T00:00:00Z"
}
```

**Errors:** `401`, `403` (not owner), `404` (not found)

---

#### `PATCH /plots/:plotId` 🔒

Update a plot's metadata or boundary.

**Request Body** *(all fields optional)*

| Field | Type | Description |
|---|---|---|
| `name` | `string` | Updated plot name |
| `boundary` | `GeoJSON Polygon` | Updated farm boundary |
| `cropType` | `string` | Updated crop type |
| `growthStage` | `string` | Updated growth stage |

**Response `200 OK`** — Returns the updated plot object.

**Errors:** `400`, `401`, `403`, `404`, `422`

---

#### `DELETE /plots/:plotId` 🔒

Soft-delete a plot (sets `deleted_at`). The plot will no longer appear in listings or advisory queries.

**Response `204 No Content`**

**Errors:** `401`, `403`, `404`

---

### IoT Soil Telemetry & AI Diagnostics

---

#### `POST /telemetry` 🔒

Ingest real-time soil telemetry from an IoT gateway or field sensor.

**Request Body**

```json
{
  "plotId": "a7c3f1d0-...",
  "sensorId": "IOT-SOIL-NODE-894",
  "moisturePct": 34.2,
  "phLevel": 6.4,
  "nitrogenMg": 42.0,
  "phosphorusMg": 18.5,
  "potassiumMg": 165.0,
  "soilTempC": 22.8
}
```

**Response `201 Created`**

```json
{
  "id": "tel-901...",
  "status": "ingested",
  "alertsTriggered": 0,
  "recordedAt": "2026-07-26T00:30:00Z"
}
```

---

#### `POST /diagnose` 🔒

Upload a leaf/crop image for instant AI/ML computer vision disease classification and treatment protocol generation.

**Request:** `multipart/form-data` or JSON with `imageBase64`.

**Request Body (JSON format)**

```json
{
  "plotId": "a7c3f1d0-...",
  "cropType": "maize",
  "imageBase64": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

**Response `200 OK`**

```json
{
  "id": "diag-101",
  "plotId": "a7c3f1d0-...",
  "diagnosisName": "Northern Corn Leaf Blight (Exserohilum turcicum)",
  "confidenceScore": 0.948,
  "severity": "moderate",
  "detectedSymptoms": [
    "Elliptical grayish-green lesions on middle leaves",
    "Necrotic leaf tissue along margins"
  ],
  "remedySteps": [
    "Apply systemic fungicide (Azoxystrobin + Difenoconazole) at 200ml/ha.",
    "Prune and safely burn infected lower canopy leaves."
  ],
  "scannedAt": "2026-07-26T08:30:00Z"
}
```

---

### Advisor

---

#### `GET /advisor/:plotId` 🔒

Retrieve the full agricultural advisory for a registered plot.

Returns a 5-day forecast, active alerts, and recommended actions based on the registered crop type and growth stage.

**Path Parameters**

| Param | Type | Description |
|---|---|---|
| `plotId` | `UUID` | The unique plot identifier |

**Response `200 OK`**

```json
{
  "plotId": "a7c3f1d0-...",
  "generatedAt": "2026-07-26T06:00:00Z",
  "crop": {
    "type": "maize",
    "growthStage": "vegetative"
  },
  "forecast": {
    "provider": "openweathermap",
    "fetchedAt": "2026-07-26T05:45:00Z",
    "days": [
      {
        "date": "2026-07-26",
        "tempMin": 14.2,
        "tempMax": 26.8,
        "precipitation": 2.4,
        "humidity": 72,
        "windSpeed": 2.1,
        "conditions": "light_rain"
      },
      {
        "date": "2026-07-27",
        "tempMin": 12.4,
        "tempMax": 29.7,
        "precipitation": 0.0,
        "humidity": 58,
        "windSpeed": 3.5,
        "conditions": "clear"
      }
    ]
  },
  "alerts": [
    {
      "id": "f9a1b2c3-...",
      "type": "heat_stress",
      "severity": "high",
      "date": "2026-07-27",
      "message": "Maximum temperature of 29.7°C on 2026-07-27 exceeds the vegetative-stage maize heat tolerance threshold of 27°C. Risk of leaf scorch and reduced photosynthesis."
    }
  ],
  "recommendations": [
    "Apply 20mm of irrigation on the evening of 2026-07-26 to pre-empt heat stress.",
    "Monitor for signs of leaf curl and wilting on 2026-07-27.",
    "Avoid applying nitrogen fertiliser until temperatures normalize."
  ]
}
```

**Errors:** `401`, `403`, `404` (plot not found), `503` (weather data unavailable)

---

### Health

---

#### `GET /health`

Public health check endpoint.

**Response `200 OK`**

```json
{
  "status": "ok",
  "db": "connected",
  "version": "1.0.0",
  "timestamp": "2026-07-26T00:00:00Z"
}
```

---

## Rate Limits

| Tier | Limit |
|---|---|
| Unauthenticated | 30 requests / minute per IP |
| Authenticated | 200 requests / minute per user |
| ETL / Data endpoints | 1,000 requests / minute per API key |

Rate limit headers are included in all responses:

```
X-RateLimit-Limit: 200
X-RateLimit-Remaining: 197
X-RateLimit-Reset: 1753574520
```

---

## Webhooks (Phase 2)

Register a webhook URL to receive push notifications when alerts are generated for your plots.

**Webhook Payload (POST to your URL):**

```json
{
  "event": "alert.created",
  "timestamp": "2026-07-27T04:00:00Z",
  "data": {
    "plotId": "a7c3f1d0-...",
    "plotName": "North Maize Field",
    "alert": {
      "type": "frost_risk",
      "severity": "critical",
      "date": "2026-07-28",
      "message": "Minimum temperature of -1.2°C forecast for 2026-07-28. Immediate action required to protect crop."
    }
  }
}
```

Your endpoint must respond with HTTP 2xx within 10 seconds, or the delivery will be retried up to 3 times with exponential backoff.

---

## Crop Types & Growth Stages

### Supported Crop Types (v1.0)

| Crop Type | Key |
|---|---|
| Maize / Corn | `maize` |
| Tomato | `tomato` |
| Wheat | `wheat` |
| Bean | `bean` |
| Rice | `rice` |
| Sorghum | `sorghum` |
| Potato | `potato` |
| Cabbage | `cabbage` |

### Supported Growth Stages

| Stage | Key |
|---|---|
| Seedling / Germination | `seedling` |
| Vegetative | `vegetative` |
| Flowering / Pollination | `flowering` |
| Fruit Set / Grain Fill | `grain_fill` |
| Maturity / Harvest | `harvest` |

---

## GeoJSON Polygon Requirements

All `boundary` fields must conform to the [GeoJSON specification (RFC 7946)](https://datatracker.ietf.org/doc/html/rfc7946):

- Coordinates in `[longitude, latitude]` order (WGS84 / EPSG:4326)
- Polygon ring must be **closed** (first and last coordinate identical)
- Minimum **4 coordinate pairs** (3 unique points + closing point)
- No self-intersecting rings
- Maximum **10,000 coordinate pairs** per polygon

---

*Last Updated: 2026-07-26 | Maintainer: Cultiva-AI Engineering*
