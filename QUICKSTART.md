# MicroBrawl Quick Start Guide

## Prerequisites

- **Node.js** 18+ and npm/yarn
- **Rust** 1.70+ (install from [rustup.rs](https://rustup.rs/))
- **Expo CLI** (optional, for React Native): `npm install -g expo-cli`

## Quick Setup

### 1. Backend Setup

```bash
cd backend
cargo build
cargo run
```

The server will start on `http://localhost:3000`

### 2. Frontend Setup

```bash
cd frontend
npm install
# Create .env file with: WS_URL=ws://localhost:3000/ws
npx expo start
```

### 3. Running on Device

- **iOS**: Press `i` in Expo CLI or scan QR code with Expo Go app
- **Android**: Press `a` in Expo CLI or scan QR code with Expo Go app

## Testing the Connection

1. Start the backend server
2. Start the frontend app
3. Tap "Quick Play" - you should see "Finding opponent..."
4. Open the app on a second device/emulator and tap "Quick Play"
5. Both devices should connect and start a match

## Game Controls

- **Left Side**: Joystick for movement
- **Right Side**: 
  - 👊 L / 👊 R: Left/Right punch
  - 🛡️: Block (hold)
  - 💨: Dodge (tap)

## Troubleshooting

### Backend won't start
- Check if port 3000 is available
- Ensure Rust is installed: `rustc --version`
- Try: `cargo clean && cargo build`

### Frontend won't connect
- Verify backend is running
- Check `.env` file has correct `WS_URL`
- For physical devices, use your computer's IP: `ws://192.168.x.x:3000/ws`

### WebSocket errors
- Ensure firewall allows connections on port 3000
- For production, use `wss://` (secure WebSocket) with TLS

## Next Steps

- Add 3D models (GLTF format) in `frontend/src/models/`
- Implement AI bot for practice mode
- Add sound effects and music
- Optimize for 60 FPS on lower-end devices
- Add match history and statistics


