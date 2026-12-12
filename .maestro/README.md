# Maestro E2E Flows

Maestro is a mobile UI testing framework that runs flows on a real device or simulator/emulator.

## Setup

Install the Maestro CLI (once per machine):

```bash
curl -Ls "https://get.maestro.mobile.dev" | bash
```

## Running flows

```bash
# Run all flows in order
maestro test .maestro/

# Run a single flow
maestro test .maestro/01_app_launch.yaml
```

The app must already be installed on the connected device or running simulator before Maestro runs.
Use `npx expo run:ios` / `npx expo run:android` to build a development build first, or install
a production build from EAS.

## Flows

| File | What it covers |
|------|---------------|
| `01_app_launch.yaml` | App opens and the Level 1 intro card is visible |
| `02_start_level.yaml` | Tapping Start dismisses the intro card and shows the HUD |
| `03_restart.yaml` | Tapping Restart resets to the same level intro card |
| `04_next_level.yaml` | Tapping Next Level on the result card loads Level 2 |
