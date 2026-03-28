# **Spacecraft Design Generator (Lovable Build Plan)**

## Overview

A clean, modern web application for generating **constraint-aware conceptual spacecraft designs** based on mission parameters.

The app simulates early-stage spacecraft design workflows similar to those used by NASA, using a deterministic rule engine to compute design outputs and tradeoffs.

The application consists of **two main screens** connected by a multi-step wizard flow.

---

# Screen 1: Mission Input (Multi-Step Form)

Create a **stepper wizard UI with a progress indicator** showing 4 steps:

---

## Step 1: Mission Type

Card-based selection:

- Earth Observation
- Communications
- Scientific Research

---

## Step 2: Orbit Parameters

- Slider: **Orbit Altitude (300–1000 km)**
- Display real-time value (e.g., “550 km”)
- Show derived label:
  - LEO (<2000 km)
  - Highlight zone dynamically

---

## Step 3: Payload Configuration

Card-based selection:

- Optical (imaging payload)
- Radar (high power payload)
- Communications relay

If Optical is selected:

- Show additional input:
  - Resolution (meters)

---

## Step 4: Baseline Architecture

- Preset selection:
  - SmallSat
  - MediumBus
  - LargeBus
- Optional: image upload (used only as reference, not required for logic)

---

## Submission

- “Generate Design” button
- On click:
  - Collect all inputs into a structured JSON object
  - Trigger design generation

---

# Spacecraft Design Rule Engine (Core Logic)

Implement a **deterministic rule engine**.

This must be a **pure function**:

- No randomness
- No UI dependencies
- Same input → same output

---

## Inputs

- missionType
- orbitAltitude (km)
- payloadType (optical, radar, comms)
- resolution (optional, optical only)
- baseline (smallsat, mediumbus, largebus)

---

## Outputs

- mass (kg)
- power (W)
- solarArrayArea (m²)
- coverageScore
- powerMargin (%)
- status (feasible, marginal, not_feasible)
- insights (array of strings)

---

## Rules

### 1) Baseline Initialization

Each baseline defines starting mass and power:

- SmallSat → low mass/power
- MediumBus → moderate
- LargeBus → high

---

### 2) Payload Effects

- Optical:
  - Increase mass and power based on resolution
- Radar:
  - Significantly increase mass and power
- Communications:
  - Moderately increase power and mass

---

### 3) Orbit Effects

- Orbit < 500 km:
  - Improves resolution
  - Reduces coverage
- Orbit > 800 km:
  - Improves coverage
  - Reduces imaging detail

---

### 4) Power → Solar Array Relationship

- Solar array size is derived from total power requirement
- Use constant solar flux and efficiency factors

---

### 5) Power Margin Calculation

- Compare generated power vs required power
- Express as percentage

---

### 6) Status Classification

- powerMargin < 0 → ❌ not feasible
- powerMargin < 20% → ⚠️ marginal
- otherwise → ✅ feasible

---

### 7) Insight Generation

For every rule applied, generate a human-readable explanation:

- Example:
  - “Higher resolution payload increased power demand”
  - “Lower orbit improves imaging but reduces coverage”
  - “Power system margin is low, indicating risk during eclipse periods”

---

## Implementation Requirement

- The rule engine must be implemented as a **single function**
- It must run **only when the user clicks “Generate Design”**
- UI components must **not perform calculations**

---

# Screen 2: Results Dashboard

Display results using a **3-section dashboard layout**

---

## 1) Spacecraft Model Viewer

- Use Three.js (React Three Fiber)
- Render a **procedurally generated spacecraft model**

Model parameters:

- Bus size ← derived from mass
- Solar panel size ← derived from solarArrayArea
- Payload module ← based on payloadType

Allow:

- Orbit (camera rotation)
- Zoom
- Pan

---

## 2) Specifications Panel

Display cards for:

- Estimated Mass (kg)
- Power Requirement (W)
- Solar Array Size (m²)
- Orbit Altitude (km)
- Power Margin (%)

---

## 3) Feasibility Status Indicator

Display a badge:

- Green → Feasible
- Yellow → Marginal
- Red → Not Feasible

---

## 4) Tradeoff Insights

Display 3–5 generated insights explaining:

- cause → effect relationships
- engineering tradeoffs

Correct examples:

- “Higher resolution payload increases power and mass requirements”
- “Lower orbit improves imaging resolution but reduces coverage area”
- “Increased power demand requires larger solar arrays”

---

# Behavior & Data Flow

- Store all inputs in a single state object
- On submit:
  - Trigger loading state (~1–1.5s delay)
  - Run rule engine
  - Store results in state
- Navigate to Results Dashboard
- “Modify Design” button:
  - Returns to input screen
  - Preserves previous inputs

---

# State Management Requirements

Use a **centralized state pattern (reducer)**:

- Single source of truth
- No duplicated state
- No derived calculations in UI

---

# Design Style

- Dark theme with accent colors
- Card-based layout
- Subtle borders and shadows
- Clean typography
- Smooth transitions between steps
- Responsive layout

---

# Key Constraints

- No backend required
- All calculations must be client-side
- No randomness in outputs
- Logic must be deterministic and explainable

---

# Final Positioning

This application should feel like:

> A lightweight, explainable spacecraft design tool that models engineering tradeoffs—not just a visual generator.

---