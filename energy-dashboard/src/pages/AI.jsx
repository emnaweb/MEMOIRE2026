import { useState, useEffect } from "react";
import { aiAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function AI() {
  const { user } = useAuth();

  // ── States ──────────────────────────────────────────────
  const [activeTab, setActiveTab]         = useState("anomaly");
  const [prediction, setPrediction]       = useState(null);
  const [suggestions, setSuggestions]     = useState([]);
  const [chatHistory, setChatHistory]     = useState([]);
  const [question, setQuestion]           = useState("");
  const [loadingChat, setLoadingChat]     = useState(false);
  const [loadingPred, setLoadingPred]     = useState(false);
  const [anomalyForm, setAnomalyForm]     = useState({
    consumption: 800, voltage: 220, current: 3.6, powerFactor: 0.95
  });
  const [anomalyResult, setAnomalyResult] = useState(null);
  const [loadingAnomaly, setLoadingAnomaly] = useState(false);
  const [training, setTraining]           = useState(false);
  const [trainMsg, setTrainMsg]           = useState("");

  // ── Effects ─────────────────────────────────────────────
  useEffect(() => {
    aiAPI.getSuggestions().then((d) => setSuggestions(d.suggestions || []));
  }, []);

  // ── Handlers ────────────────────────────────────────────
  async function handleDetectAnomaly() {
    setLoadingAnomaly(true);
    setAnomalyResult(null);
    try {
      const result = await aiAPI.detectAnomaly(anomalyForm);
      setAnomalyResult(result);
    } catch {
      setAnomalyResult({ error: "Erreur de connexion au service IA" });
    }
    setLoadingAnomaly(false);
  }

  async function handleGetPrediction() {
    setLoadingPred(true);
    setPrediction(null);
    try {
      const result = await aiAPI.getPrediction(24);
      setPrediction(result);
    } catch {
      setPrediction({ error: "Erreur de connexion au service IA" });
    }
    setLoadingPred(false);
  }

  async function handleChat(q) {
    const msg = q || question;
    if (!msg.trim()) return;
    setLoadingChat(true);
    setQuestion("");
    setChatHistory((prev) => [...prev, { role: "user", text: msg }]);
    try {
      const result = await aiAPI.chat(msg);
      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", text: result.answer },
      ]);
    } catch {
      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", text: "Erreur de connexion au service IA." },
      ]);
    }
    setLoadingChat(false);
  }

  async function handleTrain(type) {
    setTraining(true);
    setTrainMsg("");
    try {
      const fn     = type === "anomaly" ? aiAPI.trainAnomaly : aiAPI.trainPrediction;
      const result = await fn();
      setTrainMsg(result.message || "Entraînement terminé");
    } catch {
      setTrainMsg("Erreur lors de l'entraînement");
    }
    setTraining(false);
  }

  // ── Styles ──────────────────────────────────────────────
  const s = {
    page       : { padding: "24px", maxWidth: "1100px", margin: "0 auto", fontFamily: "Arial, sans-serif" },
    title      : { fontSize: "22px", fontWeight: "bold", color: "#111827", marginBottom: "6px" },
    subtitle   : { color: "#6B7280", fontSize: "14px", marginBottom: "24px" },
    tabs       : { display: "flex", gap: "8px", marginBottom: "24px", borderBottom: "2px solid #E5E7EB", paddingBottom: "0" },
    tab        : (active) => ({
      padding: "10px 20px", cursor: "pointer", fontWeight: active ? "bold" : "normal",
      color: active ? "#0F766E" : "#6B7280", borderBottom: active ? "2px solid #0F766E" : "2px solid transparent",
      marginBottom: "-2px", background: "none", border: "none", fontSize: "14px"
    }),
    card       : { background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "20px" },
    label      : { display: "block", fontSize: "12px", color: "#6B7280", marginBottom: "4px", marginTop: "12px" },
    input      : { width: "100%", padding: "8px 12px", border: "1px solid #D1D5DB", borderRadius: "8px", fontSize: "14px", boxSizing: "border-box" },
    btn        : (color="#0F766E") => ({
      padding: "10px 20px", background: color, color: "#fff", border: "none",
      borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "14px", marginTop: "16px"
    }),
    badge      : (color) => ({
      display: "inline-block", padding: "4px 12px", borderRadius: "20px", fontSize: "12px",
      fontWeight: "bold", background: color === "critical" ? "#FEE2E2" : color === "warning" ? "#FEF3C7" : "#D1FAE5",
      color: color === "critical" ? "#DC2626" : color === "warning" ? "#D97706" : "#059669"
    }),
    grid2      : { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
    statBox    : { background: "#F9FAFB", borderRadius: "8px", padding: "16px", textAlign: "center" },
    statVal    : { fontSize: "24px", fontWeight: "bold", color: "#0F766E" },
    statLabel  : { fontSize: "12px", color: "#6B7280", marginTop: "4px" },
    chatBox    : { height: "360px", overflowY: "auto", border: "1px solid #E5E7EB", borderRadius: "8px", padding: "16px", marginBottom: "12px", background: "#F9FAFB" },
    bubble     : (role) => ({
      maxWidth: "80%", padding: "10px 14px", borderRadius: "12px", marginBottom: "10px",
      fontSize: "14px", lineHeight: "1.5",
      background: role === "user" ? "#0F766E" : "#fff",
      color: role === "user" ? "#fff" : "#111827",
      marginLeft: role === "user" ? "auto" : "0",
      boxShadow: "0 1px 2px rgba(0,0,0,0.08)", border: role === "assistant" ? "1px solid #E5E7EB" : "none"
    }),
    chatInput  : { display: "flex", gap: "8px" },
    trainBtn   : { padding: "6px 14px", background: "#F3F4F6", border: "1px solid #D1D5DB", borderRadius: "6px", cursor: "pointer", fontSize: "12px", color: "#374151" },
    predBar    : (val, max) => ({
      height: "8px", borderRadius: "4px", background: "#0F766E",
      width: `${Math.min(100, (val / max) * 100)}%`, transition: "width 0.3s"
    }),
  };

  // ── Render ──────────────────────────────────────────────
  return (
    <div style={s.page}>
      <div style={s.title}>🤖 Intelligence Artificielle</div>
      <div style={s.subtitle}>Détection d'anomalies · Prédiction · Assistant NLP</div>

      {/* Tabs */}
      <div style={s.tabs}>
        {[
          { key: "anomaly",    label: "🔍 Détection Anomalies" },
          { key: "prediction", label: "📈 Prédiction" },
          { key: "assistant",  label: "💬 Assistant NLP" },
        ].map((t) => (
          <button key={t.key} style={s.tab(activeTab === t.key)} onClick={() => setActiveTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── TAB 1 : ANOMALIE ── */}
      {activeTab === "anomaly" && (
        <div>
          <div style={s.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <b style={{ fontSize: "16px" }}>Tester une mesure</b>
              <button style={s.trainBtn} disabled={training} onClick={() => handleTrain("anomaly")}>
                {training ? "Entraînement..." : "⚙️ Entraîner le modèle"}
              </button>
            </div>
            {trainMsg && <div style={{ marginTop: "8px", color: "#0F766E", fontSize: "13px" }}>✓ {trainMsg}</div>}

            <div style={s.grid2}>
              {[
                { key: "consumption", label: "Consommation (W)", step: 10 },
                { key: "voltage",     label: "Tension (V)",       step: 1  },
                { key: "current",     label: "Courant (A)",       step: 0.1},
                { key: "powerFactor", label: "Facteur puissance", step: 0.01},
              ].map((f) => (
                <div key={f.key}>
                  <label style={s.label}>{f.label}</label>
                  <input
                    style={s.input} type="number" step={f.step}
                    value={anomalyForm[f.key]}
                    onChange={(e) => setAnomalyForm({ ...anomalyForm, [f.key]: parseFloat(e.target.value) })}
                  />
                </div>
              ))}
            </div>

            <button style={s.btn()} onClick={handleDetectAnomaly} disabled={loadingAnomaly}>
              {loadingAnomaly ? "Analyse en cours..." : "🔍 Analyser"}
            </button>
          </div>

          {anomalyResult && !anomalyResult.error && (
            <div style={s.card}>
              <b style={{ fontSize: "16px" }}>Résultat de l'analyse</b>
              <div style={{ marginTop: "16px", display: "flex", alignItems: "center", gap: "16px" }}>
                <span style={s.badge(anomalyResult.severity)}>
                  {anomalyResult.severity?.toUpperCase()}
                </span>
                <span style={{ fontSize: "14px", color: "#374151" }}>{anomalyResult.message}</span>
              </div>
              <div style={{ ...s.grid2, marginTop: "16px" }}>
                <div style={s.statBox}>
                  <div style={s.statVal}>{anomalyResult.score?.toFixed(3)}</div>
                  <div style={s.statLabel}>Score d'anomalie</div>
                </div>
                <div style={s.statBox}>
                  <div style={{ ...s.statVal, color: anomalyResult.isAnomaly ? "#DC2626" : "#059669" }}>
                    {anomalyResult.isAnomaly ? "⚠️ Anomalie" : "✅ Normal"}
                  </div>
                  <div style={s.statLabel}>Statut</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2 : PREDICTION ── */}
      {activeTab === "prediction" && (
        <div>
          <div style={s.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <b style={{ fontSize: "16px" }}>Prédiction sur 24 heures</b>
              <button style={s.trainBtn} disabled={training} onClick={() => handleTrain("prediction")}>
                {training ? "Entraînement..." : "⚙️ Entraîner le modèle"}
              </button>
            </div>
            {trainMsg && <div style={{ marginTop: "8px", color: "#0F766E", fontSize: "13px" }}>✓ {trainMsg}</div>}

            <button style={s.btn()} onClick={handleGetPrediction} disabled={loadingPred}>
              {loadingPred ? "Calcul en cours..." : "📈 Lancer la prédiction"}
            </button>
          </div>

          {prediction && !prediction.error && (
            <div>
              <div style={{ ...s.grid2, marginBottom: "16px" }}>
                {[
                  { label: "Prochaine heure", value: `${prediction.nextHour} W` },
                  { label: "Total jour suivant", value: `${(prediction.nextDayTotal/1000).toFixed(2)} kWh` },
                  { label: "Moyenne actuelle", value: `${prediction.currentAvg} W` },
                  { label: "Tendance", value: prediction.trend === "hausse" ? "📈 Hausse" : "📉 Baisse" },
                ].map((s2, i) => (
                  <div key={i} style={s.card}>
                    <div style={s.statVal}>{s2.value}</div>
                    <div style={s.statLabel}>{s2.label}</div>
                  </div>
                ))}
              </div>

              <div style={s.card}>
                <b style={{ fontSize: "14px", marginBottom: "16px", display: "block" }}>
                  Courbe de prédiction — 24 prochaines heures
                </b>
                {prediction.predictions?.slice(0, 24).map((val, i) => {
                  const max = Math.max(...prediction.predictions.slice(0, 24));
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                      <span style={{ fontSize: "11px", color: "#6B7280", width: "40px" }}>H+{i + 1}</span>
                      <div style={{ flex: 1, background: "#F3F4F6", borderRadius: "4px", height: "8px" }}>
                        <div style={s.predBar(val, max)}/>
                      </div>
                      <span style={{ fontSize: "11px", color: "#374151", width: "60px", textAlign: "right" }}>{val} W</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {prediction?.error && (
            <div style={{ ...s.card, color: "#DC2626" }}>⚠️ {prediction.error}</div>
          )}
        </div>
      )}

      {/* ── TAB 3 : ASSISTANT NLP ── */}
      {activeTab === "assistant" && (
        <div style={s.card}>
          <b style={{ fontSize: "16px" }}>💬 Assistant IA — Energy AI</b>
          <p style={{ fontSize: "13px", color: "#6B7280", margin: "6px 0 16px" }}>
            Posez vos questions sur la consommation énergétique en langage naturel.
          </p>

          {/* Suggestions */}
          {chatHistory.length === 0 && (
            <div style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "12px", color: "#6B7280", marginBottom: "8px" }}>Questions suggérées :</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {suggestions.map((s2, i) => (
                  <button
                    key={i}
                    onClick={() => handleChat(s2)}
                    style={{ padding: "6px 12px", background: "#F0FDF4", border: "1px solid #10B981", borderRadius: "20px", fontSize: "12px", color: "#065F46", cursor: "pointer" }}
                  >
                    {s2}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat history */}
          <div style={s.chatBox}>
            {chatHistory.length === 0 && (
              <div style={{ textAlign: "center", color: "#9CA3AF", marginTop: "40px" }}>
                <div style={{ fontSize: "32px" }}>🤖</div>
                <div style={{ fontSize: "14px", marginTop: "8px" }}>
                  Bonjour ! Je suis votre assistant Energy AI.<br/>
                  Comment puis-je vous aider ?
                </div>
              </div>
            )}
            {chatHistory.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={s.bubble(msg.role)}>
                  {msg.role === "assistant" && <span style={{ fontWeight: "bold", color: "#0F766E", fontSize: "11px", display: "block", marginBottom: "4px" }}>🤖 Assistant</span>}
                  {msg.text}
                </div>
              </div>
            ))}
            {loadingChat && (
              <div style={{ display: "flex" }}>
                <div style={s.bubble("assistant")}>
                  <span style={{ color: "#9CA3AF" }}>En train de répondre...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div style={s.chatInput}>
            <input
              style={{ ...s.input, margin: 0 }}
              placeholder="Posez votre question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleChat()}
            />
            <button
              style={{ ...s.btn(), marginTop: 0, padding: "10px 16px" }}
              onClick={() => handleChat()}
              disabled={loadingChat}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </div>
  );
}