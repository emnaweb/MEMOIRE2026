require('dotenv').config(); // 🔥 DOIT ÊTRE PREMIÈRE LIGNE

const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const app = require('./app');
const mongoose = require('mongoose');

const PORT = process.env.PORT || 5000;

console.log("JWT CHECK =", process.env.JWT_SECRET); // 🔥 DEBUG IMPORTANT

// Create raw HTTP server so Socket.io can attach to it
const httpServer = http.createServer(app);

// =======================
// SOCKET.IO SETUP
// =======================
const io = new Server(httpServer, {
    cors: {
        origin: "*", // tighten in production
        methods: ["GET", "POST"]
    }
});

// Authenticate socket connections using the same JWT as REST API
io.use((socket, next) => {
    try {
        const token = socket.handshake.auth?.token;

        if (!token) {
            return next(new Error("No token provided"));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id;

        next();
    } catch (error) {
        next(new Error("Invalid or expired token"));
    }
});

io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: user ${socket.userId}`);

    // Join a private room scoped to this user
    socket.join(`user:${socket.userId}`);

    socket.on('disconnect', () => {
        console.log(`🔌 Socket disconnected: user ${socket.userId}`);
    });
});

// Make io accessible in controllers via req.app.get('io')
app.set('io', io);

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected ✅");

        httpServer.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Socket.io ready ⚡`);
        });
    })
    .catch(err => console.log(err));