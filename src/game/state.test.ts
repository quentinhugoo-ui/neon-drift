import { describe, expect, it } from 'vitest';
import { createState, LANE_HALF_WIDTH, overlaps, start, step } from './state';

const still = { left: false, right: false };

describe('game rules', () => {
  it('does nothing before the run starts', () => {
    const s = createState();
    expect(step(s, still, 1)).toBe(s);
  });

  it('keeps the player inside the lane', () => {
    let s = start();
    for (let i = 0; i < 100; i++) s = step(s, { left: false, right: true }, 0.1, () => 0.99);
    expect(s.playerX).toBe(LANE_HALF_WIDTH);
  });

  it('ends the run on a block and scores an orb', () => {
    const base = { ...start(), spawnTimer: 10 };
    const hitBlock = step({ ...base, things: [{ id: 1, kind: 'block', x: 0, z: 0.1, radius: 1 }] }, still, 0.001);
    expect(hitBlock.phase).toBe('over');
    const hitOrb = step({ ...base, things: [{ id: 1, kind: 'orb', x: 0, z: 0.1, radius: 0.5 }] }, still, 0.001);
    expect(hitOrb.phase).toBe('playing');
    expect(hitOrb.score).toBe(10);
    expect(hitOrb.things).toHaveLength(0);
  });

  it('detects overlap by distance', () => {
    expect(overlaps(0, 0, 1, 1.5, 0, 1)).toBe(true);
    expect(overlaps(0, 0, 1, 2.5, 0, 1)).toBe(false);
  });
});
