# 🏃 Temple Run 3D – Infinite Runner

An immersive **Temple Run-style infinite runner** built with **Three.js**, featuring a realistic 3D jungle temple environment, animated character, obstacle dodging, coin collection, and progressive difficulty — all running in the browser.

![Tech Stack](https://img.shields.io/badge/Three.js-3D-green) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Project Structure](#-project-structure)
- [Technologies Used](#-technologies-used)
- [How to Run](#-how-to-run)
- [Controls](#-controls)
- [Game Mechanics](#-game-mechanics)
- [Build Steps](#-build-steps)
- [Code Architecture](#-code-architecture)
- [Credits](#-credits)

---

## 🎮 Overview

This is a browser-based 3D infinite runner game where the player controls a character sprinting down an endless jungle temple pathway. The player must dodge obstacles by jumping, sliding, or switching lanes while collecting spinning golden coins to increase their score. The game ends when the player collides with an obstacle.

The entire scene is procedurally generated with:
- A **10-unit-wide stone road** made of 3 seamlessly looping segments
- **Ancient temple pillars** with moss, vines, and decorative rings
- **Jungle vegetation** (low-poly trees and bushes) flanking the track
- **HDR skybox** from a real rainforest environment map
- **Dynamic lighting** with directional, fill, and rim lights
- **Atmospheric particles** (fireflies and ambient dust)
- **Footstep dust trail** particles that emit at the character's feet

---

## ✨ Features

- **3-Lane Movement System** – Left, Center, Right lanes with smooth lerp transitions
- **Realistic Character** – Animated Soldier GLTF model with Run animation (and Slide/Crouch fallback)
- **3 Obstacle Types**:
  - Fallen tree logs – must **jump over**
  - Tall wooden barriers – must **dodge sideways**
  - Stone archways – must **slide under**
- **Spinning Golden Coins** – Collect for +50 points each with pop-up animation
- **Progressive Difficulty** – Obstacle spawn rate increases with score (2s → 0.8s interval)
- **Box3 Collision Detection** – Per-state hitboxes (running tall, sliding low, jumping elevated)
- **Dynamic Camera FOV** – Subtle pulse at running cadence for speed feel
- **Footstep Dust Particles** – Burst particles at the character's feet while running
- **Touch Swipe Support** – Playable on mobile devices
- **Game Over / Restart** – Full reset with R, Space, or Up Arrow
- **Seamless Infinite Road** – 3 looping road segments with synchronized environment scrolling

---

## 📁 Project Structure

```
templerun3dgamedemo/
├── index.html          # Main HTML file with HUD and Game Over overlay
├── style.css           # Full-screen styling, HUD glassmorphism, Game Over animations
├── main.js             # Complete game logic (Three.js scene, mechanics, loop)
└── readme.md           # This file
```

### File Details

| File | Purpose |
|------|---------|
| `index.html` | Entry point. Contains `<canvas id="game-canvas">`, import map for Three.js CDN, score HUD display, controls hint, and game-over overlay with restart prompt. |
| `style.css` | Full-screen dark layout. HUD with glassmorphism (backdrop-blur, semi-transparent backgrounds). Gold-accented score display. Animated game-over overlay (fade-in + slide-up entrance, pulsing restart hint). Mobile-responsive (hides controls hint on small screens). |
| `main.js` | ~850 lines of ES module JavaScript. Contains: Three.js scene setup, procedural texture generation, environment creation (road, pillars, vegetation), character loading + animation, particle systems, game mechanics (lanes, jump, slide, dodge), obstacle + coin spawning, Box3 collision detection, animation loop with environment scrolling, input handling (keyboard + touch), and game state management. |

---

## 🛠 Technologies Used

| Technology | Version | Purpose |
|------------|---------|---------|
| **Three.js** | r160 | 3D rendering engine |
| **GLTFLoader** | r160 | Load Soldier.glb character model |
| **RGBELoader** | r160 | Load HDR skybox environment map |
| **JavaScript (ES6 Modules)** | – | Game logic, no build tools required |
| **HTML5** | – | Canvas, HUD, UI overlay |
| **CSS3** | – | Styling, animations, glassmorphism |
| **Poly Haven** | – | Free HDR rainforest skybox texture |
| **CDN (unpkg/jsDelivr)** | – | Three.js libraries, Soldier model, brick texture |

---

## 🚀 How to Run

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- Python 3 installed (for the local HTTP server)
- Internet connection (loads assets from CDN)

### Steps

1. **Clone or download** the project folder:
   ```
   cd path/to/templerun3dgamedemo
   ```
   *(Replace `path/to/` with the actual directory where you saved the project)*

2. **Start a local HTTP server** (required for ES modules and CDN imports):
   ```bash
   # Using Python 3:
   python -m http.server 8000
   
   # OR using Node.js (if installed):
   npx serve .
   
   # OR using PHP:
   php -S localhost:8000
   ```

3. **Open your browser** to:
   ```
   http://localhost:8000
   ```

4. **Wait for assets to load** (10-20 seconds depending on connection):
   - HDR skybox (~4MB from polyhaven.com)
   - Soldier.glb character model (~2MB from jsDelivr CDN)
   - Brick texture (optional, from jsDelivr CDN)

5. **Play!** Use the keyboard or touch controls (see [Controls](#-controls) below).

### Troubleshooting

| Issue | Solution |
|-------|----------|
| Blank screen | Ensure you're using a local HTTP server (`file://` won't work for ES modules) |
| Character not appearing | Wait 15-30 seconds for the GLTF model to load from CDN |
| Slow loading | The HDR skybox is ~4MB; it will show a fallback green background while loading |
| Console errors | Open DevTools (F12) → Console to check for specific error messages |

---

## 🎯 Controls

### Keyboard

| Key | Action |
|-----|--------|
| `↑` / `W` / `Space` | **Jump** (or **Restart** on Game Over) |
| `↓` / `S` | **Slide** (or **Fast-Fall** if mid-air) |
| `←` / `A` | **Dodge Left** |
| `→` / `D` | **Dodge Right** |
| `R` | **Restart** (on Game Over) |

### Touch (Mobile)

| Gesture | Action |
|---------|--------|
| Swipe Up | Jump |
| Swipe Down | Slide |
| Swipe Left | Dodge Left |
| Swipe Right | Dodge Right |
| Tap (on Game Over) | Restart |

---

## 🕹 Game Mechanics

### Lane System
The road is divided into **3 lanes** at X positions: `-4` (Left), `0` (Center), `4` (Right). The character moves between lanes with a smooth lerp (0.3 factor ≈ 0.2s transition). Dodging is blocked during slides but allowed during jumps.

### Jump Physics
- **Launch velocity**: 12 units/s upward
- **Gravity**: -20 units/s² downward
- **Peak height**: ~3.6 units (clears fallen logs at 0.44 units)
- **Arc trajectory**: Euler integration per frame

### Slide Mechanics
- **Duration**: 0.7 seconds
- **Visual crouch**: Character Y-scale reduced to 0.5
- **Fast-fall**: Pressing S/↓ while jumping snaps character to ground instantly
- **Hitbox**: Shrinks to 0.5 units tall (from 1.7 units) to clear archways

### Obstacle System

| Type | Visual | Required Action | Hitbox (Y) |
|------|--------|-----------------|------------|
| **LOW** (`OBS_LOW`) | Fallen tree trunk across road | **Jump** over | 0.00 – 0.44 |
| **BLOCK** (`OBS_BLOCK`) | Tall wooden barrier in one lane | **Dodge** sideways | 0.00 – 5.00 |
| **HIGH** (`OBS_HIGH`) | Stone arch across road | **Slide** under | 1.58 – 1.83 |

- Spawn at Z = -20 (far down the track)
- Scroll toward player at the same speed as the road
- Spawn interval decreases from 2.0s to 0.8s as score increases
- Cleaned up when they pass Z = 15 (behind camera)

### Coin System
- **Golden coins** built from TorusGeometry + CircleGeometry discs
- **Spawn** every 1.5–3 seconds in rows of 1–3 coins in random lanes
- **Spinning** animation (Y-axis rotation + X-axis wobble)
- **Collection**: +50 points per coin with pop-up scale animation
- **Cleanup**: Auto-removed at Z > 12 or after collection animation

### Collision Detection
Uses **THREE.Box3.intersectsBox()** with per-state character hitboxes:

| State | Hitbox Height | Top Y | Bottom Y |
|-------|---------------|-------|----------|
| Running | 1.70 units | 1.75 | 0.05 |
| Jumping (peak) | 1.70 units | 5.35 | 3.65 |
| Sliding | 0.50 units | 0.45 | -0.05 |

### Score System
- **Time bonus**: ~10 points per second while alive
- **Coin bonus**: +50 points per coin collected
- **Display**: Gold-accented HUD in top-left corner
- **Game Over**: Shows final score on animated overlay

### Difficulty Progression
- Obstacle spawn interval: `Math.max(0.8, 2.0 - score * 0.002)`
- Starts at 2.0s, reaches minimum 0.8s at 600 points

### Environment Scrolling
- **Road**: 3 segments of 30 units each, looping infinitely
- **Pillars**: 14 pairs recycled when passing Z > 12
- **Vegetation**: Trees and bushes scroll at same rate
- **Texture**: Stone texture scrolls in UV space synchronized to world movement

---

## 🔨 Build Steps

This project was built incrementally through the following phases:

### Phase 1: Foundation (Scene Setup)
1. Created `index.html` with canvas and Three.js import map
2. Set up `main.js` with WebGLRenderer, Scene, PerspectiveCamera
3. Added HDR skybox from Poly Haven (rainforest_trail_4k.hdr)
4. Configured lighting (ambient, directional with shadows, fill, rim)
5. Applied fog for depth atmosphere (`FogExp2`)

### Phase 2: Environment
6. Generated procedural stone/moss texture using Canvas2D noise
7. Created road as PlaneGeometry with scrolling texture
8. Built temple pillars with cylindrical shafts, fluting rings, capitals, moss, and vines
9. Placed 14 pillar pairs along the track with wall segments
10. Added low-poly jungle vegetation (cone trees, sphere bushes)

### Phase 3: Character
11. Loaded Soldier.glb from Three.js examples CDN
12. Scaled and positioned the character on the road center
13. Set up Three.AnimationMixer with looping Run animation
14. Added smooth camera follow (lerp behind and above character)
15. Added dynamic FOV pulse synced to running cadence

### Phase 4: Particles
16. Added firefly particles (120 points with bobbing motion)
17. Added ambient dust particles (500 points slowly rotating)
18. Implemented footstep dust trail (150-particle pool, burst every 0.22s, alternating feet)

### Phase 5: Game Mechanics
19. Defined 3-lane system (`LANES = [-4, 0, 4]`)
20. Implemented jump with gravity physics (JUMP_FORCE=12, JUMP_GRAVITY=-20, peak ~3.6u)
21. Implemented slide with 0.7s timer and fast-fall
22. Added keyboard event listeners (Arrow keys, WASD, Space)
23. Added touch swipe input support
24. Created obstacle spawning with 3 types (LOW, BLOCK, HIGH)
25. Implemented Box3 collision detection with per-state hitboxes
26. Created spinning coin system with collection animation
27. Added score tracking and progressive difficulty

### Phase 6: UI & Polish
28. Designed HUD with glassmorphism (backdrop-blur, semi-transparent)
29. Created game-over overlay with fade/slide animations
30. Made controls hint responsive (hidden on mobile)
31. Refactored road into 3 looping segments
32. Updated camera to rigid follow (strictly behind player)
33. Added slide animation switching from GLTF model

---

## 🏗 Code Architecture

The code in `main.js` follows a modular single-file architecture organized as:

| Section | Lines | Description |
|---------|-------|-------------|
| **Renderer** | 1-10 | WebGLRenderer config (shadows, tone mapping, antialiasing) |
| **Scene** | 12-15 | Scene with fog |
| **Camera** | 17-24 | PerspectiveCamera setup |
| **Skybox** | 26-38 | HDR environment map loading |
| **Lights** | 40-62 | Directional + fill + rim lights with shadow config |
| **Textures** | 64-135 | Procedural stone texture generation + CDN fallback |
| **Road** | 137-178 | 3 looping road segments with borders |
| **Ground** | 180-189 | Jungle floor plane |
| **Pillars** | 191-350 | Temple pillar creation + pair placement |
| **Vegetation** | 352-397 | Trees and bushes |
| **Character** | 398-465 | Soldier.glb loading + animation setup |
| **Particles** | 467-550 | Fireflies, ambient dust, footstep dust |
| **Game State** | 552-558 | PLAYING/OVER enum |
| **Lanes** | 560-563 | 3-lane system |
| **Jump** | 565-570 | Jump physics constants |
| **Slide** | 572-575 | Slide timer constants |
| **Input** | 577-635 | handleJump/handleSlide/handleDodge + keyboard + touch |
| **Game Loop** | 637-674 | triggerGameOver, restartGame |
| **Obstacles** | 676-780 | Obstacle creation, spawning, collision detection |
| **Coins** | 782-860 | Coin creation, spawning, pickup detection |
| **Animate** | 862-... | Main render loop with all scroll/update/render |

---

## 📚 Credits

- **Three.js** – 3D library ([threejs.org](https://threejs.org))
- **Soldier.glb** – Character model from Three.js examples
- **Rainforest Trail HDR** – Skybox from [Poly Haven](https://polyhaven.com/a/rainforest_trail)
- **Brick Texture** – From Three.js examples repository
- **Font** – System UI stack (`system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`)

---

## 📄 License

This project is for educational/demonstration purposes. All external assets belong to their respective owners.
