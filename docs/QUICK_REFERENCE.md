# Quick Reference Card

## Most Common Commands

```bash
# Build & run
npm run dev          # Build + serve with hot reload
npm run build        # Production build only
npm run preview      # Serve existing build
npm run pack         # Repack scene (after rig/art changes)
npm run sound        # Regenerate audio

# Tests
npm run test:activity    # 697 unit tests (fast)
npm run test:footing     # Physics validation
npm run test:course      # Race course check
npm run test             # Full browser suite (slow, needs Playwright)

# Deploy
npm run deploy       # Pack + build + wrangler deploy
```

---

## Character Pipeline One-Liners

```bash
# Build body model from JSON
python3 scripts/person.py /opt/mpfb2/src/mpfb/data \
  out/scans/Carla.glb scripts/people/NAME.json \
  out/scans/people/NAME.glb

# With FaceKit head (Kai, River)
python3 scripts/person.py /opt/mpfb2/src/mpfb/data \
  out/scans/Carla.glb scripts/people/NAME.json \
  out/scans/people/NAME.glb /opt/ICT-FaceKit/FaceXModel

# Full rebuild after any character change
npm run pack && npm run build
```

---

## File Locations Cheatsheet

| What | Where |
|------|-------|
| Character body JSON | `scripts/people/NAME.json` |
| Character look (JS) | `src/player/people/NAME.js` |
| Character portrait (GLSL) | `src/player/people/NAME-features.js` |
| Character registration | `src/player/people/index.js` |
| Outfit definitions | `src/player/wardrobe.js` |
| Body models (generated) | `out/scans/people/NAME.glb` |
| Scene pack (generated) | `out/pack.bin` |
| Audio (generated) | `out/sound/*.mp3` |
| Production build | `out/build/` |
| City generation | `src/world/*.js` |
| Shaders | `src/render/*.frag` |
| Movement physics | `src/game/motion/*.js` |
| Worker server | `worker/` |
| Tests | `test/*.mjs` |

---

## Adding a Character: Minimal Steps

```bash
# 1. Create body JSON
cp scripts/people/tam.json scripts/people/NEW.json
# Edit macro/targets

# 2. Build GLB
python3 scripts/person.py /opt/mpfb2/src/mpfb/data \
  out/scans/Carla.glb scripts/people/NEW.json \
  out/scans/people/NEW.glb

# 3. Create look module (copy & modify)
cp src/player/people/tam.js src/player/people/NEW.js
cp src/player/people/tam-features.js src/player/people/NEW-features.js
# Edit face(), hair(), portrait

# 4. Register
# Edit src/player/people/index.js add entry

# 5. Rebuild
npm run pack && npm run build
```

---

## Common Fixes

| Problem | Quick Fix |
|---------|-----------|
| "Run npm run pack" | `npm run pack` |
| Black face | Remove `shade` from `look` export in `NAME.js` |
| Hair on face | Raise `hairline` curve; use `hairline(a) + random()*N*deg` |
| Shader error: `8.5.` | Remove trailing dot → `8.5` |
| Shader error: `}` | Change `.` to `;` at end of GLSL statements |
| Missing target | Check `/opt/mpfb2/src/mpfb/data/targets/` for valid names |
| OOM on build | `NODE_OPTIONS="--max-old-space-size=8192" npm run build` |

---

## Debug Flags (Browser Console)

```js
localStorage.__DEBUG__ = 'true'           // All debug
localStorage.__DEBUG_GAME__ = 'true'      // Gameplay
localStorage.__DEBUG_RENDER__ = 'true'    // Rendering
localStorage.__QUALITY__ = 0              // Min quality
```

---

## Key Variables in Look Module

```js
export const look = {
  face,           // function(p, n, weights) - vertex sculpt
  hair,           // function(table) - procedural hair geometry
  skin: 0xRRGGBB, // base skin color (or use shade: p => color)
  portrait,       // GLSL string from NAME-features.js
  height: 1.0,    // figure scale
  accent: 0xRRGGBB // optional jacket detail color
}
```

---

## Hairline Curve Template

```js
const curve = knots => a => { /* interpolation */ }
const hairline = curve([
  [0, 28],      // front center (degrees)
  [.5, 24],     // above brow
  [.9, 14],     // above ear
  [1.15, 3],    // temple
  [1.3, -5],    // in front of ear
  [1.45, 0],    // behind ear
  [1.7, 4],     // above ear back
  [2.1, -6],    // nape
  [2.5, -26],   // low nape
  [PI, -36]     // back center
])
// Azimuth: 0=front, PI=back, -PI..PI
// Elevation: degrees from centre horizontal
```

---

## Portrait GLSL Helpers

```glsl
// Anti-aliased line
float lineAA(float dist, float radius, float aa) {
  return ss(radius+aa, radius-aa, abs(dist)) * sat(radius/aa*1.4);
}
// Soft spot
float spot(vec2 p, vec2 centre, vec2 size) {
  return ss(1., .18, length((p-centre)/size));
}
// Tapered stroke
float flick(vec2 p, vec2 a, vec2 b, float w, float aa) {
  vec2 ab = b-a;
  float u = sat(dot(p-a, ab)/dot(ab, ab));
  return lineAA(length(p-a-ab*u), w*(1.-.85*u), aa);
}
// Color blend
vec3 blend(vec3 a, vec3 b, float t) { return mix(a,b,t); }
```

---

## Outfit Template

```js
// In wardrobe.js
{id:'name', name:'Display', jacket:0xRRGGBB, lining:0xRRGGBB, trousers:0xRRGGBB, shoes:0xRRGGBB, unlock?}
// unlock: 'finish' (any race finish) or 'gold' (sub-1:30)
```

---

## Useful Git Ignores (already in .gitignore)

```
out/
node_modules/
*.log
.env
.env.local
```

---

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `PLAY_ORIGIN` | Custom domain for deploy |
| `CLOUDFLARE_API_TOKEN` | Wrangler auth |
| `CLOUDFLARE_ACCOUNT_ID` | Wrangler auth |
| `CHROME` | Path to Chromium for tests |
| `NODE_OPTIONS` | Node memory (e.g. `--max-old-space-size=8192`) |