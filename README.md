# HospiFinder AI — Emergency Guidance Prototype

HospiFinder is a healthcare-focused web prototype that collects user-selected symptom information and sends it to a small Express API for a limited, rule-based guidance response. The interface includes emergency-call shortcuts and English, Hindi, and Kannada text.

> **Safety notice:** This is an educational prototype, not a medical device, diagnostic system, triage service, or substitute for professional care. Its rules are not clinically validated and cannot determine whether a person is safe. If someone may be in immediate danger, contact emergency services directly. In India, call **112**; **108** may also be available for ambulance services depending on the region. Do not wait for this application.

## Current implementation

### Frontend
- React 19 application built with Vite.
- Symptom selection, optional emergency-type and free-text details.
- English, Hindi, and Kannada interface strings.
- Browser speech input where the Web Speech API is supported and permission is granted.
- Sends the selected information to the backend `POST /analyze` endpoint.
- Provides direct `tel:` links for 112 and 108.

### Backend
- Node.js and Express 5 API.
- `GET /health` returns a basic service-health response.
- `POST /analyze` validates request shape and size, normalizes and deduplicates symptoms, and checks a small fixed set of configured red-flag symptom strings.
- A matching configured red-flag string returns a conservative emergency warning. Other inputs return `not_assessed`; the service does not calculate a medical severity score or diagnose conditions.
- Responses include a disclaimer explaining the limitations of the rule-based demonstration.

The current red-flag matching is exact after trimming and lowercasing. It is not a comprehensive symptom checker and may fail to recognize equivalent wording, misspellings, combinations, or clinically important symptoms. A non-emergency response must never be interpreted as reassurance.

## Technology

| Area | Technology |
|---|---|
| Frontend | React 19, Vite, JavaScript |
| Backend | Node.js, Express 5 |
| Browser speech input | Web Speech API, where supported |
| Backend tests | Node.js built-in test runner |

## Project structure

```text
.
├── .github/
│   └── workflows/
│       └── backend-tests.yml
├── backend/
│   ├── server.js
│   ├── package.json
│   └── test/
│       └── server.test.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        └── main.jsx
```

## Run locally

Prerequisites: Node.js and npm.

### 1. Backend

In a terminal from the repository root:

```bash
cd backend
npm ci
npm test
npm start
```

The API listens on port `5000` by default. Check its health endpoint:

```text
http://localhost:5000/health
```

### 2. Frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Vite prints the local development URL (typically `http://localhost:5173`).

The frontend API base URL is configured in `frontend/src/api.js`. It reads `VITE_API_URL` and falls back to `http://localhost:5000` for local development. Set the variable to the deployed backend origin when deploying the frontend.

## API

### `GET /health`

Returns service status.

### `POST /analyze`

Example request:

```json
{
  "symptoms": ["Chest Pain"],
  "emergencyType": "",
  "details": ""
}
```

The `symptoms` field must be a non-empty array of non-empty strings. The API also limits the number and length of submitted values and returns HTTP 400 for invalid input.

The response includes an `urgency` value, a user-facing message, a small summary of received fields, and a safety disclaimer. `urgency: "emergency"` means only that one of the exact configured red-flag strings matched; `urgency: "not_assessed"` means the application did not assess the symptoms.

## Tests

Run the backend tests with:

```bash
cd backend
npm test
```

The current test suite covers the health route, invalid and malformed requests, configured red-flag matching, and the `not_assessed` response for other symptoms. The tests are not clinical validation.

## Deployment notes

The repository includes a GitHub Actions workflow for backend tests. The frontend is configured as a Vite application. For a hosted setup, deploy the backend and frontend separately and set `VITE_API_URL` to the backend origin in the frontend hosting environment. Confirm CORS and health checks in the actual hosting configuration before relying on a deployment.

## Known limitations

- No machine-learning model or clinically validated medical reasoning is used.
- The configured symptom rules are intentionally narrow and cannot provide reliable triage.
- The API does not return hospital recommendations, verified hospital availability, or ambulance dispatch.
- The current interface provides emergency-call links; it does not contact emergency services on the user's behalf.
- Speech input depends on browser support, microphone permission, and device configuration.
- The service does not store patient records or provide a clinician-facing workflow.

## Contributing

Contributions that improve accessibility, input validation, testing, documentation, and reliability are welcome. Do not add medical claims or actionable clinical instructions without qualified clinical review. Preserve the explicit safety limitations in any user-facing changes.

## License

No license file was present in the repository when this README was updated. Unless a license is added, standard copyright applies and reuse permissions are not explicitly granted.
