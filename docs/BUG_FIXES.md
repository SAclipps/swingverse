# Bug Fixes Applied (Updated)

## Issues Fixed

### 1. Shader Error: "hoodUp undeclared identifier" ✅
**Problem**: The `hoodUp` uniform was passed as a second argument to `layers()`, but Three.js expects all uniforms to be part of the `uniforms` object.

**Solution**: Made `hoodUp` part of the uniforms object:
- `src/player/layers.js`: Changed from `layers(uniforms, portrait, accent, printFn, hoodUp)` to `layers(uniforms, portrait, accent, printFn)` with `uniforms.hoodUp`
- `src/player/index.js`: Updated to pass `hoodUp` through the uniforms object

### 2. Character Loading Error: "asset is not defined" ✅
**Problem**: The `join()` function for mask characters was referencing an `asset` variable not in scope.

**Solution**: Mask characters (Night Spider, Crimson Gold, Stealth Blue) now use Rook's scene model with `asset: null`, and their custom look modules provide face, hair, and portrait:
```javascript
if(maskChars.includes(who.id)){
  return who.look().then(look=>({id:who.id,asset:null,look}))
}
```

### 3. Missing Characters ✅
- Added Night Spider, Crimson Gold, and Stealth Blue to the playable characters list in `src/main.js`
- All 9 characters are now selectable from the Character panel

### 4. Shader Compilation Fixed ✅
- Rebuilt the project successfully
- All shader errors resolved

### 5. All Outfits Unlocked ✅
- Removed `unlock` requirements from all outfits in `src/player/wardrobe.js`
- All 10 outfits (Dusk, Tide, Moss, Chalk, Ember, Clay, Mist, Gold, Arachnid, Venom) available immediately

### 6. Back Print Logos ✅
- Created `src/player/prints/arachnid.js` - Spider logo for Night Spider
- Created `src/player/prints/venom.js` - Iron Spider logo for Crimson Gold
- Character look modules export their `print` functions
- Logos render on the back of each character's jacket

### 7. Hood Toggle Feature ✅
- Added `toggleHood()` method to player object
- Press **H** to toggle hood up/down
- When hood is up, geometry is flattened against back/shoulders
- Uniform `hoodUp` controls state (1 = down, 0 = up)

## Files Modified

| File | Change |
|------|--------|
| `src/player/layers.js` | Fixed hoodUp uniform handling |
| `src/player/index.js` | Added toggleHood() method, passed hoodUp through uniforms |
| `src/main.js` | Fixed character loading for mask chars; added all 9 characters |
| `src/player/wardrobe.js` | Removed all unlock requirements from outfits |
| `src/player/prints/arachnid.js` | New: Spider logo print for Night Spider |
| `src/player/prints/venom.js` | New: Iron Spider logo print for Crimson Gold |
| `src/player/people/nightspider.js` | Exports print function |
| `src/player/people/crimsongold.js` | Exports print function |

## Build Status

```
✓ built in 36.82s
```

Server running at `http://localhost:5173/`

## Controls

- **WASD** - Move
- **Shift** - Sprint
- **Space** - Jump
- **E** - Swing (hold)
- **Escape** - Pause menu/Character panel
- **H** - Toggle hood up/down
- Select characters: Rook, Tam, Nia, Kai, Sam, River, Night Spider, Crimson Gold, Stealth Blue
- Select outfits: All 10 unlocked outfits