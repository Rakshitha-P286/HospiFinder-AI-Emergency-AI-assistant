import { useState } from "react";
import API_URL from "./api";

const SYMPTOMS = [
  "Chest Pain", "Shortness of Breath", "Severe Headache", "High Fever",
  "Dizziness", "Nausea / Vomiting", "Abdominal Pain", "Bleeding",
  "Burns", "Fracture / Bone Pain", "Allergic Reaction",
  "Loss of Consciousness", "Seizures", "Difficulty Swallowing",
  "Vision Problems", "Numbness / Tingling",
];

const translations = {
  en: {
    title: "Smart Emergency Guidance",
    subtitle: "When Every Second Matters",
    help: "Get Help Now",
    call112: "Call 112",
    call108: "Call 108",
    emergency: "Emergency type (optional)",
    symptoms: "Select symptoms",
    details: "Additional details",
    analyze: "Check guidance",
    loading: "Contacting the guidance service…",
    result: "Guidance result",
    disclaimer: "This tool cannot diagnose, rule out an emergency, locate live hospital availability, or dispatch an ambulance. If someone may be in immediate danger, call emergency services now.",
    error: "Could not reach the service. Please try again or contact emergency services directly.",
    new: "Start again",
  },
  hi: {
    title: "स्मार्ट आपातकालीन मार्गदर्शन",
    subtitle: "जब हर सेकंड महत्वपूर्ण हो",
    help: "अभी सहायता प्राप्त करें",
    call112: "112 पर कॉल करें",
    call108: "108 पर कॉल करें",
    emergency: "आपातकाल का प्रकार (वैकल्पिक)",
    symptoms: "लक्षण चुनें",
    details: "अतिरिक्त जानकारी",
    analyze: "मार्गदर्शन देखें",
    loading: "मार्गदर्शन सेवा से संपर्क हो रहा है…",
    result: "मार्गदर्शन परिणाम",
    disclaimer: "यह टूल बीमारी का निदान नहीं करता और एम्बुलेंस नहीं भेजता। तत्काल खतरे की स्थिति में अभी आपातकालीन सेवाओं को कॉल करें।",
    error: "सेवा से संपर्क नहीं हो सका। कृपया फिर प्रयास करें या सीधे आपातकालीन सेवाओं को कॉल करें।",
    new: "फिर से शुरू करें",
  },
  kn: {
    title: "ಸ್ಮಾರ್ಟ್ ತುರ್ತು ಮಾರ್ಗದರ್ಶನ",
    subtitle: "ಪ್ರತಿ ಕ್ಷಣವೂ ಮುಖ್ಯ",
    help: "ಈಗ ಸಹಾಯ ಪಡೆಯಿರಿ",
    call112: "112 ಗೆ ಕರೆ ಮಾಡಿ",
    call108: "108 ಗೆ ಕರೆ ಮಾಡಿ",
    emergency: "ತುರ್ತು ಪ್ರಕಾರ (ಐಚ್ಛಿಕ)",
    symptoms: "ಲಕ್ಷಣಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    details: "ಹೆಚ್ಚುವರಿ ವಿವರಗಳು",
    analyze: "ಮಾರ್ಗದರ್ಶನ ಪರಿಶೀಲಿಸಿ",
    loading: "ಮಾರ್ಗದರ್ಶನ ಸೇವೆಯನ್ನು ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ…",
    result: "ಮಾರ್ಗದರ್ಶನ ಫಲಿತಾಂಶ",
    disclaimer: "ಈ ಸಾಧನವು ರೋಗನಿರ್ಣಯ ಮಾಡುವುದಿಲ್ಲ ಅಥವಾ ಆಂಬುಲೆನ್ಸ್ ಕಳುಹಿಸುವುದಿಲ್ಲ. ತಕ್ಷಣದ ಅಪಾಯವಿದ್ದರೆ ತುರ್ತು ಸೇವೆಗಳಿಗೆ ಕರೆ ಮಾಡಿ.",
    error: "ಸೇವೆಯನ್ನು ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ನೇರವಾಗಿ ತುರ್ತು ಸೇವೆಗಳಿಗೆ ಕರೆ ಮಾಡಿ.",
    new: "ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ",
  },
};

const buttonStyle = {
  border: 0, borderRadius: 12, padding: "13px 18px",
  color: "white", fontWeight: 700, cursor: "pointer",
};

