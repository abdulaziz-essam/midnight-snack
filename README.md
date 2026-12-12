# Midnight Snack

A top-down stealth game built with Expo and React Native Skia. You play as a little robot sneaking through a dark kitchen to collect cookies while avoiding robo-vacuum cleaners that patrol the floors.

## Gameplay

- Collect every cookie on the level, then escape through the pet door
- Tap anywhere to walk there, or drag to draw a custom path
- Stay out of the vacuums' light beams — hide inside boxes to break line of sight
- Fewer times spotted = more stars at the end

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 58 / React Native 0.88 |
| Rendering | `@shopify/react-native-skia` — all game graphics drawn on a Skia canvas each frame |
| Audio | `expo-audio` — positional sound cues (footsteps, heartbeat, creaks) |
| Fonts | `@expo-google-fonts/caveat` (handwritten style) |

## Project Structure

```
src/
├── game/               # Pure game logic — no React, no rendering
│   ├── types.ts        # Shared interfaces: Vec, Actor, Player, Guard, Cookie, Particle
│   ├── Game.ts         # Central game class: state, tick loop, event emitter
│   ├── guards.ts       # Guard AI: patrol → chase → search state machine
│   ├── movement.ts     # followRoute(): moves any Actor along a path each frame
│   ├── player.ts       # Player creation, path appending, route finding
│   ├── grid.ts         # Tile grid: BFS pathfinding, line-of-sight, walkability
│   ├── particles.ts    # Cookie-collect burst particles
│   ├── scoring.ts      # Star rating based on spotted count
│   ├── selectors.ts    # Pure read-only projections of Game state for the UI
│   ├── level.ts        # Parses a Level definition into runtime state
│   ├── levels.ts       # Level definitions (tile maps + guard waypoints)
│   └── math.ts         # Vec math: dist, angleDiff, turnTo, hash
│
├── render/             # Skia drawing — reads game state, never writes it
│   ├── Renderer.ts     # Main draw() entry point; owns Layout, Animator, ScreenFx
│   ├── layout.ts       # computeLayout(): tile size + offsets for any screen size
│   ├── types.ts        # Layout and DrawContext interfaces
│   ├── Animator.ts     # Visual-only motion state (walk blend, door spring, pop-in)
│   ├── ScreenFx.ts     # Camera shake, flash, and lamp flicker
│   ├── staticLayer.ts  # Cached background: floor tiles, counters, cobwebs, boxes
│   ├── items.ts        # Cookies, exit door, player path, particles, dust
│   ├── robot.ts        # Player robot character (body, limbs, screen eyes)
│   ├── vacuum.ts       # Guard vacuum robots + vision cone geometry
│   ├── lighting.ts     # Night layer, lamp, cone tints, danger pulse, vignette
│   ├── paint.ts        # Skia paint helpers: fill, stroke, glow, radial gradient
│   └── pencil.ts       # Hand-drawn look: wobbly outlines, hatching, paper grain
│
├── hooks/              # React hooks that connect game logic to the UI
│   ├── useGame.ts      # Creates the Game instance, exposes snapshot + controls
│   ├── useGameLoop.ts  # requestAnimationFrame loop: tick → draw → setState
│   ├── useRenderer.ts  # Creates the Renderer, wires spotted/caught screen effects
│   ├── useGameSounds.ts# Footsteps, heartbeat, ambient creaks, event sounds
│   ├── useGameEvent.ts # Subscribes to Game events with a stable ref handler
│   ├── useTouchControls.ts # Maps touch gestures to game.walkTo / addPathPoint
│   └── useLayoutSize.ts # Measures a View and exposes its pixel Size
│
├── components/
│   ├── game/
│   │   ├── GameView.tsx    # Hosts the Skia canvas + touch responder
│   │   └── GameCanvas.tsx  # memo'd <Canvas><Picture/></Canvas>
│   ├── cards/
│   │   ├── GameOverlay.tsx # Switches between Intro / Caught / Escaped cards
│   │   ├── IntroCard.tsx   # Level briefing shown before play starts
│   │   ├── CaughtCard.tsx  # Game-over card
│   │   ├── EscapedCard.tsx # Victory card with animated star rating
│   │   ├── Card.tsx        # Shared animated card container (spring entrance)
│   │   ├── CardButton.tsx  # Paper-cut button with press animation
│   │   └── CardText.tsx    # Body text in Caveat font
│   ├── hud/
│   │   ├── Header.tsx      # Level, cookie count, spotted counter, restart button
│   │   ├── Stat.tsx        # A single label+value HUD item
│   │   └── RestartButton.tsx
│   └── paper/
│       ├── PaperPanel.tsx  # Skia-backed torn-paper background panel
│       └── useSpring.ts    # useEntrance() and usePress() Animated spring hooks
│
├── constants/
│   ├── game.ts         # Gameplay tuning: speeds, radii, guard timings, particles
│   ├── render.ts       # Visual tuning: palette, lighting, animation, layout
│   └── audio.ts        # Volume levels, heartbeat range, creak timing
│
├── audio/
│   └── sfx.ts          # expo-audio player pool: initSounds / playSound / releaseSounds
│
├── screens/
│   └── GameScreen.tsx  # Root screen: wires useGame + useRenderer + useGameSounds
│
├── SkiaGate.tsx        # Native: renders GameScreen directly
├── SkiaGate.web.tsx    # Web: wraps GameScreen in WithSkiaWeb for WASM load
└── theme.ts            # Shared colors and font names for React Native components
```

