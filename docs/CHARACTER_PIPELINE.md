# Character Pipeline

This document details the complete character creation pipeline — from concept to in-game character.

## Overview

Each character has **two independent layers** that work together:

1. **Body Model** — 3D mesh with skeleton (from MakeHuman via Blender)
2. **Look Module** — Procedural face paint + hair geometry (hand-coded JS/GLSL)

They're connected only by sharing the **same skeleton** (Carla's bind pose).

## Pipeline Diagram

```
┌─────────────────────┐
│  scripts/people/    │  JSON: macro sliders + morph targets
│  NAME.json          │
└─────────┬───────────┘
          ▼
┌─────────────────────┐     ┌──────────────────────┐
│  scripts/person.py  │────▶│  out/scans/people/   │
│  + MPFB2 data       │     │  NAME.glb            │
│  (+ FaceKit for     │     │  (mesh, skeleton,    │
│   Kai/River head)   │     │   no animation)      │
└─────────────────────┘     └──────────┬───────────┘
                                        │
          ┌─────────────────────┐       │
          │  scripts/rig.py     │       │
          │  + Renderpeople     │       │
          │  FBX archives       │       │
          └─────────┬───────────┘       │
                    ▼                   ▼
          ┌─────────────────────────────────────┐
          │        scripts/pack.mjs             │
          │  (paintings + Carla.glb + people/*) │
          └──────────────────┬──────────────────┘
                             ▼
                    ┌────────────────┐
                    │ out/pack.bin   │  (single binary resource)
                    └───────┬────────┘
                            ▼
                    ┌────────────────┐
                    │ Vite build     │
                    │ out/build/     │
                    └───────┬────────┘
                            ▼
                    ┌────────────────┐
                    │ Runtime:       │
                    │ - Load pack.bin│
                    │ - Instantiate  │
                    │   character    │
                    │ - Apply look   │
                    │   module       │
                    └────────────────┘
```

## 1. Body Model (JSON → GLB)

### File: `scripts/people/NAME.json`

```json
{
  "macro": {
    "gender": 1.0,       // 0=female, 1=male, 0.5=androgynous
    "age": 0.5,          // 0=child, 1=elder
    "muscle": 0.6,       // 0=thin, 1=muscular
    "weight": 0.5,       // 0=light, 1=heavy
    "height": 0.5,       // 0=short, 1=tall
    "proportions": 0.6,  // limb/torso ratios
    "african": 0.3,      // race blend (sum to ~1)
    "asian": 0.2,
    "caucasian": 0.5
  },
  "targets": {           // Specific morph targets (0-1)
    "cheek/l-cheek-bones-incr": 0.4,
    "chin/chin-prominent-incr": 0.3,
    ...
  },
  "girth": {             // Per-bone scaling (0.9-1.1 typical)
    "thigh": 1.0,
    "calf": 0.95,
    ...
  },
  "grey": 150,           // Skin greyscale (150 default)
  "face": {              // Optional: ICT FaceKit head
    "identity": [...],   // 100 floats
    "expression": {}     // optional
  }
}
```

### Running person.py

```bash
# Standard character (MakeHuman only)
python3 scripts/person.py \
  /opt/mpfb2/src/mpfb/data \
  out/scans/Carla.glb \
  scripts/people/NAME.json \
  out/scans/people/NAME.glb

# Character with FaceKit head (Kai, River)
python3 scripts/person.py \
  /opt/mpfb2/src/mpfb/data \
  out/scans/Carla.glb \
  scripts/people/NAME.json \
  out/scans/people/NAME.glb \
  /opt/ICT-FaceKit/FaceXModel
```

### Output: `out/scans/people/NAME.glb`

- Same skeleton as Carla (shared bind pose)
- No animation (walk comes from Carla)
- Vertices weighted to Carla's bones
- Only visible parts kept (face, hands, lower legs)

## 2. Look Module (Face + Hair)

### File: `src/player/people/NAME.js`

```js
import {V, PI, TAU, sin, cos, abs, max, min, mix, smooth, rng, COIL, METAL} from '../atelier.js'
import {skull, skinOf} from './scalp.js'
import {portrait} from './NAME-features.js'

const skin = 0xRRGGBB
// ... color constants ...

function face(p, n, weights) {
  // Vertex sculpting: eye sockets, jaw, cheeks
  // p = position, n = normal, weights = bone weights array
  // Return by mutating p, n
}

function shaped(table) {
  // Wrap table.vertex to apply face()
  const n = V(0,0,1), w = []
  return {...table, vertex: i => { const p = table.vertex(i); face(p,n,w); return p }}
}

const at = (a,e) => V(sin(a)*cos(e), sin(e), cos(a)*cos(e))
const curve = knots => a => { /* piecewise interpolation */ }

// Hairline: elevation in degrees vs azimuth
const hairline = curve([[0,28], [.5,24], ...])

function hair(table) {
  const {put, panel, cord} = table
  const random = rng(SEED)  // Deterministic per character
  const drawn = shaped(table)
  const head = skull(drawn, CENTRE)  // CENTRE = V(0, y, z) inside skull
  const onSkin = skinOf(drawn, CENTRE)

  // 1. Scalp base panel
  panel(64, 18, (u,v) => { ... }, {closed:true})

  // 2. Hair geometry (curls, locs, strands, etc.)
  for (let k = 0; k < COUNT; k++) {
    // Generate points along a curve
    // cord(points, widths, 'head', color, COIL, options)
  }

  // 3. Accessories (earrings, etc.)
}

export const look = {face, hair, skin, portrait, height: 1.0, accent?: 0xRRGGBB}
```

