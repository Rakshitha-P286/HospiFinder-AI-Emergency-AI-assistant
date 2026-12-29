# HospiFinder AI — Emergency Assistance Prototype

A healthcare-focused web application prototype designed to help users organize emergency symptom information, view basic guidance, and explore hospital options.

> **Important:** This repository is a prototype, not a medical device or a replacement for professional medical care. It does not provide a clinically validated diagnosis, verify real-time hospital availability, or dispatch an ambulance. In an emergency in India, contact the appropriate emergency service directly (112; ambulance services may also be reachable at 108 depending on the region).

## Overview

The project contains a React frontend and a small Express backend. The current frontend demonstrates an emergency-assistance flow, while the backend exposes a rule-based symptom analysis endpoint.

## Current features

- Symptom selection and a free-text field for additional details.
- Browser speech recognition for entering emergency details (browser support required).
- English, Hindi, and Kannada interface text.
- Quick call links for 112 and 108.
- Demonstration hospital cards and first-aid content in the frontend.
- An Express `POST /analyze` endpoint that applies simple symptom rules and returns a severity label, a specialist category, sample hospital data, and first-aid text.

## Tech stack

- **Frontend:** React 19, Vite, JavaScript, HTML, CSS
- **Backend:** Node.js, Express 5, CORS
- **Browser capability:** Web Speech API (where supported)

## Repository structure

```text
.
├── backend/
│   ├── package.json
│   └── server.js
└── frontend/
    ├── package.json
    └── src/
        ├── App.jsx
        ├── api.js
        └── main.jsx
```

## Run locally

Use Node.js and npm.

### 1. Start the backend

Open a terminal:

```bash
cd backend
npm install
npm start
```

The Express server listens on port `5000`.

### 2. Start the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Vite prints the local development URL in the terminal (usually `http://localhost:5173`).

## Backend endpoint

The backend exposes:

```http
POST http://localhost:5000/analyze
Content-Type: application/json
```

Example request:

```json
{
  "symptoms": ["chest pain", "dizziness"]
}
```

The response contains `severity`, `specialist`, `hospitals`, `firstAid`, and `cprVideo`. The current rules and hospital records are illustrative and should not be used to make real medical decisions.

## Current implementation notes

This is an early-stage project and some UI elements are demonstrations rather than connected services:

- The frontend currently displays hard-coded example hospital information and sample first-aid content.
- The frontend's current analysis interaction is a timed UI demonstration; it does **not** call the Express `/analyze` endpoint yet.
- The backend uses fixed, hand-written symptom rules. It is not an AI/ML diagnostic model.
- Hospital distances, ratings, phone numbers, and availability are not live-verified.
- The ambulance button in the demo does not contact or dispatch emergency services.
- Speech recognition depends on browser support and permissions.

These limitations are documented intentionally so that users and contributors can distinguish implemented behavior from planned work.

## Potential next steps

- Connect the frontend to the backend endpoint and handle loading and error states.
- Replace demonstration hospital records with verified data from a reliable source.
- Remove unsupported or unsafe first-aid instructions and review all emergency guidance with qualified medical professionals.
- Add automated tests for the backend rules and frontend flows.
- Add deployment configuration and environment-based API URLs.

## Contributing

Issues and pull requests are welcome. Please describe the problem, the proposed change, and how it was tested. For changes involving medical or emergency guidance, include appropriate clinical review before presenting the content as actionable advice.

## Disclaimer

HospiFinder AI is an educational software prototype. It is not intended to diagnose, treat, or prevent any disease or medical emergency. Do not delay contacting emergency services or a qualified healthcare professional while using this application.