## How the Game Loop Works

Each frame, `useGameLoop` runs:

```
requestAnimationFrame
  └─ game.tick(dt)             — moves player along path, steps guard AI, collects cookies
  └─ game.stepParticles(dt)    — ages and moves cookie-burst particles
  └─ tickSounds(dt)            — footsteps, proximity heartbeat, ambient creaks
  └─ renderer.draw(game, dt)
        ├─ Animator.update()       — smooths walk blend, door spring, entity pop-in
        ├─ ScreenFx.update()       — decays shake/flash, animates lamp flicker
        ├─ drawDesk()              — cached wood-grain desk background
        ├─ StaticLayer.get()       — cached floor tiles, counters, cobwebs, boxes
        ├─ drawExit / drawCookies / drawPlayerPath
        ├─ drawVacuum × N          — guard bodies, spinning brushes
        ├─ drawRobot               — player character with walk animation
        ├─ drawDarkness            — night ink layer, cut out by lamp + vision cones
        ├─ drawConeTints           — coloured tint over each cone (patrol/chase/search)
        ├─ drawCookieGlints / drawVacuumEye / drawRobotGlow
        ├─ drawDust                — ambient floating motes
        ├─ drawParticles           — cookie-collect burst sparks
        └─ drawPostEffects         — vignette, paper grain, red danger pulse
  └─ setPicture(skPicture)     — React re-renders the Canvas with the new frame
```

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server
npx expo start          # Scan QR with Expo Go or a dev build
npx expo start --web    # Run in the browser

# Type-check
npx tsc --noEmit

# Lint
npx expo lint
```

> **Note:** `@shopify/react-native-skia` requires native code. Use a [development build](https://docs.expo.dev/develop/development-builds/introduction/) rather than Expo Go on device, or run on web.

## Adding Levels

Open `src/game/levels.ts` and add a new entry to the `LEVELS` array:

```ts
{
  name: 'My Level',
  // Tile key:
  //   '#' = wall / kitchen counter
  //   '.' = walkable floor
  //   'P' = player start position
  //   'C' = cookie
  //   'H' = hide spot (box the player can crouch in)
  //   'E' = exit (pet door)
  map: [
    '#########',
    '#P.C..#.#',
    '#.###...#',
    '#C....H.#',
    '#####.#.#',
    '#.......#',
    '#.#E#####',
    '#########',
  ],
  // Each entry is one guard's patrol waypoints as [row, col] pairs.
  // The guard starts at waypoints[0] and loops through them in order.
  guards: [
    [[1, 5], [4, 5], [4, 1]],
  ],
}
```

## Sound Effects

Sound files live in `assets/sfx/`. To regenerate them from the synthesis script:

```bash
npm run sfx
```
