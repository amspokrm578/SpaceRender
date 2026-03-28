# Spacecraft Design System Rules

## System Overview

This application is a deterministic, state-driven spacecraft design tool.

It simulates early-stage spacecraft mission design using:
- rule-based engineering models
- cost estimation
- timeline modeling
- AI-assisted 3D rendering (Marble)

---

## Core Architecture Principles

1. The system is PARAMETER-DRIVEN
   - All outputs derive from structured inputs
   - No direct manipulation of rendered geometry

2. The 3D model is a VISUAL REPRESENTATION ONLY
   - Never treat mesh or splat data as source of truth

3. All calculations must be:
   - deterministic
   - reproducible
   - explainable

---

## State Model

Centralized application state:

- inputs (mission parameters)
- overrides (user edits)
- design (engineering outputs)
- cost (cost breakdown)
- timeline (mission phases)
- model (Marble render data)
- selectedComponent (UI interaction)

---

## Core Functions

### generateDesign(inputs, overrides)

Computes:
- mass
- power
- solarArrayArea
- coverageScore
- powerMargin
- status
- insights

Rules:
- No randomness
- Based on explicit cause/effect relationships

---

### computeCost(design)

Cost model must follow:

- Payload cost:
  - optical → high
  - radar → very high
  - comms → moderate

- Bus cost scales with mass
- Launch cost tiers:
  - <500 kg → rideshare
  - 500–1500 kg → medium
  - >1500 kg → heavy

- Operations cost scales with mission duration

---

### computeTimeline(design)

Mission phases:
- concept: 3–6 months
- design: 12–24 months
- build:
  - smallsat → 12 months
  - mediumbus → 18 months
  - largebus → 24 months
- testing: 6–12 months
- launch prep: 3–6 months
- operations: 3–5 years

---

### buildMarblePrompt(inputs, design)

Generates structured prompt:

Sections:
- subject
- materials
- geometry
- lighting
- render constraints

Rules:
- Must be deterministic
- Must reflect design outputs

---

## Interaction Model

User interaction must follow:

1. User selects component (via 3D viewer)
2. Component maps to parameter:
   - solar panel → solarArrayArea
   - bus → mass
   - payload → payload config

3. User edits parameter
4. System updates:
   - overrides
   - recomputes design, cost, timeline

---

## Editing Constraints

- NEVER modify 3D mesh directly
- ALWAYS update parameters → recompute
- UI reflects computed values only

---

## Rendering Pipeline

inputs → design → prompt → Marble → model

Optional:
- local Three.js scaling for fast updates
- Marble re-render for accuracy

---

## Engineering Philosophy

This is NOT a visual generator.

This is:
> A lightweight spacecraft design and decision-support system

Focus on:
- tradeoffs
- constraints
- system behavior

---

## Anti-Patterns (DO NOT DO)

- ❌ Do not compute values inside UI components
- ❌ Do not use randomness
- ❌ Do not treat Marble output as editable truth
- ❌ Do not mix UI and business logic

---

## Desired Outcome

The system should behave like:

> A simplified NASA-style mission design interface

Not:
> A generative 3D demo
