const Energy = require('../models/EnergyData');

// =======================
// GET KPI DASHBOARD
// =======================
exports.getKPI = async (req, res) => {
    try {

        const userId = req.user.id;

        // récupérer données utilisateur
        const data = await Energy.find({ userId });

        // si aucune donnée
        if (!data.length) {
            return res.json({
                totalConsumption: 0,
                totalCost: 0,
                averageConsumption: 0,
                totalSavings: 0,
                roi: 0,
                anomalies: 0,
                count: 0,
                chartData: []
            });
        }

        // =======================
        // KPI Calculs
        // =======================

        const totalConsumption = data.reduce(
            (sum, d) => sum + d.consumption,
            0
        );

        const totalCost = data.reduce(
            (sum, d) => sum + d.cost,
            0
        );

        const averageConsumption =
            totalConsumption / data.length;

        // économies simulées
        const totalSavings = totalCost * 0.15;

        // ROI
        const roi = (
            (totalSavings / totalCost) * 100
        ).toFixed(2);

        // détection anomalies
        const anomalies = data.filter(
            d => d.consumption > 1000
        ).length;

        // =======================
        // Chart Data
        // =======================

        const chartData = data.map(item => ({
            date: item.createdAt,
            consumption: item.consumption,
            cost: item.cost
        }));

        // =======================
        // Response API
        // =======================

        res.json({
            totalConsumption,
            totalCost,
            averageConsumption,
            totalSavings,
            roi,
            anomalies,
            count: data.length,
            chartData
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
};