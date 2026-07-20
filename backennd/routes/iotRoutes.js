const express = require("express");

const router = express.Router();

const {
    sendIoTData
} = require("../controllers/iotController");

const authMiddleware = require(
    "../middleware/authMiddleware"
);

// POST IOT DATA

router.post(
    "/send",
    authMiddleware,
    sendIoTData
);

module.exports = router;