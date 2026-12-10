# RoomCart Android app

This is the first Android frontend pass, built with Expo + React Native + JavaScript. It includes sign-in/register, home, sample product search, AI chat, cart, profile and a room-concept preview screen. Image generation is intentionally a placeholder until that backend integration is implemented.

## Setup

1. Install Node.js LTS and Android Studio (for emulator testing).
2. Open a terminal in this `mobile` folder and run `npm install`.
3. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`:
   - Android emulator: `http://10.0.2.2:3000`
   - Physical phone: `http://YOUR_COMPUTER_LAN_IP:3000` (phone and computer on same Wi-Fi).
4. Start the backend first, then run `npx expo start`.
5. Press `a` in the Expo terminal to launch the Android emulator, or scan the QR code with Expo Go on your Android phone.

## Notes

- The backend currently returns mock development products, not live retailer listings.
- JWTs are stored with Expo SecureStore. Native requests send `Authorization: Bearer ...` and `X-Client-Type: mobile`.
- Do not commit `.env`, real API keys, or production secrets.
