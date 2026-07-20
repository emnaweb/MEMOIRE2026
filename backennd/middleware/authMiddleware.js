const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    try {
        // 1. récupérer header Authorization
        const authHeader = req.header('Authorization');

        if (!authHeader) {
            return res.status(401).json({ message: "Access denied. No token provided." });
        }

        // 2. format attendu : Bearer TOKEN
        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: "Invalid token format" });
        }

        // 3. vérifier token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. injecter user dans req
        req.user = decoded;

        next();

    } catch (error) {
        res.status(401).json({ message: "Invalid or expired token" });
    }
};