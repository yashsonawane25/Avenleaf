import { describe, expect, it } from 'vitest';
import {
  BOOK_SPRING_CONFIGS,
  computeGridPositions,
  computeOrbitPositions,
  createBookChannels,
  stepSpring,
} from '@/components/hero-3d/physics';

describe('3D Editorial Book physics & layout solvers', () => {
  it('converges 2nd-order symplectic springs cleanly to target without NaN', () => {
    const state = { value: 0, velocity: 0 };
    let stillMoving = true;

    for (let frame = 0; frame < 300 && stillMoving; frame += 1) {
      stillMoving = stepSpring(state, 100, BOOK_SPRING_CONFIGS.x, 1 / 60);
    }

    expect(stillMoving).toBe(false);
    expect(state.value).toBe(100);
    expect(state.velocity).toBe(0);
  });

  it('produces finite deterministic superellipse orbit positions for 10 books', () => {
    const a = computeOrbitPositions(10, 1440, 860, 0, 1);
    const b = computeOrbitPositions(10, 1440, 860, 0, 1);

    expect(a).toHaveLength(10);
    expect(a).toEqual(b);

    for (const point of a) {
      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.y)).toBe(true);
      expect(Number.isFinite(point.z)).toBe(true);
      expect(point.scale).toBeGreaterThan(0.5);
    }
  });

  it('adapts shelf grid height across mobile, tablet, and desktop widths', () => {
    const mobile = computeGridPositions(10, 360, 120, 96);
    const desktop = computeGridPositions(10, 1440, 120, 96);

    expect(mobile.positions).toHaveLength(10);
    expect(desktop.positions).toHaveLength(10);
    expect(mobile.requiredHeight).toBeGreaterThan(desktop.requiredHeight);
    expect(createBookChannels({ x: 24, open: 1 }).x.value).toBe(24);
  });
});
