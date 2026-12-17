# Troubleshooting & Common Fixes

## Build Errors

### `Error: Run npm run pack to prepare the scene`
**Cause**: `out/pack.bin` missing or stale  
**Fix**: `npm run pack` (needs `out/scans/Carla.glb` and `out/sound/*.mp3`)

### `Missing out/scans/Carla.glb`
**Cause**: Character rig not built  
**Fix**: 
1. Download Renderpeople FBX archives
2. Run Blender rig script:
```bash
/path/to/blender -b -P scripts/rig.py -- ./archives out/scans
```

### `Blender: python exit code 1` / FBX import fails
**Cause**: Blender version mismatch or corrupted FBX  
**Fix**:
- Use Blender 5.2+ (5.3 works)
- Verify archives are valid ZIP with `.fbx` inside
- Check Blender console output for specific error

### `FFmpeg: libmp3lame not found`
**Cause**: FFmpeg built without MP3 encoder  
**Fix**: 
```bash
# Ubuntu/Debian
apt install ffmpeg libmp3lame0
# macOS
brew install ffmpeg
# Verify
ffmpeg -hide_banner -encoders | grep libmp3lame
```

### `MPFB2: Missing target eye/eye-incr`
**Cause**: Target name not in MPFB2 data  
**Fix**: Remove invalid target from `scripts/people/NAME.json`. Valid targets are in `/opt/mpfb2/src/mpfb/data/targets/`

### `Vite: JavaScript heap out of memory`
**Cause**: Large scene packing  
**Fix**:
```bash
NODE_OPTIONS="--max-old-space-size=8192" npm run build
```

### `wrangler deploy: authentication failed`
**Cause**: Missing/invalid Cloudflare credentials  
**Fix**:
```bash
wrangler login
# Or set env vars:
export CLOUDFLARE_API_TOKEN=...
export CLOUDFLARE_ACCOUNT_ID=...
```

---

## Runtime Errors

### Black Face / Dark Face
**Cause**: `shade` function in look module returns 0 or black  
**Fix**: Remove `shade` from `look` export, use flat `skin` color:
```js
// In src/player/people/NAME.js
export const look = {face, hair, skin, portrait, height: 1.0}
// Remove: shade: p => { ... }
```

### Hair Covering Face
**Cause**: Hairline too low or hair points extend in front of hairline  
**Fix**:
1. Raise hairline curve elevations (especially front: azimuth 0)
2. Restrict hair generation to behind hairline:
```js
// Bad: e = hairline(a) + (random()-.3)*12*deg  // can go in front
// Good: e = hairline(a) + random()*10*deg       // only behind
```

### Shader Compile Error: `invalid number` / `syntax error`
**Cause**: Malformed float literals in GLSL (e.g., `8.5.` instead of `8.5`)  
**Fix**: Search for `\d+\.\d+\.` in `*features.js` files and remove trailing dot:
```bash
grep -rn "\d\+\.\d\+\." src/player/people/*features.js
```

### Shader Compile Error: `}` syntax error
**Cause**: JS statement ending with `.` instead of `;` inside template string  
**Fix**: Ensure all GLSL statements end with `;` not `.`

### Character Not in Character Panel
**Cause**: Not registered in `src/player/people/index.js`  
**Fix**: Add entry:
```js
{id:'name', picture:new URL('../../../art/people/name.webp',import.meta.url).href, name:'Name', outfit:'outfitId', look:()=>import('./name.js').then(m=>m.look)}
```

### Portrait Shows Broken Image
**Cause**: `art/people/NAME.webp` doesn't exist  
**Fix**: Game paints portraits at runtime from `portrait` shader. The URL is just a placeholder. If you want a custom static portrait, add the file.

### Race Checkpoints Not Working
**Cause**: Course definition mismatch or checkpoint positions wrong  
**Fix**: Run `npm run test:course` — it flies two scripted pilots and validates times

### Graphics Context Lost Frequently
**Cause**: GPU memory pressure or driver issue  
**Fix**: 
- Lower quality settings in pause menu
- Test with `npm run test:context`
- Check `localStorage.__DEBUG__ = true` for verbose logging

