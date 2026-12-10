# RoomCart development guide

## Project layout

- `backend/` — Express + MongoDB API
- `ai-service/` — FastAPI + LangGraph assistant
- `mobile/` — Android app (Expo + React Native + JavaScript)

## Start the services

1. Start MongoDB locally or create a MongoDB Atlas database.
2. Copy `backend/.env.example` to `backend/.env`. Set `MONGODB_URI`, a strong `JWT_SECRET`, and a random `INTERNAL_API_KEY`.
3. In `backend/`, run `npm install`, then `npm run dev`.
4. Copy `ai-service/.env.example` to `ai-service/.env`. Use the exact same `INTERNAL_API_KEY` as the backend and add your Groq API key.
5. In `ai-service/`, create a Python virtual environment, run `pip install -r requirements.txt`, then start with `uvicorn main:app --reload --port 8000`.
6. In `mobile/`, copy `.env.example` to `.env`, set the API URL for your emulator or phone, run `npm install`, then `npx expo start`.

## Android API address

- Android emulator: `http://10.0.2.2:3000`
- Physical phone: `http://<computer-LAN-IPv4>:3000`. Keep both devices on the same Wi-Fi and allow Node.js through the computer firewall.
- Never use `localhost` from the Android app: on the phone/emulator, localhost points to the Android device itself.

## Current implementation limits

- Product search is backed by the repository's mock provider (three sample products), not live retailer APIs.
- Room visualization screen is a UI prototype. The backend only marks a request as pending; no image generation provider is connected yet.
- Full end-to-end testing still requires a reachable MongoDB instance, a valid Groq API key, and installing the mobile/backend/Python dependencies.
