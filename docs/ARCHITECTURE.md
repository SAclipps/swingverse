# swingverse Architecture Overview

## High-Level Structure

```
swingverse/
├── src/                    # Client-side game code (Three.js, GLSL)
│   ├── game/               # Gameplay systems (motion, climbing, swimming, etc.)
│   ├── graphics.js         # Renderer setup, post-processing
│   ├── hud.js              # Heads-up display, menus, leaderboards
│   ├── island/             # Course/race system
│   ├── load.js             # Asset loading, scene unpacking
│   ├── main.js             # Entry point
│   ├── map.js              # Minimap
│   ├── perf.js             # Performance monitoring
│   ├── player/             # Character system (rigging, skinning, outfits)
│   ├── probe.js            # Debug/profiling
│   ├── quality.js          # Quality settings
│   ├── render/             # Shaders, materials, post-processing
│   ├── screen.css          # Styles
│   ├── sound/              # Audio synthesis playback
│   ├── sound.js            # Audio engine
│   ├── start.js            # Initialization
│   ├── study.js            # Offline tests
│   ├── vitals.js           # Telemetry
│   ├── world/              # Procedural city generation
│   └── world.js            # World assembly
├── scripts/                # Build & tooling scripts (Node.js)
│   ├── pack.mjs            # Scene binary packer
│   ├── rig.py              # Blender character rigging
│   ├── person.py           # Character body builder (MakeHuman)
│   ├── sound/              # Audio synthesis
│   ├── serve.mjs           # Dev server
│   ├── replay.mjs          # Deterministic replay renderer
│   ├── stats-move.mjs      # D1 database migration
│   └── bench.mjs           # Benchmarks
├── worker/                 # Cloudflare Worker (server)
│   ├── index.js            # Worker entry
│   ├── history.sql         # Race leaderboard schema
│   ├── play.sql            # Play stats schema
│   └── vitals.sql          # Telemetry schema
├── test/                   # Test suites (Playwright, Node)
├── art/                    # Source paintings (sky, murals)
├── out/                    # Generated assets (gitignored)
│   ├── scans/              # Character GLBs
│   ├── sound/              # MP3 audio
│   ├── pack.bin            # Packed scene
│   └── build/              # Vite production build
├── vite.config.js          # Vite configuration
├── wrangler.jsonc          # Cloudflare Worker config
└── package.json
```

## Data Flow

```
Character Pipeline:
  scripts/people/*.json (macro + targets)
         │
         ▼
  scripts/person.py + MPFB2 data
         │
         ▼
  out/scans/people/*.glb
         │
         ▼
  scripts/pack.mjs + art/ + out/scans/Carla.glb
         │
         ▼
  out/pack.bin (single binary: paintings + meshes + walk)
         │
         ▼
  Vite build → out/build/ (served by Worker)

Runtime:
  Worker serves out/build/ + streams out/pack.bin (encrypted per-request)
         │
         ▼
  Browser loads pack.bin → unpacks GLB → assembles character → renders
```

## Key Systems

| System | Files | Description |
|--------|-------|-------------|
| **City Generation** | `src/world/*.js`, `src/world/offloaded.js` | Procedural Brooklyn at dusk; some districts in Web Workers |
| **Character** | `src/player/*.js`, `src/player/people/*.js` | Rigged human, retargeted walk, re-dressed in code |
| **Movement** | `src/game/motion/*.js` | Swinging, climbing, parkour, swimming |
| **Shaders** | `src/render/*.frag`, `src/render/*.js` | Painterly material (wash.frag), post FX (finish.frag) |
| **Audio** | `scripts/sound/`, `src/sound.js` | Synthesized offline, MP3 encoded via FFmpeg |
| **Race** | `src/island/*.js`, `src/hud.js` | Checkpoint race with leaderboards |
| **Delivery** | `src/delivery.js`, `worker/` | Encrypted scene blocks, Cloudflare Worker |

## Build Pipeline

```bash
npm ci                    # Install deps (Node 24+)
npm run sound             # Generate MP3s (needs FFmpeg + libmp3lame)
# Download Renderpeople FBX archives → place in archives/
/path/to/blender -b -P scripts/rig.py -- archives/ out/scans/
npm run pack              # Pack scene + characters → out/pack.bin
npm run build             # Vite production build → out/build/
npm run preview           # Serve locally
npm run deploy            # Pack + build + wrangler deploy
```

## Character System Detail

### 1. Body Models (`scripts/people/*.json`)
Each character has a JSON defining MakeHuman macro/target sliders:
- `macro`: gender, age, muscle, weight, height, proportions, race mix
- `targets`: specific morph targets (cheekbones, chin, nose, etc.)
- `girth`: per-bone scaling
- `grey`: skin greyscale base (150)

### 2. Body Generation (`scripts/person.py`)
- Uses MPFB2 base mesh + targets + rig
- Shapes body via macro/targets
- Retargets onto Carla's bind pose (shared skeleton)
- Writes `out/scans/people/NAME.glb` (no animation, same skeleton)

### 3. Look Modules (`src/player/people/NAME.js`)
Exports `look = { face, hair, skin, portrait, height, accent? }`:
- `face(p, n, weights)`: vertex sculpt (eye sockets, jaw, cheeks)
- `hair(table)`: procedural hair geometry (curls, locs, strands)
- `skin`: base skin hex (or `shade(p)` for per-vertex color)
- `portrait`: GLSL string for painted face (brows, eyes, nose, mouth)
- `height`: figure scale multiplier
- `accent`: optional jacket detail color

### 4. Portrait Shaders (`src/player/people/NAME-features.js`)
GLSL template string painting the face procedurally:
- Brow geometry + animation
- Eye/iris/pupil with gaze
- Nose ridge, nostrils
- Mouth with expression
- Blush, freckles, lighting

### 5. Registration (`src/player/people/index.js`)
Adds character to selectable roster:
```js
{id:'name', picture:url, name:'Display', outfit:'outfitId', look:()=>import('./name.js').then(m=>m.look)}
```

### 6. Outfits (`src/player/wardrobe.js`)
Color sets that re-dye the tailored garments:
```js
{id:'outfitId', name:'Name', jacket:0x..., lining:0x..., trousers:0x..., shoes:0x..., unlock?}
```