# SwingVerse Repository Analysis

## Overview
SwingVerse is a WebGL-based 3D game featuring parkour-style movement through a stylized Manhattan-like city. The game includes character customization (outfits, rope colors, different playable characters), racing mechanics, and procedural city generation.

## Architecture

### Core Structure
- **Entry point**: `src/main.js` - Game initialization, loading, rendering loop
- **Player system**: `src/player/` - Character models, movement, animation, clothing
- **Game logic**: `src/game/` - Race mechanics, controls, UI, camera, fiber/rope
- **World generation**: `src/world.js` and `src/island/` - Procedural city building
- **Rendering**: `src/render/` - WebGL rendering pipeline, shaders, post-processing
- **Assets**: `art/`, `data/island/` - Portraits, island data

### Character System

#### People/Characters (src/player/people/)
Each character has:
- **Macro settings** (gender, age, muscle, weight, height, proportions, ethnicity mix)
- **Face targets** (facial feature adjustments)
- **Girth settings** (body part scaling)
- **Custom look module** with: `face()`, `hair()`, `skin`, `shade`, `portrait` (GLSL), `height`, optional `accent` color

**Current Characters:**
1. **Rook** (default, built into scene pack)
2. **Tam** - Buzz cut with pink beanie, broad face
3. **Nia** - High tail with emerald wrap, copper-dyed ends, gold hoops
4. **Kai** - Textured quiff with skin fade, stubble, gold jewelry
5. **Sam** - Short wavy hair, softer features
6. **River** - Braided, athletic build
7. **Night Spider** - Mask character, black suit with red-rimmed white lenses
8. **Crimson Gold** - Mask character, crimson mask with gold lenses
9. **Stealth Blue** - Mask character, midnight blue with cyan-rimmed ice lenses

**Character data sources:**
- `scripts/people/*.json` - Macro/targets/girth data for MakeHuman-based characters
- `src/player/people/*.js` - Procedural hair/face/portrait generation
- `art/people/*.webp` - Portrait images for UI

**Missing portrait files:**
- `art/people/sam.webp` - Referenced but missing
- `art/people/river.webp` - Referenced but missing
- `art/people/nightspider.webp` - Referenced but missing
- `art/people/crimsongold.webp` - Referenced but missing
- `art/people/stealthblue.webp` - Referenced but missing

#### Outfits (src/player/wardrobe.js)
**Available outfits:**
| ID | Name | Unlock |
|---|---|---|
| dusk | Dusk | Always |
| tide | Tide | Always |
| moss | Moss | Always |
| chalk | Chalk | Always |
| ember | Ember | Finish race |
| clay | Clay | Always |
| mist | Mist | Always |
| gold | Gold | Gold time (under 1:30) |

**Outfit structure:** 4 color slots (jacket, lining, trousers, shoes) using Oklab color space for perceptual recoloring

#### Rope Colors (src/game/fiber/webs.js)
- white, blue (default/plain), gold, coral, mint, violet

#### Character-Outfit Mappings (src/player/people/index.js)
| Character | Outfit |
|---|---|
| rook | tide |
| tam | tide |
| nia | chalk |
| kai | moss |
| sam | mist |
| river | mist |
| nightspider | **arachnid** ❌ |
| crimsongold | **venom** ❌ |
| stealthblue | chalk |

**BUG: Missing outfits** - `arachnid` and `venom` don't exist in wardrobe.js!

#### Wardrobe/Closet System (src/game/closet.js)
- Persists to localStorage (`swing-character`)
- Tracks: current person, worn outfit, rope color, earned unlocks (finish, gold)
- Outfit unlocks: `finish` (complete race), `gold` (under 1:30)

### Player Model Pipeline

1. **MakeHuman base** → shaped by macro targets → mapped to game rig
2. **Person building** (`scripts/person.py`):
   - Loads MakeHuman MPFB2 data
   - Applies macro weights (gender, age, muscle, weight, height, proportions, ethnicity)
   - Optionally applies ICT FaceKit scanned face (identity + expression blendshapes)
   - Maps to game skeleton bind pose
   - Exports GLB with skin weights (4 influences max)
3. **Runtime assembly** (`src/player/index.js`):
   - `makePlayer()` loads asset, runs cutting table, figure, tailor, hair, shoes
   - Applies outfit via `dress()` (Oklab color shifting)
   - Adds layers (portrait, accent color)
4. **Animation** (`src/player/movement.js`, `src/player/phases.js`):
   - Motor system for movement physics
   - Phase-based animation (ground, air, swing, climb, swim, dance)
   - Hair spring physics, pose holding

### Key Technical Details

#### Color System (wardrobe.js)
- Uses **Oklab** color space for perceptually uniform recoloring
- `garment()` function determines which garment a painted vertex belongs to
- `tailoring()` creates shift functions per outfit
- `dress()` applies shifts to vertex colors (4 floats: RGB + paint group)
- `restain()` recolors denim texture

#### Face Rendering (portrait GLSL)
- Painted procedurally in fragment shader
- Uses signed distance fields for lines (brows, eyes, nose, lips)
- Expression system: `look` vector (x,y,z,w) for gaze, blink, brow, mouth
- Recognition system for dynamic expressions

#### Hair System
- Procedural generation on scalp surface
- `skull()` computes head surface from skin weights
- `comb()` grows locks along flow fields
- Strands rendered as ribbons with COIL geometry

### Build Pipeline
- **Vite** for development/build
- **Rollup** for production
- Workers for parallel city building (`src/world/offload.js`)
- Meshopt decoder for compressed GLTF
- Custom packing (`src/render/pack.js`)

### Known Issues/Bugs

1. **Missing Outfits**: Characters `nightspider` (arachnid) and `crimsongold` (venom) reference outfits that don't exist in wardrobe.js
2. **Missing Portrait Images**: 5 character portraits referenced but not present in `art/people/`
3. **Jax character removed**: Was in commit 0935d18 but removed in 5d025b3 (files still exist in src/player/people/jax*.js but not in index.js)
4. **River outfit changed**: Was `gold` (locked), now `mist` (always available)

### File Dependencies Graph
```
main.js
├── load.js (scene + person loading)
├── render/index.js (stage, renderer)
├── render/open.js (WebGL context)
├── game/play.js (game loop, player, race)
│   ├── player/index.js (makePlayer)
│   │   ├── player/atelier.js (geometry primitives)
│   │   ├── player/figure.js (body cutting)
│   │   ├── player/tailor.js (clothing geometry)
│   │   ├── player/hair.js (hair generation)
│   │   ├── player/shoes.js
│   │   ├── player/wardrobe.js (outfit colors)
│   │   ├── player/layers.js (shader layers)
│   │   ├── player/people/*.js (character looks)
│   │   └── player/movement.js (animation)
│   ├── game/motor.js (movement physics)
│   ├── game/camera.js (view control)
│   ├── game/routes.js (race courses)
│   └── game/closet.js (wardrobe persistence)
├── world.js (city building)
├── island/ (island map system)
└── vitals.js (telemetry)
```

## Testing/Development Notes
- Run with `npm run dev` (Vite dev server)
- Build with `npm run build`
- Capture mode: `?proof` URL param for automated testing
- `__CAPTURE__` build flag for offline rendering