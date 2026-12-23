# WOBBLE LAB

**Every challenge is ridiculous. Every mistake is hilarious.**

A vibrant, polished 3D browser obstacle-course game built with **Three.js**, **Vanilla JavaScript**, **Vite**, **HTML/CSS**, and procedural **Web Audio API** sound & music. Prepared for publishing on **CrazyGames**.

---

## Features

- **Cute, Wobbly 3D Character:** Spring-damped wobble physics, squash-and-stretch jumps/landings, blinking expressive goggles, bouncing antenna, dizzy hit stars, and contact shadows.
- **4 Character Skins (1 starter + 3 unlockable):** *Lab Mint*, *Hazard Bot*, *Plasma Violet*, and *Golden Spec* — previewed live on a rotating 3D turntable.
- **12 Distinct Lab Challenge Levels:**
  1. Welcome to Wobble Lab (movement, jumps, bumper)
  2. Giant Hammer (swinging caution hammers)
  3. Vanishing Floor (collapsing fragile tiles)
  4. Slippery Madness (low-friction cryo-ice track)
  5. Bouncy Trouble (vertical spring bounce towers)
  6. Laser Dash (timed neon laser gates & sweeping beams)
  7. Moving Madness (ferries, vertical elevators, diagonal movers)
  8. Don't Fall (collapsing sprint above lava)
  9. The Spin Room (rotating turntables & sweeper arms)
  10. Tiny Targets (precision bullseye cylinders & narrow beam)
  11. Total Chaos (multi-mechanic gauntlet)
  12. The Final Test (ultimate championship course)
- **Procedural Audio & Music:** Catchy upbeat lab-synth soundtrack + jump, landing, bounce, coin combo, bonk, laser, checkpoint, fail, victory, and UI sounds with independent Music/SFX sliders and mute toggle.
- **Local Persistence (`localStorage`):** Unlocked levels, best times, stars earned, coins, skins, and settings saved across sessions.
- **Mobile & Desktop Ready:** Keyboard (`WASD` / `Arrows`, `Space`, `R`, `Esc`) + responsive virtual thumbstick & Jump button + fullscreen toggle.
- **Isolated CrazyGames SDK v3 Adapter:** Calls `init`, `gameplayStart`, `gameplayStop`, and `happytime` cleanly while running smoothly offline/locally.

---

## Project Structure

```text
wobble-lab/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── favicon.svg
│   └── assets/
│       ├── cover-landscape.jpg   (16:9 CrazyGames cover)
│       ├── cover-square.jpg      (1:1 CrazyGames icon/cover)
│       └── cover-portrait.jpg    (2:3 CrazyGames portrait cover)
└── src/
    ├── main.js
    ├── styles/
    │   └── main.css
    ├── core/
    │   ├── GameManager.js
    │   ├── PhysicsController.js
    │   ├── CameraController.js
    │   ├── InputManager.js
    │   ├── AudioManager.js
    │   ├── SaveManager.js
    │   └── CrazyGamesAdapter.js
    ├── world/
    │   ├── TextureFactory.js
    │   ├── ParticleSystem.js
    │   ├── PlayerController.js
    │   ├── ObstacleManager.js
    │   └── EnvironmentBuilder.js
    ├── levels/
    │   ├── levelDefinitions.js
    │   ├── LevelManager.js
    │   ├── ChallengeManager.js
    │   └── ScoreManager.js
    └── ui/
        └── UIManager.js
```

---

## Run Locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

## Build for Production (CrazyGames Upload)

```bash
npm run build
npm run preview
```

Upload the contents of the `dist/` folder as a zip archive to the CrazyGames Developer Portal.

---

## Controls

- **WASD / Arrow Keys:** Move
- **Space:** Jump
- **R:** Quick Restart Level
- **Esc / P:** Pause / Resume
- **Mobile:** Left thumbstick to move, green `JUMP` button to jump, top-right pause/restart buttons.