### Key Helpers

| Helper | Purpose |
|--------|---------|
| `skull(table, centre)` | Returns `{centre, radius, surface, clear}` — head as distance field |
| `skinOf(table, centre)` | Maps direction → point on skin surface |
| `panel(W, H, fn, opts)` | Grid of quads (for scalp, beanie crown) |
| `cord(points, widths, bind, color, COIL, opts)` | Tube along polyline |
| `rng(seed)` | Deterministic random (same character = same hair) |
| `blend(a, b, t)` | Hex color lerp |

### Hairline Curve

```js
const curve = knots => a => { /* linear interpolation */ }
// knots = [[azimuth_rad, elevation_deg], ...]
// azimuth: 0 = front, PI = back, -PI to PI
// elevation: degrees above horizon from centre
const hairline = curve([
  [0, 28],      // front center
  [.5, 24],     // above brow
  [.9, 14],     // above ear
  [1.15, 3],    // temple
  [1.3, -5],    // in front of ear
  [1.45, 0],    // behind ear
  [1.7, 4],     // above ear back
  [2.1, -6],    // nape rising
  [2.5, -26],   // low nape
  [PI, -36]     // back center
])
```

## 3. Portrait Shader (GLSL)

### File: `src/player/people/NAME-features.js`

```js
export const portrait = /* glsl */`
// Helper functions
float lineAA(float dist,float radius,float aa){ ... }
float spot(vec2 p,vec2 centre,vec2 size){ ... }
float flick(vec2 p,vec2 a,vec2 b,float w,float aa){ ... }

vec3 portrait(vec3 c,vec2 p,float lamp,float sky){
  // p = UV-like coords on face (origin at face center, ~mm in bind space)
  // c = base color (from skin/shade)
  // lamp = direct light, sky = ambient

  // All drawing uses signed-distance-field style:
  // c = mix(c, ink, lineAA(y - feature_y, thickness, aa))
  // c += color * spot(p, center, size)
  
  // Sections: brows → eyes/iris → nose → mouth
  // Use look.x, look.y, look.z, look.w for gaze/blink/expression
  // Use recognition.x/y/z for UI hover/face direction
  // Use motion.w for velocity-based expression
  
  return c;
}
`
```

### Face Coordinate System

- Origin: between eyes, ~1615mm Y (bind space)
- X: horizontal across face (±60mm typical)
- Y: vertical (1500=chin, 1700=top of head)
- Z: depth from face plane

### Uniforms Available

| Uniform | Type | Meaning |
|---------|------|---------|
| `look` | vec4 | x=horizontal gaze, y=vertical gaze, z=blink, w=expression |
| `motion` | vec4 | velocity, etc. |
| `recognition` | vec3 | x=face hover, y=smile, z=brow raise |
| `time` | float | Animation time |
| `lamp` | float | Direct light intensity |
| `sky` | float | Ambient light |
| `paint` | float | Paint vs photo mode |
| `night` | float | Night factor |

## 4. Registration

### File: `src/player/people/index.js`

```js
export const people = [
  {id:'rook', picture:..., name:'Rook', outfit:'tide'},
  {id:'tam', picture:..., name:'Tam', outfit:'tide', look:()=>import('./tam.js').then(m=>m.look)},
  {id:'NAME', picture:..., name:'Display', outfit:'outfitId', look:()=>import('./NAME.js').then(m=>m.look)},
]
```

- `picture`: portrait URL (game paints this at runtime from `portrait` shader)
- `outfit`: default outfit from `wardrobe.js`
- `look`: lazy-loaded module (only fetched when selected)

## 5. Outfits

### File: `src/player/wardrobe.js`

```js
export const outfits = [
  {id:'outfitId', name:'Display', jacket:0xRRGGBB, lining:0xRRGGBB, trousers:0xRRGGBB, shoes:0xRRGGBB, unlock?}
]
```

Garment parts recolored via Oklab shift from base `dusk` outfit.

## Adding a New Character: Checklist

- [ ] Create `scripts/people/NAME.json` with macro/targets
- [ ] Run `person.py` → `out/scans/people/NAME.glb`
- [ ] Create `src/player/people/NAME-features.js` (portrait GLSL)
- [ ] Create `src/player/people/NAME.js` (face + hair + look export)
- [ ] Add entry to `src/player/people/index.js`
- [ ] Add outfit to `src/player/wardrobe.js` (or reuse existing)
- [ ] Run `npm run pack && npm run build`
- [ ] Test in browser: Character panel → select → verify face/hair

## Common Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| Face black | `shade` function returns 0/black | Remove `shade`, use flat `skin` (like Nia) |
| Hair on face | `hairline` too low / points extend forward | Raise hairline elevations; restrict `e = hairline(a) + random()*N*deg` to positive |
| Eyes wrong | `face()` eye socket math | Match `eye` smooth ranges to Tam/Nia/Kai |
| Portrait missing | `art/people/NAME.webp` not found | Game generates at runtime; check `picture` URL in index.js |
| Shader error | GLSL syntax (double decimals like `8.5.`) | Use `8.5` not `8.5.`; validate with `node --check` |
| Body missing | `person.py` failed | Check MPFB2 path, target names, FaceKit path |
| Rig wrong | Blender FBX import changed | Re-run `rig.py` with same archives |