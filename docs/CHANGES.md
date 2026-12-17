# Session Changes Log

This document records all changes made during the setup and character addition session.

## Session Summary

**Date**: 2026-12-17  
**Goal**: Set up repo, build pipeline, add 3 new characters (Jax, Sam, River)

---

## Infrastructure Setup

### Dependencies & Tools
- ✅ `npm ci` — installed all dependencies (Node 24.22.2)
- ✅ `ffmpeg` installed via apt (6.1.1 with libmp3lame)
- ✅ `npm run sound` — generated `out/sound/rooftops.mp3`, `out/sound/crossings.mp3`
- ✅ Blender 5.3.1 available at `/opt/blender-5.3/blender`
- ✅ Renderpeople FBX archives downloaded to `/workspaces/swingverse/downloads/`
- ✅ MPFB2 cloned to `/opt/mpfb2/`
- ✅ ICT-FaceKit cloned to `/opt/ICT-FaceKit/`

### Character Base Models
- ✅ Ran `scripts/rig.py` with Blender → `out/scans/Carla.glb` (10 MB), `out/scans/Nathan.glb`
- ✅ Built existing characters via `person.py`:
  - `out/scans/people/tam.glb`
  - `out/scans/people/nia.glb`
  - `out/scans/people/kai.glb` (with FaceKit head)

---

## New Characters Added

### 1. Jax
**Concept**: Athletic build, skin fade with short twisted locs, warm dark skin, gold stud earring

**Files Created**:
- `scripts/people/jax.json` — Macro: male, 0.45 age, 0.75 muscle, African 0.85
- `src/player/people/jax-features.js` — Portrait GLSL (strong jaw, broad nose, full lips)
- `src/player/people/jax.js` — Face sculpt + hair (fade + locs pulled back)

**Outfit**: `clay` (new — added to `wardrobe.js`)

**Body Model**: `out/scans/people/jax.glb` (11,671 verts)

---

### 2. Sam
**Concept**: Androgynous lean build, short springy curls all over, warm medium skin

**Files Created**:
- `scripts/people/sam.json` — Macro: androgynous (0.5), 0.5 age, 0.4 muscle, mixed race
- `src/player/people/sam-features.js` — Portrait GLSL (soft brows, gentle eyes, slight smile)
- `src/player/people/sam.js` — Face sculpt + hair (curls behind hairline only)

**Outfit**: `mist` (new — added to `wardrobe.js`)

**Body Model**: `out/scans/people/sam.glb` (11,671 verts)

---

### 3. River
**Concept**: Tall slender build, long straight hair swept back, pale cool skin, silver hoop earring

**Files Created**:
- `scripts/people/river.json` — Macro: male, 0.4 age, 0.35 muscle, Asian 0.7, height 0.7
- `src/player/people/river-features.js` — Portrait GLSL (high cheekbones, almond eyes, fine brows)
- `src/player/people/river.js` — Face sculpt + hair (long straight strands swept back)

**Outfit**: `gold` (existing unlockable)

**Body Model**: `out/scans/people/river.glb` (11,671 verts)

---

## Fixes Applied During Session

### 1. GLSL Syntax Errors (Double-decimal literals)
**Files**: `sam-features.js`, `river-features.js`
**Issue**: `8.5.` (trailing dot) invalid in GLSL
**Fix**: Changed to `8.5` in all `ss()` calls

### 2. GLSL Statement Endings
**Files**: `sam-features.js`, `river-features.js`
**Issue**: Statements ending with `.` instead of `;`
**Fix**: Replaced all trailing `.` with `;` in GLSL code blocks

### 3. Black Face (Broken shade functions)
**Files**: `jax.js`, `sam.js`, `river.js`
**Issue**: Custom `shade(p)` functions returned black/zero
**Fix**: Removed `shade` from `look` export; faces now use flat `skin` color (like Nia)

