const axios = require("axios");

// =======================
// JWT TOKEN
// =======================

// Remplacez par votre vrai token
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhMGM2YTJiYTAyNmVlMzVlNTM0MjE4NCIsInJvbGUiOiJtYW5hZ2VyIiwiY29tcGFueU5hbWUiOiJlbW5hIiwiaWF0IjoxNzc5MTk4NTMwLCJleHAiOjE3NzkyODQ5MzB9.KrWBtFOTG1jSraV1yllFdYm-3_vapnRwSUVL94HSrO0";

// =======================
// GENERATE RANDOM DATA
// =======================

function generateIoTData() {

    return {

        deviceId: "ESP32-001",

        consumption:
            Math.floor(Math.random() * 1500),

        cost:
            Math.floor(Math.random() * 500),

        voltage:
            220 + Math.random() * 10,

        temperature:
            20 + Math.random() * 15

    };

}

// =======================
// SEND DATA EVERY 5s
// =======================

setInterval(async () => {

    try {

        const data = generateIoTData();

        const response = await axios.post(

            "http://localhost:5000/api/iot/send",

            data,

            {
                headers: {

                    Authorization:
                        `Bearer ${TOKEN}`

                }
            }

        );

        console.log(
            "IoT data sent:",
            response.data
        );

    } catch (error) {

        console.log(
            "Error:",
            error.response?.data || error.message
        );

    }

}, 5000);