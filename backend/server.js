const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "20kb" }));

const RED_FLAG_SYMPTOMS = new Set([
  "chest pain",
  "shortness of breath",
  "loss of consciousness",
  "seizures",
  "bleeding",
  "allergic reaction",
]);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "HospiFinder guidance API" });
});

app.post("/analyze", (req, res) => {
  const { symptoms, emergencyType = "", details = "" } = req.body || {};

  if (!Array.isArray(symptoms) || symptoms.length === 0) {
    return res.status(400).json({ error: "Select at least one symptom." });
  }

  if (
    symptoms.length > 30 ||
    !symptoms.every((item) => typeof item === "string" && item.trim().length > 0 && item.length <= 100) ||
    typeof emergencyType !== "string" ||
    emergencyType.length > 80 ||
    typeof details !== "string" ||
    details.length > 2000
  ) {
    return res.status(400).json({ error: "Invalid input. Please check the submitted information." });
  }

  const normalizedSymptoms = [...new Set(symptoms.map((item) => item.trim().toLowerCase()))];
  const hasRedFlag = normalizedSymptoms.some((item) => RED_FLAG_SYMPTOMS.has(item));

  // This is a conservative rule-based warning, not a medical assessment or diagnosis.
  const result = hasRedFlag
    ? {
        urgency: "emergency",
        title: "Potential emergency warning",
        message: "One or more selected symptoms can be associated with time-critical conditions. Do not wait for an app assessment. Call 112 now or seek immediate emergency medical care.",
      }
    : {
        urgency: "not_assessed",
        title: "No automated assessment available",
        message: "This prototype cannot determine how serious these symptoms are. Contact a qualified healthcare professional promptly, and call emergency services if symptoms are severe, worsening, or you are concerned about immediate danger.",
      };

  return res.json({
    ...result,
    received: {
      symptomCount: normalizedSymptoms.length,
      emergencyTypeProvided: Boolean(emergencyType.trim()),
      additionalDetailsProvided: Boolean(details.trim()),
    },
    disclaimer: "This rule-based demonstration is not clinically validated. It cannot diagnose, rule out an emergency, recommend treatment, or replace professional medical assessment.",
  });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  return res.status(500).json({ error: "Unexpected server error." });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`HospiFinder guidance API listening on port ${PORT}`);
  });
}

module.exports = app;
