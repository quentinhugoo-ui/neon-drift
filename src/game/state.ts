// Pure game rules: no Three.js here, so they stay easy to test.

export const LANE_HALF_WIDTH = 6;
export const PLAYER_RADIUS = 0.6;
export const SPAWN_DISTANCE = 80;

export type Kind = 'block' | 'orb';

export interface Thing {
  id: number;
  kind: Kind;
  x: number;
  z: number; // distance ahead of the player; reaches 0 at the player
  radius: number;
}

export interface GameState {
  phase: 'ready' | 'playing' | 'over';
  playerX: number;
  speed: number;
  distance: number;
  score: number;
  things: Thing[];
  nextId: number;
  spawnTimer: number;
}

export interface Input {
  left: boolean;
  right: boolean;
}

export function createState(): GameState {
  return { phase: 'ready', playerX: 0, speed: 20, distance: 0, score: 0, things: [], nextId: 1, spawnTimer: 0 };
}

export function start(): GameState {
  return { ...createState(), phase: 'playing' };
}

export function overlaps(ax: number, az: number, ar: number, bx: number, bz: number, br: number): boolean {
  const dx = ax - bx;
  const dz = az - bz;
  const r = ar + br;
  return dx * dx + dz * dz < r * r;
}

/** Advances the game by dt seconds. `rand` returns a number in [0, 1). */
export function step(state: GameState, input: Input, dt: number, rand: () => number = Math.random): GameState {
  if (state.phase !== 'playing') return state;

  const move = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const playerX = clamp(state.playerX + move * 12 * dt, -LANE_HALF_WIDTH, LANE_HALF_WIDTH);
  const speed = Math.min(60, state.speed + 0.8 * dt);
  const advance = speed * dt;

  let score = state.score;
  let phase: GameState['phase'] = 'playing';
  const things: Thing[] = [];

  for (const t of state.things) {
    const z = t.z - advance;
    if (z < -5) continue;
    if (overlaps(playerX, 0, PLAYER_RADIUS, t.x, z, t.radius)) {
      if (t.kind === 'orb') {
        score += 10;
        continue;
      }
      phase = 'over';
    }
    things.push({ ...t, z });
  }

  let nextId = state.nextId;
  let spawnTimer = state.spawnTimer - dt;
  while (spawnTimer <= 0) {
    const kind: Kind = rand() < 0.25 ? 'orb' : 'block';
    const x = (rand() * 2 - 1) * LANE_HALF_WIDTH;
    things.push({ id: nextId++, kind, x, z: SPAWN_DISTANCE, radius: kind === 'orb' ? 0.5 : 1 });
    spawnTimer += Math.max(0.18, 0.6 - speed / 150);
  }

  const distance = state.distance + advance;
  score += Math.floor(distance) - Math.floor(state.distance);

  return { phase, playerX, speed, distance, score, things, nextId, spawnTimer };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
