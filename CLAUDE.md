# Neon Drift — notes for agents

- `src/game/state.ts` holds every rule of the game as pure functions (no Three.js). New rules go there, with a test in `state.test.ts`.
- `src/game/scene.ts` only draws a `GameState`; it decides nothing.
- `src/ui/` is the HTML layer (HUD, overlay, styles).
- Before handing in: `npm run check` (types + tests) and `npm run build` must pass.
- Keep a task inside the files its brief names.
