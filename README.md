# `soc-3d-blueprint` — Interactive 3D SOC Platform Visual Architecture

An interactive, beginner-friendly 3D visual architecture blueprint for the **AI-Powered SOC and Security Monitoring Platform for Intelligent Threat Detection** (`soc-platform`), faithful to `soc-platform-blueprint(1).md`.

This is a **visualization-only** React + TypeScript + Vite + React Three Fiber application. It does not implement the backend SOC platform itself.

## Quick Start

```bash
cd soc-3d-blueprint
npm install
npm run dev
```

Open the local development URL printed by Vite (by default `http://localhost:5173`).

### Typecheck & Production Build

```bash
npm run typecheck
npm run build
```

## Navigation & Controls

- **Rotate 3D scene:** Left-click and drag
- **Pan around scene:** Right-click and drag
- **Zoom in / out:** Mouse scroll wheel or trackpad pinch
- **Select a component:** Click any 3D block (or click it in the right-hand directory) to open its beginner-friendly explanation (*What it does*, *Why it is needed*, *Inputs from*, *Outputs to*, *Term Explained*, and *Blueprint Facts*)
- **Focus camera:** Click **Focus Camera on Component** inside the inspector, or use **Reset Camera**, **Top**, and **Front** in the top bar
- **Navigate 11 Views:** Use the left sidebar (`01`–`11`), the top-right `<` / `>` pager, or **Return to System Overview**
- **MVP vs. Advanced Filter:** Switch between `All Features`, `MVP Core Only`, and `Highlight ADV` in the top bar
- **Guided Event Flow Walkthrough:** On Overview (View 1), End-to-End Data Flow (View 2), and Workflow & RBAC (View 7), click **Follow Event Flow** in the bottom bar to step through the event lifecycle visually
- **Legend:** Click **Legend** in the top bar to view category colors, 3D shape meanings, and arrow types

## Included 11 Architecture Views

1. **Complete 3D System Architecture** — Multi-layered isometric overview across sources, ingestion, Redis Streams, hybrid detection/ML, polyglot storage, FastAPI modular monolith, React UI, RBAC/audit, and Docker Compose.
2. **End-to-End Data Flow** — Event journey from log emission to dual consumers, Rule + ML signals, correlation, incident resolution, audit trail, and reports.
3. **Backend Component Architecture** — FastAPI modular monolith (17 internal domain modules) and 4 runtime process roles (`api`, `pipeline`, `worker`, `beat`).
4. **Log Ingestion & Processing Pipeline** — Per-source API keys, single/batch/raw endpoints, JSON/nginx/sshd parsers, validation, normalization, secret redaction, SHA-256 deduplication, back-pressure (`503`), and DLQ (`soc-dlq-*`).
5. **Detection & AI/ML Architecture** — Versioned rules (threshold, distinct-count, sequence, match, dry-run, shadow mode) + scheduled Isolation Forest (IP-window features, percentile calibration, threshold `τ`, Median/MAD explanations, SHA-256 registry) converging in Correlation & Risk Scoring.
6. **Storage & Database Architecture** — Strict separation between PostgreSQL (state/workflow/audit), OpenSearch (events/search/analytics), and Redis (Streams, windows, cache, Celery broker).
7. **Alert & Incident Management Workflow** — Complete analyst triage-to-closure lifecycle paired with the 4 platform roles (Administrator, SOC Manager, SOC Analyst, Viewer/Auditor).
8. **Security & Authentication Architecture** — Argon2id, short-lived in-memory JWTs, rotating `HttpOnly` refresh cookies with theft detection, deny-by-default RBAC, per-source API keys, rate limiting, hash-chained audit logs, and injection protections.
9. **Frontend & SOC Dashboard Architecture** — React + TypeScript SPA and its 16 screens communicating via a typed OpenAPI client with FastAPI.
10. **Deployment Architecture** — Docker Compose local topology (`frontend`, `api`, `pipeline`, `worker`, `beat`, `migrate`, `postgres`, `opensearch`, `redis`, `mailpit`, `simulator`, `prometheus/grafana`).
11. **MVP vs. Advanced Feature Architecture** — Clear visual separation between required MVP core capabilities and Tier 1–3 post-MVP Advanced features (SSE, TOTP MFA, external TI, Fluent Bit, user-entity ML, MITRE ATT&CK matrix, Sigma import, 4-eyes approval, SLA, SHAP, drift monitoring, SOAR-lite, multi-tenancy, S3, OpenTelemetry, Kubernetes, OIDC).