function App() {
  const [language, setLanguage] = useState("en");
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [emergencyType, setEmergencyType] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const t = translations[language];

  const toggleSymptom = (symptom) => {
    setSelectedSymptoms((current) =>
      current.includes(symptom)
        ? current.filter((item) => item !== symptom)
        : [...current, symptom]
    );
    setResult(null);
    setError("");
  };

  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      window.alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === "hi" ? "hi-IN" : language === "kn" ? "kn-IN" : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event) => {
      setDetails((current) =>
        [current, event.results[0][0].transcript].filter(Boolean).join(" ")
      );
    };
    recognition.onerror = () => setError("Voice input failed. You can type the details instead.");
    recognition.onend = () => setListening(false);

    try {
      recognition.start();
    } catch {
      setListening(false);
      setError("Voice input could not start. Please try again.");
    }
  };

  const analyzeEmergency = async () => {
    if (selectedSymptoms.length === 0) {
      window.alert("Please select at least one symptom.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          emergencyType,
          details,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Request failed");
      }
      setResult(data);
    } catch (requestError) {
      setError(requestError.message || t.error);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelectedSymptoms([]);
    setEmergencyType("");
    setDetails("");
    setResult(null);
    setError("");
  };

  return (
    <main style={{
      minHeight: "100vh", padding: "28px 18px 60px",
      color: "#f8fafc", fontFamily: "Arial, sans-serif",
      background: "linear-gradient(145deg,#081120,#0f172a,#111827)",
    }}>
      <header style={{ maxWidth: 1050, margin: "0 auto", textAlign: "center", padding: "38px 0 28px" }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value)}
            style={{ padding: 10, borderRadius: 9, background: "#111827", color: "white", border: "1px solid #475569" }}>
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="kn">ಕನ್ನಡ</option>
          </select>
        </div>
        <h1 style={{ fontSize: "clamp(32px,6vw,54px)", marginBottom: 12 }}>{t.title}</h1>
        <p style={{ color: "#cbd5e1", fontSize: 19 }}>{t.subtitle}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
          <a href="tel:112" style={{ ...buttonStyle, background: "#b91c1c", textDecoration: "none" }}>📞 {t.call112}</a>
          <a href="tel:108" style={{ ...buttonStyle, background: "#c2410c", textDecoration: "none" }}>📞 {t.call108}</a>
        </div>
      </header>

      <section style={{ maxWidth: 950, margin: "22px auto", padding: "clamp(20px,4vw,38px)", borderRadius: 22, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}>
        <h2>🚨 Emergency information</h2>
        <p style={{ color: "#cbd5e1", lineHeight: 1.6 }}>{t.disclaimer}</p>

        <label htmlFor="emergency-type" style={{ display: "block", marginTop: 24, marginBottom: 8 }}>{t.emergency}</label>
        <select id="emergency-type" value={emergencyType} onChange={(e) => setEmergencyType(e.target.value)}
          style={{ width: "100%", padding: 14, borderRadius: 10, background: "#111827", color: "white", border: "1px solid #475569" }}>
          <option value="">Select an option</option>
          <option value="Cardiac">Cardiac</option>
          <option value="Neurology">Neurology</option>
          <option value="Respiratory">Respiratory</option>
          <option value="Trauma">Trauma</option>
          <option value="Burns">Burns</option>
          <option value="Other">Other / Not sure</option>
        </select>

        <h3 style={{ marginTop: 28 }}>{t.symptoms} *</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {SYMPTOMS.map((symptom) => {
            const active = selectedSymptoms.includes(symptom);
            return (
              <button key={symptom} type="button" aria-pressed={active} onClick={() => toggleSymptom(symptom)}
                style={{ ...buttonStyle, background: active ? "#1d4ed8" : "#1e293b", border: active ? "2px solid #93c5fd" : "1px solid #475569" }}>
                {symptom}
              </button>
            );
          })}
        </div>

        <label htmlFor="details" style={{ display: "block", marginTop: 28, marginBottom: 8 }}>{t.details}</label>
        <textarea id="details" value={details} onChange={(e) => setDetails(e.target.value)}
          placeholder="Describe what is happening, when it started, and any relevant details…"
          rows={5} style={{ boxSizing: "border-box", width: "100%", padding: 14, borderRadius: 10, background: "#111827", color: "white", border: "1px solid #475569", resize: "vertical" }} />
        <button type="button" onClick={startVoiceInput} style={{ ...buttonStyle, marginTop: 12, background: listening ? "#b91c1c" : "#334155" }}>
          {listening ? "🎤 Listening…" : "🎤 Speak details"}
        </button>

        <button type="button" disabled={loading} onClick={analyzeEmergency}
          style={{ ...buttonStyle, display: "block", width: "100%", marginTop: 24, padding: 17, background: loading ? "#475569" : "#1d4ed8", fontSize: 17 }}>
          {loading ? t.loading : `🔍 ${t.analyze}`}
        </button>

        {error && <p role="alert" style={{ marginTop: 18, color: "#fecaca", background: "#7f1d1d55", padding: 14, borderRadius: 10 }}>{error === "Failed to fetch" ? t.error : error}</p>}

        {result && (
          <section aria-live="polite" style={{ marginTop: 28, padding: 22, borderRadius: 16, background: result.urgency === "emergency" ? "#7f1d1d66" : "#1e3a5f88", border: "1px solid #64748b" }}>
            <h2>{t.result}</h2>
            <h3>{result.title}</h3>
            <p style={{ lineHeight: 1.7 }}>{result.message}</p>
            {result.urgency === "emergency" && (
              <a href="tel:112" style={{ ...buttonStyle, display: "inline-block", marginTop: 10, background: "#b91c1c", textDecoration: "none" }}>📞 Call 112</a>
            )}
            <p style={{ marginTop: 18, color: "#cbd5e1", fontSize: 14 }}>{result.disclaimer}</p>
            <button type="button" onClick={reset} style={{ ...buttonStyle, marginTop: 14, background: "#334155" }}>{t.new}</button>
          </section>
        )}
      </section>
      <footer style={{ maxWidth: 950, margin: "20px auto", textAlign: "center", color: "#94a3b8", fontSize: 13, lineHeight: 1.6 }}>
        HospiFinder AI is an educational prototype. It does not provide medical diagnosis, live hospital search, or ambulance dispatch.
      </footer>
    </main>
  );
}

export default App;
