# SpaceRender — Chat History Summary

## Project Overview
**SpaceRender** is a spacecraft design tool that lets users configure mission parameters through a wizard, run a deterministic rule engine, generate 3D renders via the Marble API (WorldLabs), and view results on a dashboard.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, Three.js (@react-three/fiber), Lovable Cloud (Supabase)

---

## Chat Timeline

### 1. Marble API Integration
- Connected to the WorldLabs Marble API (`https://api.worldlabs.ai/marble/v1/`)
- Enabled Lovable Cloud for backend functionality
- Stored the Marble API key as a secret (`MARBLE_API_KEY`)

### 2. Asynchronous Generation Flow
Implemented a sequential, deterministic pipeline triggered by "Generate Design":
1. Deterministic spacecraft engine computes design outputs
2. Prompt builder formats results for the Marble API
3. Backend edge function (`/api/marble-generate`) calls Marble API
4. Response (3D model data) is stored alongside design outputs
5. Loading spinner shown during generation
6. Results dashboard renders all stored data

**Constraints enforced:** No computation in UI components; all logic in functions/API calls; sequential and deterministic flow.

### 3. Render History Tab
- Added a history tab using **localStorage** (per-browser persistence)
- Users can browse previous renders and iterate on them
- Seeded with two example renders:
  - `https://marble.worldlabs.ai/create/049e8649-50fc-4820-9c63-de164aaa4ea5`
  - `https://marble.worldlabs.ai/world/e9e0e601-0d54-4866-93b6-fc94e3670a0d`

### 4. Cost Estimation Model
Extended the rule engine with a deterministic cost breakdown:

| Component | Scaling Factor |
|-----------|---------------|
| **Payload Cost** | Optical: $15M, Comms: $10M, Radar: $35M |
| **Bus Cost** | Scales with total spacecraft mass |
| **Launch Cost** | <500kg rideshare ($5–10M), 500–1500kg medium ($10–25M), >1500kg heavy ($50M+) |
| **Operations Cost** | Annual rate × mission duration (3/5/7 years by baseline) |
| **Total Cost** | Sum of all components |

### 5. Mission Timeline Model
7-phase deterministic timeline scaling with baseline size and payload complexity:

| Phase | Duration (scales with size) |
|-------|---------------------------|
| Concept | 3–6 months |
| Preliminary Design (PDR) | 6–12 months |
| Detailed Design (CDR) | 6–12 months (+2 months for radar) |
| Build & Integration | 12–24 months |
| Testing & Validation | 6–12 months |
| Launch Preparation | 3–6 months |
| Operations | 3–7 years |

### 6. Data Format Standardization
Refactored cost and timeline outputs to flat structures:

**Cost Breakdown:**
- `payloadCost`, `busCost`, `launchCost`, `operationsCost`, `totalCost`

**Timeline:**
- `conceptPhase` (months), `designPhase` (months), `buildPhase` (months), `testingPhase` (months), `launchPrep` (months), `operations` (years)

### 7. Determinism Verification
Confirmed all cost and timeline values are fully deterministic:
- No `Math.random()` calls
- All outputs derived from explicit rules based on mass, payload type, baseline, and mission duration
- Identical inputs always produce identical outputs

### 8. Codebase Export
- Generated `SpaceRender.zip` for local download (excludes `node_modules`, lock files, `.env`)

---

## Key Files

| File | Purpose |
|------|---------|
| `src/lib/spacecraft-engine.ts` | Deterministic rule engine (mass, power, cost, timeline) |
| `src/lib/spacecraft-types.ts` | TypeScript interfaces for all design data |
| `src/lib/marble-prompt.ts` | Prompt builder for Marble API |
| `src/lib/render-history.ts` | localStorage history with seeded examples |
| `src/hooks/useSpacecraftDesigner.ts` | State management for the design flow |
| `src/components/spacecraft/MissionWizard.tsx` | 4-step configuration wizard |
| `src/components/spacecraft/ResultsDashboard.tsx` | Results display (costs, timeline, 3D viewer) |
| `src/components/spacecraft/RenderHistory.tsx` | History tab UI |
| `src/components/spacecraft/SpacecraftViewer.tsx` | Three.js 3D model viewer |
| `supabase/functions/marble-generate/index.ts` | Edge function proxying Marble API calls |

---

## Design Constraints
1. **Deterministic** — no randomness anywhere in the engine
2. **Separation of concerns** — no computation in UI components
3. **Sequential flow** — generate → prompt → API → store → display
4. **Realistic values** — order-of-magnitude accurate costs and timelines
5. **Per-browser history** — localStorage, not server-side
