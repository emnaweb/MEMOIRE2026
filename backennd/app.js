const express = require('express');
const cors = require('cors');
const kpiRoutes = require('./routes/kpiRoutes');
const authRoutes = require('./routes/authRoutes');
const energyRoutes = require('./routes/energyRoutes');
const iotRoutes = require("./routes/iotRoutes");
const userRoutes = require("./routes/userRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const app = express();

app.use(cors());
app.use(express.json());

// ✅ ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/kpi', kpiRoutes);
app.use('/api/energy', energyRoutes);
app.use("/api/iot", iotRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);

app.get('/', (req, res) => {
    res.send("API Running");
});

module.exports = app;