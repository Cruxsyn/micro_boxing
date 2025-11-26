# MicroBrawl - 3D Multiplayer Micro Boxing Game

A real-time multiplayer 3D boxing game where players fight in tiny, confined environments like cars, phone booths, elevators, and fridges.

## Tech Stack

- **Frontend**: React Native, Three.js (@react-three/fiber), WebGPU, Zustand
- **Backend**: Rust, Axum, Tokio, WebSockets

## Project Structure

```
/
├── frontend/          # React Native mobile app
│   ├── src/
│   │   ├── components/    # UI components (HUD, menus)
│   │   ├── scenes/       # 3D game scenes
│   │   ├── models/       # 3D asset loaders
│   │   ├── stores/       # Zustand state stores
│   │   ├── network/      # WebSocket client
│   │   └── utils/        # Helper functions
│   ├── App.tsx
│   └── package.json
├── backend/           # Rust server
│   ├── src/
│   │   ├── handlers/     # WebSocket & HTTP handlers
│   │   ├── models/       # Game state structs
│   │   └── main.rs
│   └── Cargo.toml
└── README.md
```

## Setup Instructions

### Prerequisites

- **Frontend**: Node.js 18+, npm/yarn, React Native CLI or Expo CLI
- **Backend**: Rust 1.70+ (install via [rustup.rs](https://rustup.rs/))

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Install dependencies and run:
```bash
cargo build
cargo run
```

The server will start on `http://localhost:3000` (or port specified in `.env`).

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Configure WebSocket URL:
   - Create `.env` file with `WS_URL=ws://localhost:3000/ws` (or your server URL)
   - For production, use `wss://` (secure WebSocket)

4. Run the app:
   - **Expo**: `npx expo start`
   - **Bare React Native**: `npx react-native run-ios` or `npx react-native run-android`

### Connecting Frontend to Backend

1. Ensure backend is running on port 3000 (or your configured port)
2. Update frontend `.env` with the correct WebSocket URL
3. The app will automatically connect when you start a match

## Game Features

- **Real-time Multiplayer**: WebSocket-based 1v1 matches
- **Matchmaking**: Quick pairing with random opponents
- **Multiple Environments**: Car, phone booth, elevator, fridge
- **Physics**: Realistic collisions and interactions
- **Controls**: Touch-based joystick and action buttons
- **Practice Mode**: Fight against AI bot

## Development

### Backend Development

- Run tests: `cargo test`
- Format code: `cargo fmt`
- Lint: `cargo clippy`

### Frontend Development

- Run tests: `npm test`
- Type checking: `npx tsc --noEmit`

## Deployment

### Backend

Deploy to a VPS (e.g., Fly.io, DigitalOcean):
1. Build release: `cargo build --release`
2. Set environment variables
3. Use TLS for production (wss://)

### Frontend

Deploy to app stores:
- **iOS**: Build via Expo or Xcode, submit to App Store
- **Android**: Build APK/AAB, submit to Google Play

## Performance Targets

- **FPS**: 60 FPS on mobile devices
- **Latency**: < 100ms network latency
- **Sync Rate**: 60Hz (every 16ms)

## License

MIT


