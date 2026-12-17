# Build & Operations Guide

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 24+ | Runtime, Vite, test runner |
| npm | 10+ | Package manager |
| FFmpeg | 6+ with libmp3lame | MP3 encoding for audio |
| Blender | 5.2+ | Character rigging (FBX → GLB) |
| ImageMagick | 7+ (`convert`) | Texture processing in rig.py |
| Python | 3.10+ | person.py, rig.py |
| Git | 2+ | Version control |
| Wrangler CLI | 4.173+ | Cloudflare Worker deploy |

Optional (for browser tests):
- Playwright Chromium: `npx playwright install chromium`
- Or set `CHROME` env to a Chromium executable

## Initial Setup

```bash
# 1. Clone and install
git clone <repo>
cd swingverse
npm ci

# 2. Generate audio (takes ~1 min, needs FFmpeg)
npm run sound
# Creates: out/sound/rooftops.mp3, out/sound/crossings.mp3

# 3. Get character model (one-time, see CHARACTER_PIPELINE.md)
# Download Renderpeople FBX archives:
#   rp_carla_rigged_001_FBX.zip
#   rp_nathan_animated_003_walking_FBX.zip
# Place in a directory (e.g. ./archives/)

# 4. Build character rig (needs Blender 5.2+, ImageMagick)
mkdir -p out/scans
/path/to/blender -b -noaudio -t 4 --factory-startup --python-exit-code 1 \
  -P scripts/rig.py -- ./archives out/scans
# Creates: out/scans/Carla.glb, out/scans/Nathan.glb

# 5. Build additional characters (needs MPFB2 + ICT FaceKit)
git clone https://github.com/makehumancommunity/mpfb2.git /opt/mpfb2
git clone https://github.com/ICT-VGL/ICT-FaceKit.git /opt/ICT-FaceKit
mkdir -p out/scans/people
for f in scripts/people/*.json; do
  python3 scripts/person.py /opt/mpfb2/src/mpfb/data out/scans/Carla.glb "$f" \
    out/scans/people/$(basename "$f" .json).glb /opt/ICT-FaceKit/FaceXModel
done

# 6. Pack scene (paintings + meshes + walk cycles)
npm run pack
# Creates: out/pack.bin (+ out/scans/people/*.bin per character)

# 7. Build client
npm run build
# Creates: out/build/

# 8. Run locally
npm run preview  # Serves on http://127.0.0.1:4173/
# Or for development with rebuild:
npm run dev
```

## Common Build Commands

| Command | Description |
|---------|-------------|
| `npm run build` | Production Vite build |
| `npm run dev` | Build + serve (rebuilds on changes) |
| `npm run preview` | Serve existing build |
| `npm run pack` | Repack scene (after rig/painting changes) |
| `npm run sound` | Regenerate audio |
| `npm run test` | Full test suite (Node + Playwright) |
| `npm run test:activity` | Node unit tests only (697 tests) |
| `npm run test:footing` | Movement physics tests |
| `npm run test:course` | Race course validation |
| `npm run test:race` | Full race browser test |
| `npm run test:context` | Graphics context loss test |
| `npm run test:offload` | Worker vs main-thread build parity |
| `npm run deploy` | Pack + build + wrangler deploy |

## Character Pipeline Quick Reference

```bash
# After editing scripts/people/NAME.json:
python3 scripts/person.py /opt/mpfb2/src/mpfb/data \
  out/scans/Carla.glb scripts/people/NAME.json \
  out/scans/people/NAME.glb [/opt/ICT-FaceKit/FaceXModel]

npm run pack
npm run build
```

## Deploying

```bash
# Production deploy to Cloudflare Workers
npm run deploy
# Or with custom origin:
PLAY_ORIGIN=https://your.domain npm run deploy

# The worker serves:
# - Static assets from out/build/ (KV/bucket)
# - Scene blocks from out/pack.bin (encrypted per-request POST)
# - Race leaderboard (D1: swing-play)
# - Play stats (D1: swing-stats, optional)
```

## Database Setup (for leaderboards/stats)

```bash
# Race leaderboard
npx wrangler d1 execute swing-play --remote --file worker/history.sql

# Play counts (optional second DB)
npx wrangler d1 create swing-stats
npx wrangler d1 execute swing-stats --remote --file worker/play.sql
npx wrangler d1 execute swing-stats --remote --file worker/vitals.sql
# Add to wrangler.jsonc d1_databases binding
```

## Troubleshooting Build

| Error | Fix |
|-------|-----|
| `Run npm run pack to prepare the scene` | Run `npm run pack` (needs out/pack.bin) |
| `Missing out/scans/Carla.glb` | Run rig.py step with Blender + FBX archives |
| `ffmpeg: libmp3lame not found` | Install FFmpeg with libmp3lame (`apt install ffmpeg` on Ubuntu) |
| `Blender: python exit code 1` | Check Blender version (needs 5.2+), FBX paths |
| `MPFB2: target not found` | Check target names in JSON match MPFB2 data |
| `Vite: out of memory` | Increase Node memory: `NODE_OPTIONS="--max-old-space-size=4096" npm run build` |
| `WebGL context lost` | Reduce quality, check GPU memory, test: `npm run test:context` |

## Local Development Tips

- **Fast iteration**: `npm run dev` rebuilds client on file changes
- **Worker changes**: Edit `worker/`, then `npm run deploy` (or `wrangler dev` for local)
- **Shader changes**: Edit `src/render/*.frag`, browser hot-reloads
- **Character look**: Edit `src/player/people/NAME.js` + `NAME-features.js`, rebuild
- **City changes**: Edit `src/world/*.js`, rebuild
- **Debug rendering**: Open browser DevTools, check `localStorage.__DEBUG__ = true`

## Test Coverage

| Test Suite | Covers | Command |
|------------|--------|---------|
| `test/activity.test.mjs` | Play-count unit tests (SQLite) | `npm run test:activity` |
| `test/attempts.test.mjs` | Race attempt logic | `npm run test:activity` |
| `test/browser.mjs` | Full browser: delivery, input, race, audio | `npm test` |
| `test/footing.mjs` | Physics steps vs real geometry | `npm run test:footing` |
| `test/course.mjs` | Scripted pilot race completion | `npm run test:course` |
| `test/race.mjs` | Browser race: checkpoints, leaderboard | `npm run test:race` |
| `test/context.mjs` | Graphics context loss/recovery | `npm run test:context` |
| `test/offload.mjs` | Worker/main-thread build parity | `npm run test:offload` |