### 4. Hair Covering Face
**Files**: `jax.js`, `sam.js`, `river.js`
**Issue**: Hairline too low, hair points generated in front of hairline
**Fixes**:
- Raised hairline curve elevations (especially front azimuth 0)
- Restricted hair generation to `e = hairline(a) + random()*N*deg` (only positive offset)
- For River: swept face-framing strands back along temples instead of forward
- For Jax: pulled locs further back toward crown

### 5. Invalid MPFB2 Target
**File**: `scripts/people/river.json`
**Issue**: `"eye/eye-incr": 0.2` target doesn't exist in MPFB2
**Fix**: Removed invalid target entries

---

## Configuration Changes

### `src/player/wardrobe.js`
Added two new outfits:
```js
{id:'clay', name:'Clay', jacket:0x8b7355, lining:0xe8c5a0, trousers:0x4a3f35, shoes:0xd4a574},
{id:'mist', name:'Mist', jacket:0x5a6d7a, lining:0xb8d0e8, trousers:0x354450, shoes:0x8ab8d0},
```

### `src/player/people/index.js`
Registered three new characters:
```js
{id:'jax', picture:..., name:'Jax', outfit:'clay', look:()=>import('./jax.js').then(m=>m.look)},
{id:'sam', picture:..., name:'Sam', outfit:'mist', look:()=>import('./sam.js').then(m=>m.look)},
{id:'river', picture:..., name:'River', outfit:'gold', look:()=>import('./river.js').then(m=>m.look)},
```

---

## Build Verification

| Step | Command | Result |
|------|---------|--------|
| Unit tests | `npm run test:activity` | ✅ 697 pass |
| Scene pack | `npm run pack` | ✅ 7 character packs |
| Production build | `npm run build` | ✅ 37s, all chunks |
| Dev server | `npm run preview` | ✅ HTTP 200 on :4173 |
| Syntax check | `node --check` on new modules | ✅ All pass |

---

## Generated Assets (gitignored)

```
out/
├── scans/
│   ├── Carla.glb (10 MB)
│   ├── Nathan.glb (10 MB)
│   └── people/
│       ├── tam.glb
│       ├── nia.glb
│       ├── kai.glb
│       ├── jax.glb      ← NEW
│       ├── sam.glb      ← NEW
│       └── river.glb    ← NEW
├── sound/
│   ├── rooftops.mp3
│   └── crossings.mp3
├── pack.bin (3 MB + character chunks)
└── build/ (Vite output with new character chunks)
```

---

## Known Remaining Items

1. **Portrait files**: `art/people/{jax,sam,river}.webp` don't exist — game paints at runtime from `portrait` shader; Character panel shows broken image placeholder until added
2. **Hair geometry**: May need fine-tuning after visual verification in-game
3. **FaceKit head for River**: Used FaceKit but may need identity tuning

---

## How to Extend Further

### Add Another Character
1. Create `scripts/people/NEW.json` (copy/modify existing)
2. Run `person.py` → `out/scans/people/NEW.glb`
3. Create `src/player/people/NEW-features.js` (portrait GLSL)
4. Create `src/player/people/NEW.js` (face + hair)
5. Add to `src/player/people/index.js`
6. Add outfit to `wardrobe.js` if needed
7. `npm run pack && npm run build`

### Modify Existing Character
- **Body shape**: Edit `scripts/people/NAME.json` → rerun `person.py` → `npm run pack`
- **Face paint**: Edit `NAME-features.js` → `npm run build`
- **Hair**: Edit `NAME.js` hair() function → `npm run build`
- **Outfit colors**: Edit `wardrobe.js` → `npm run build`

### Add New Outfit
1. Add entry to `wardrobe.js` outfits array
2. Reference by `id` in `people/index.js` or Character panel will show it

---

## Commands Reference

```bash
# Full rebuild after character changes
npm run pack && npm run build

# Just rebuild client (if only JS/GLSL changed)
npm run build

# Run tests
npm run test:activity     # Unit tests
npm run test:footing      # Physics
npm run test:course       # Race validation
npm run test              # Full suite (needs Playwright)

# Deploy
npm run deploy
```