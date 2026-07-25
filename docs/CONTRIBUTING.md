# Contributing Guide

**Product:** Cultiva-AI (GeoCrops-Core)
**Date:** 2026-07-26

---

## Welcome

Thank you for your interest in contributing to Cultiva-AI. This guide covers everything you need to know to set up a development environment, follow our conventions, and submit quality contributions.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Project Structure](#project-structure)
4. [Development Workflow](#development-workflow)
5. [Code Style & Conventions](#code-style--conventions)
6. [Testing](#testing)
7. [Pull Request Process](#pull-request-process)
8. [Commit Message Convention](#commit-message-convention)
9. [Environment Variables](#environment-variables)
10. [Reporting Issues](#reporting-issues)

---

## Prerequisites

Ensure the following tools are installed before getting started:

| Tool | Version | Purpose |
|---|---|---|
| Node.js | ≥ 20.x LTS | Backend and frontend runtime |
| npm | ≥ 10.x | Package management |
| Docker | Latest stable | Local PostgreSQL + PostGIS container |
| Docker Compose | v2+ | Container orchestration |
| Git | ≥ 2.40 | Version control |

---

## Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/essiebx/Cultiva-AI.git
cd Cultiva-AI
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Open `.env` and fill in the required values (see [Environment Variables](#environment-variables) below).

### 3. Start the Database

```bash
docker-compose up -d postgres
```

This spins up a PostgreSQL 16 container with the PostGIS extension enabled.

Verify it's running:
```bash
docker-compose ps
```

### 4. Install Backend Dependencies & Run Migrations

```bash
cd backend
npm install
npx prisma migrate dev --name init
```

### 5. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 6. Start Development Servers

**Backend** (runs on port 3000):
```bash
cd backend
npm run dev
```

**Frontend** (runs on port 5173):
```bash
cd frontend
npm run dev
```

The API Swagger UI will be available at: `http://localhost:3000/docs`

---

## Project Structure

```
cultiva-ai/
├── backend/          # Node.js + Fastify API (TypeScript)
│   ├── prisma/       # Database schema and migrations
│   └── src/          # Application source code
├── frontend/         # React 19 + Vite + Tailwind SPA
│   └── src/          # Application source code
└── docs/             # Project documentation
```

See [SDD.md](./SDD.md) for the full directory breakdown.

---

## Development Workflow

We follow a **feature-branch workflow**:

1. Create a branch from `main` for your feature or fix:
   ```bash
   git checkout -b feat/plot-boundary-validation
   ```
2. Make your changes, writing tests as you go.
3. Run linting and tests locally before pushing.
4. Open a Pull Request against `main`.
5. Request review from at least one maintainer.
6. Address feedback, squash commits if needed, and merge.

### Branch Naming Convention

| Type | Format | Example |
|---|---|---|
| Feature | `feat/<short-description>` | `feat/etl-weather-cache` |
| Bug fix | `fix/<short-description>` | `fix/centroid-null-pointer` |
| Docs | `docs/<short-description>` | `docs/api-reference-update` |
| Chore | `chore/<short-description>` | `chore/update-dependencies` |
| Refactor | `refactor/<short-description>` | `refactor/advisor-service` |

---

## Code Style & Conventions

### TypeScript (Backend & Frontend)

- **Formatter:** Prettier (configuration in `.prettierrc`)
- **Linter:** ESLint with TypeScript plugin
- **Rules:**
  - No `any` types — use proper generics or `unknown`
  - All functions must have explicit return types
  - Prefer `const` over `let`; never use `var`
  - Use `async/await` over raw Promises
  - Prefer named exports over default exports for utilities and services

Run formatting and linting:
```bash
npm run lint
npm run format
```

### File Naming

| Context | Convention | Example |
|---|---|---|
| React components | `PascalCase.tsx` | `PlotCard.tsx` |
| Hooks | `camelCase.ts` | `usePlots.ts` |
| Services / utilities | `camelCase.service.ts` | `advisor.service.ts` |
| API routes | `camelCase.routes.ts` | `plots.routes.ts` |
| Zod schemas | `camelCase.schema.ts` | `plot.schema.ts` |

### SQL / Prisma

- Always use parameterized queries (`prisma.$queryRaw` tagged templates) — never string-interpolate user input into SQL.
- Add `created_at` and `updated_at` timestamps to all new tables.
- Name indexes as `idx_<table>_<column>`.

---

## Testing

We require tests for all non-trivial logic. Tests live alongside the code they test, using `*.test.ts` or `*.spec.ts` suffixes.

### Backend

```bash
cd backend
npm test
```

- **Unit tests:** Target advisory engine logic and data transformation functions.
- **Integration tests:** Use Supertest against a test PostgreSQL DB spun up via Docker.

### Frontend

```bash
cd frontend
npm test
```

- **Component tests:** Vitest + React Testing Library.
- **E2E tests:** Playwright (see `playwright.config.ts`).

### Coverage Targets

| Area | Minimum Coverage |
|---|---|
| Advisory Engine | 80% |
| API Routes (integration) | All happy paths + key error paths |
| Frontend components | Core user flows |

---

## Pull Request Process

1. **Title:** Follow the commit convention format: `feat: add heat stress alert delivery`.
2. **Description:** Fill in the PR template:
   - What does this PR do?
   - How to test it locally?
   - Screenshots (for UI changes)
   - Related issue number (`Closes #42`)
3. **Checklist before requesting review:**
   - [ ] Tests added / updated
   - [ ] Linting passes (`npm run lint`)
   - [ ] No secrets or API keys committed
   - [ ] Documentation updated if applicable
   - [ ] Migration added for schema changes
4. All PRs require at least **1 approving review** before merge.
5. Squash and merge is preferred to keep a clean main branch history.

---

## Commit Message Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(optional scope): <short description>

[optional body]

[optional footer: Closes #issue]
```

### Types

| Type | When to use |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation changes only |
| `style` | Formatting, missing semicolons (no logic change) |
| `refactor` | Code restructure without behaviour change |
| `test` | Adding or fixing tests |
| `chore` | Build process, tooling, dependency updates |
| `perf` | Performance improvement |

**Examples:**
```
feat(plots): add soft-delete with audit trail
fix(etl): handle null centroid on degenerate polygon
docs(api): add webhook payload examples
chore(deps): upgrade Fastify to 5.8.4
```

---

## Environment Variables

Create a `.env` file from `.env.example`. Required variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string — `postgresql://user:pass@localhost:5432/cultivaai` |
| `JWT_PRIVATE_KEY` | RS256 PEM private key for signing JWTs |
| `JWT_PUBLIC_KEY` | RS256 PEM public key for verifying JWTs |
| `WEATHER_API_KEY` | API key from your weather provider |
| `WEATHER_PROVIDER` | `openweathermap` or `openmeteo` |
| `CORS_ORIGIN` | Frontend origin, e.g. `http://localhost:5173` |
| `NODE_ENV` | `development` or `production` |

**Generating RS256 Keys (development):**
```bash
# Generate private key
openssl genrsa -out private.pem 2048

# Derive public key
openssl rsa -in private.pem -pubout -out public.pem
```

Copy the contents into the `.env` file (use `\n` for newlines in single-line format).

> **Never commit `.env` or any key files to the repository.**

---

## Reporting Issues

Please use GitHub Issues to report bugs or request features.

**For bugs, include:**
- Steps to reproduce
- Expected behaviour
- Actual behaviour
- Environment (OS, Node version, Docker version)
- Relevant logs or error messages

**For feature requests, include:**
- Problem you're trying to solve
- Proposed solution
- Any alternatives considered

---

*Cultiva-AI Engineering Team | Questions? Open a Discussion on GitHub.*