### Audio Not Playing
**Cause**: Browser autoplay policy / MP3s missing  
**Fix**:
- User interaction required first (any key/tap)
- Verify `out/sound/rooftops.mp3` and `crossings.mp3` exist
- Check `npm run sound` completed

---

## Test Failures

### `test:footing` fails
**Cause**: Physics step mismatch after movement/city changes  
**Fix**: 
1. Run `scripts/replay.mjs --help` to render proof frames
2. Compare `out/capture` builds
3. Check `src/game/motion/body.js` and `limits.js`

### `test:offload` fails
**Cause**: Worker vs main-thread build divergence  
**Fix**: Ensure `src/world/offloaded.js` districts produce identical buffers. Run with `?workers=0` to test main-thread only.

### `test:context` fails
**Cause**: Context loss recovery broken  
**Fix**: Check `src/render/open.js` — should reload page once during load, twice in 10 min during play

### Playwright tests timeout
**Cause**: Chromium not installed or software WebGL too slow  
**Fix**:
```bash
npx playwright install chromium
# Or set CHROME=/path/to/chromium
# Allow 5+ min for software WebGL
```

---

## Performance Issues

### Low FPS on Mobile
**Fix**: 
- Pause menu → Quality → lower
- `localStorage.__QUALITY__ = 0` for minimum
- Check `perf.js` for GPU/CPU timing

### Stutter on First Load
**Cause**: Shader compilation / scene upload  
**Fix**: 
- `npm run test:context` measures hidden first draws
- Consider `?proof` clock for deterministic profiling

### Memory Pressure
**Fix**:
- Reduce `out/build` asset sizes (check `vite.config.js` chunks)
- City offloading: `src/world/offloaded.js` moves districts to workers

---

## Debugging Tips

### Enable Debug Mode
```js
// In browser console:
localStorage.__DEBUG__ = 'true'
// Or for specific systems:
localStorage.__DEBUG_GAME__ = 'true'
localStorage.__DEBUG_RENDER__ = 'true'
```

### Inspect Character Data
```js
// In console after selecting character:
const player = document.querySelector('canvas').__player
console.log(player.outfit, player.look)
```

### Profile Render
```js
// In console:
performance.mark('frame-start')
// ... frame ...
performance.mark('frame-end')
performance.measure('frame', 'frame-start', 'frame-end')
console.log(performance.getEntriesByType('measure'))
```

### Check Scene Pack Contents
```bash
# Pack structure:
node -e "
const {readFile} = require('fs/promises');
const data = await readFile('out/pack.bin');
console.log(data.length, 'bytes');
console.log(data.slice(0,4).toString()); // 'gltf'
"
```

### Verify Body Model
```bash
# GLB stats:
node -e "
import {NodeIO} from '@gltf-transform/core';
const io = new NodeIO();
const doc = await io.read('out/scans/people/NAME.glb');
console.log('Meshes:', doc.getRoot().listMeshes().length);
console.log('Nodes:', doc.getRoot().listNodes().length);
console.log('Skins:', doc.getRoot().listSkins().length);
"
```

---

## Common "Why doesn't X work?"

| Question | Answer |
|----------|--------|
| Why is my character floating? | `height` in look export scales the whole figure; adjust to match feet to ground |
| Why do clothes clip? | Tailoring runs once per outfit change; `dress()` in `wardrobe.js` recolors, doesn't re-mesh |
| Why is the race clock not starting? | Clock starts when leaving summit roof; check `src/island/race.js` |
| Why are leaderboards empty? | Need `wrangler d1 execute swing-play --remote --file worker/history.sql` and deployed Worker with D1 binding |
| Why does `npm run dev` rebuild slowly? | Vite caches; `npm run build` is faster for production check |
| Can I add a custom outfit? | Yes, add to `wardrobe.js` outfits array with unique `id` and hex colors |
| How do I change the city? | Edit `src/world/*.js` — districts, buildings, streets are all procedural |
| Where are save files? | Browser `localStorage` (outfit, character, music, best splits). Race times in D1. |