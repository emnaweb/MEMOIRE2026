// controllers/iotController.js
const EnergyData    = require("../models/EnergyData");
const Notification  = require("../models/Notifcation");
const axios         = require("axios");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// ─── Appel FastAPI — Détection anomalie ─────────────────────
async function callAnomalyDetection(data) {
  try {
    const response = await axios.post(
      `${AI_SERVICE_URL}/api/ai/anomaly/detect`,
      {
        consumption : data.consumption || 0,
        voltage     : data.voltage     || 220,
        current     : data.current     || 0,
        powerFactor : data.powerFactor || 1,
      },
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    console.log("[AI] Service FastAPI non disponible — anomalie ignorée");
    return null;
  }
}

// ─── Appel FastAPI — Entraînement auto (optionnel) ──────────
async function callAutoTrain() {
  try {
    await axios.post(`${AI_SERVICE_URL}/api/ai/anomaly/train`, {}, { timeout: 10000 });
    console.log("[AI] Modèle anomalie ré-entraîné automatiquement");
  } catch {
    // silencieux
  }
}

// ─── Calcul statut consommation ─────────────────────────────
function computeStatus(consumption) {
  if (consumption > 1000) return "critical";
  if (consumption > 700)  return "warning";
  return "normal";
}

// ─── Controller principal — POST /api/iot/send ──────────────
const sendIoTData = async (req, res) => {
  try {
    const {
      deviceId, consumption, voltage, current,
      temperature, cost, powerFactor, frequency,
      energy, apparent, reactive
    } = req.body;

    const userId = req.user.id;

    // 1. Calcul statut de base
    let status = computeStatus(consumption || 0);

    // 2. Appel FastAPI pour détection IA (non bloquant)
    const aiResult = await callAnomalyDetection({
      consumption, voltage, current, powerFactor
    });

    // 3. Si l'IA détecte une anomalie plus grave, on prend son résultat
    if (aiResult && aiResult.isAnomaly) {
      if (aiResult.severity === "critical") status = "critical";
      else if (aiResult.severity === "warning" && status === "normal") status = "warning";
    }

    // 4. Sauvegarde en base
    const energyData = await EnergyData.create({
      deviceId    : deviceId    || "device-001",
      consumption : consumption || 0,
      voltage     : voltage     || 0,
      current     : current     || 0,
      temperature : temperature || 0,
      cost        : cost        || 0,
      powerFactor : powerFactor || 1,
      frequency   : frequency   || 50,
      energy      : energy      || 0,
      apparent    : apparent    || 0,
      reactive    : reactive    || 0,
      status,
      aiAnomaly   : aiResult?.isAnomaly  || false,
      aiScore     : aiResult?.score      || 0,
      userId,
    });

    // 5. Créer notification si anomalie détectée
    if (status === "warning" || status === "critical") {
      const notification = await Notification.create({
        userId,
        deviceId  : deviceId || "device-001",
        title     : status === "critical"
          ? "⚠️ Anomalie critique détectée"
          : "⚡ Consommation élevée",
        message   : aiResult?.isAnomaly
          ? `IA a détecté une anomalie (score: ${aiResult.score?.toFixed(3)}) — Consommation: ${consumption}W`
          : `Consommation anormale détectée: ${consumption}W`,
        severity  : status,
        aiDetected: aiResult?.isAnomaly || false,
      });

      // 6. Émettre via Socket.io en temps réel
      const io = req.app.get("io");
      if (io) {
        io.to(`user:${userId}`).emit("notification:new", {
          ...notification.toObject(),
          aiResult,
        });

        // Émettre aussi la mise à jour des données en temps réel
        io.to(`user:${userId}`).emit("energy:new", {
          ...energyData.toObject(),
          aiResult,
        });
      }
    }

    // 7. Auto-entraînement tous les 100 enregistrements
    const count = await EnergyData.countDocuments({ userId });
    if (count % 100 === 0) {
      callAutoTrain(); // non bloquant
    }

    res.status(201).json({
      success  : true,
      data     : energyData,
      aiResult : aiResult || { message: "Service IA non disponible" },
    });

  } catch (error) {
    console.error("[IoT] Erreur:", error.message);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

module.exports = { sendIoTData };