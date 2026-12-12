# Midnight Snack

A horror stealth game for phones, built with React Native (Expo) and React Native Skia.

The lights are out. Draw a path for a little AI robot so it grabs every cookie in the kitchen and slips out through the pet door, without getting caught by the robot vacuums prowling in the dark. You can only see what your robot's lamp lights up and what the vacuums' beams hit.

No music, just sound effects: footsteps, a heartbeat that speeds up as a vacuum gets close, creaking floorboards, a screech when you're spotted, and sounds for pickups, the door unlocking, getting caught and escaping. Play with headphones.

## Requirements

- Node.js **22.13 or newer** is recommended (Expo SDK 58 requires it). On Node 20, always start the app through the npm scripts below (`npm run web`, `npm start`, ...): they go through `scripts/expo.cjs`, which adds the `Promise.withResolvers` function Node 20 is missing. Running `npx expo start` directly on Node 20 crashes with `Promise.withResolvers is not a function`.
- For a phone: Android device or emulator, or an iPhone with a development build (see below)

## Run it

```bash
npm install          # also copies the Skia web runtime into public/
npm run web          # play in the browser
npm run android      # Android device or emulator
npm run ios          # iOS (macOS only)
```

React Native Skia and expo-audio include native code, so the **Expo Go app can't run this project**. On a phone, use a development build:

```bash
npx expo run:android
# or build in the cloud
npx eas-cli@latest build --profile development --platform android
```

## How to play

- Tap anywhere to walk there. Tapping a counter walks to the nearest open floor next to it.
- Drag to draw an exact route. Start the drag on the robot, or anywhere else: the robot walks to where your finger started, then follows the line.
- Vacuums see along their light beams; walls block them. If one spots you, the screen flashes red and it chases you.
- Hide inside cardboard boxes. You can't be seen or caught while inside one.
- Collect every cookie to unlock the pet door, then reach it to escape.
- Stars: 3 if never spotted, 2 if spotted once or twice, 1 otherwise.

## Project layout



```
App.tsx                      fonts, safe area, status bar
src/
  screens/GameScreen.tsx     puts the hooks and components together
  SkiaGate(.web).tsx         loads Skia on web before the game; native renders directly
  theme.ts                   UI colors and fonts

  constants/
    game.ts                  speeds, ranges, guard timings, input thresholds, scoring
    audio.ts                 volumes and timings for footsteps, heartbeat, creaks
    render.ts                palette, lighting, flicker, screen effects, layout

  game/                      pure game logic (no React, no drawing)
    Game.ts                  game state + tick; emits events to listeners
    grid.ts                  tiles, walls, line of sight, pathfinding, path smoothing
    guards.ts                vacuum AI: vision, patrol, chase, search
    player.ts                drawn paths and tap-to-walk routing
    movement.ts              moving an actor along a route
    particles.ts             pickup bursts
    level.ts                 builds a playable level from a map
    levels.ts                level maps and patrol routes
    scoring.ts               stars from times spotted
    selectors.ts             snapshot for the UI + derived labels (level, cookies, stars, summary)
    math.ts, types.ts

  hooks/
    useGame.ts               owns the Game, exposes snapshot + start / restart / loadLevel
    useGameEvent.ts          subscribes a handler to game events
    useGameLoop.ts           frame loop: tick, draw, returns the Skia picture
    useGameSounds.ts         event sounds + footsteps, heartbeat, creaks
    useRenderer.ts           owns the Renderer, triggers shake / red flash
    useTouchControls.ts      tap-to-walk and drag-to-draw
    useLayoutSize.ts         measures the game area

  components/
    game/GameView.tsx        game area (layout + loop + touch)
    game/GameCanvas.tsx      Skia canvas
    hud/Header.tsx, Stat.tsx, RestartButton.tsx
    cards/GameOverlay.tsx    picks the card for the current mode
    cards/IntroCard.tsx, CaughtCard.tsx, EscapedCard.tsx
    cards/Card.tsx, CardText.tsx, CardButton.tsx

  render/                    Skia drawing
    Renderer.ts              draws one frame in order
    staticLayer.ts           floor, counters, boxes, cobwebs (cached per level)
    lighting.ts              darkness, beams, vignette, grain, danger pulse
    robot.ts, vacuum.ts, items.ts
    ScreenFx.ts              flicker, shake, red flash
    paint.ts, layout.ts, types.ts

  audio/sfx.ts               loads and plays sound effects (expo-audio)
scripts/make-sfx.mjs         synthesizes the sound effects into assets/sfx/
```

## Sound effects

All sounds are synthesized by `scripts/make-sfx.mjs` (no downloaded audio). Tweak the recipes there and regenerate:

```bash
npm run sfx
```

## Adding a level

Add an entry to `LEVELS` in `src/game/levels.ts`. The map is a text grid where every row has the same length:

| Character | Meaning |

| `#` | Counter (wall) |
| `.` | Floor |
| `P` | Robot start |
| `C` | Cookie |
| `H` | Cardboard box (hiding spot) |
| `E` | Pet door (exit) |

`guards` is a list of patrol routes, one per vacuum. Each route is a list of `[row, col]` floor tiles; the vacuum walks between them in order and loops.

## Checks

```bash
npm run typecheck
npm run lint
```
