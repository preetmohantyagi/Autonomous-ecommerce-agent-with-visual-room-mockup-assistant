const createError = require("../utils/createError");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL;
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY;

async function sendMessageToAI(message) {
    try {
        const response = await fetch(`${AI_SERVICE_URL}/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Internal-Key": INTERNAL_API_KEY
            },
            body: JSON.stringify({ message }),
            signal: AbortSignal.timeout(30000)
        });

        const data = await response.json();

        if (!response.ok) {
            throw createError(
                502,
                "AI service request failed",
                "AI_SERVICE_ERROR"
            );
        }

        return data;

    } catch (error) {
        if (error.statusCode) {
            throw error;
        }

        throw createError(
            502,
            "Unable to connect to AI service",
            "AI_SERVICE_UNAVAILABLE"
        );
    }
}

module.exports = { sendMessageToAI };