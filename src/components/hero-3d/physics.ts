/**
 * Pure TypeScript 3D editorial book physics and layout solvers.
 * Designed for zero allocations inside the hot requestAnimationFrame loop.
 */

export interface SpringState {
  value: number;
  velocity: number;
}

export interface SpringConfig {
  stiffness: number;
  damping: number;
}

export type BookChannel = 'x' | 'y' | 'z' | 'rx' | 'ry' | 'rz' | 's' | 'o' | 'open';

export type BookChannelMap = Record<BookChannel, SpringState>;
export type BookTargetMap = Record<BookChannel, number>;

export interface OrbitPoint {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  orderIndex: number;
}

export interface GridLayoutResult {
  positions: OrbitPoint[];
  requiredHeight: number;
  scale: number;
}

export interface DragTracker {
  isDragging: boolean;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastTimeMs: number;
  vx: number;
  vy: number;
  distanceMoved: number;
}

export const BOOK_CHANNELS: readonly BookChannel[] = [
  'x',
  'y',
  'z',
  'rx',
  'ry',
  'rz',
  's',
  'o',
  'open',
];

export const BOOK_SPRING_CONFIGS: Record<BookChannel, SpringConfig> = {
  x: { stiffness: 120, damping: 17 },
  y: { stiffness: 120, damping: 17 },
  z: { stiffness: 140, damping: 20 },
  rx: { stiffness: 160, damping: 18 },
  ry: { stiffness: 160, damping: 18 },
  rz: { stiffness: 120, damping: 15 },
  s: { stiffness: 170, damping: 21 },
  o: { stiffness: 90, damping: 19 },
  open: { stiffness: 110, damping: 20 },
};

const SPRING_SUBSTEPS = 4;
const SETTLE_POSITION_EPSILON = 0.0015;
const SETTLE_VELOCITY_EPSILON = 0.0025;
const CLICK_DRAG_THRESHOLD_PX = 6;
const DEFAULT_MAX_THROW_VELOCITY = 1650;

const LUT_SEGMENTS = 720;
const lutX = new Float64Array(LUT_SEGMENTS + 1);
const lutY = new Float64Array(LUT_SEGMENTS + 1);
const lutCumLen = new Float64Array(LUT_SEGMENTS + 1);
let cachedLutRx = -1;
let cachedLutRy = -1;

let cachedSlotCount = -1;
let cachedSlotSeed = -1;
let cachedSlots = new Int32Array(0);

export function clampNumber(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function createBookTargets(initial?: Partial<BookTargetMap>): BookTargetMap {
  return {
    x: initial?.x ?? 0,
    y: initial?.y ?? 0,
    z: initial?.z ?? 0,
    rx: initial?.rx ?? 0,
    ry: initial?.ry ?? 0,
    rz: initial?.rz ?? 0,
    s: initial?.s ?? 1,
    o: initial?.o ?? 1,
    open: initial?.open ?? 0,
  };
}

export function createBookChannels(initial?: Partial<BookTargetMap>): BookChannelMap {
  const base = createBookTargets(initial);
  return {
    x: { value: base.x, velocity: 0 },
    y: { value: base.y, velocity: 0 },
    z: { value: base.z, velocity: 0 },
    rx: { value: base.rx, velocity: 0 },
    ry: { value: base.ry, velocity: 0 },
    rz: { value: base.rz, velocity: 0 },
    s: { value: base.s, velocity: 0 },
    o: { value: base.o, velocity: 0 },
    open: { value: base.open, velocity: 0 },
  };
}

/**
 * Integrates a 2nd-order spring in 4 symplectic Euler substeps per frame.
 * Mutates `state` in place for zero heap allocations inside the animation loop.
 * Returns `true` while the spring has not yet settled at `target`.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  config: SpringConfig,
  dt: number,
): boolean {
  const clampedDt = clampNumber(dt, 0, 0.05);
  if (clampedDt === 0) {
    return (
      Math.abs(state.value - target) > SETTLE_POSITION_EPSILON ||
      Math.abs(state.velocity) > SETTLE_VELOCITY_EPSILON
    );
  }

  const subDt = clampedDt / SPRING_SUBSTEPS;
  const { stiffness, damping } = config;

  for (let step = 0; step < SPRING_SUBSTEPS; step += 1) {
    const accel = -stiffness * (state.value - target) - damping * state.velocity;
    state.velocity += accel * subDt;
    state.value += state.velocity * subDt;
  }

  if (
    Math.abs(state.value - target) <= SETTLE_POSITION_EPSILON &&
    Math.abs(state.velocity) <= SETTLE_VELOCITY_EPSILON
  ) {
    state.value = target;
    state.velocity = 0;
    return false;
  }

  return true;
}

/** Steps all 9 physical channels of one book in place; returns true if any channel remains active. */
export function stepBookChannels(
  channels: BookChannelMap,
  targets: BookTargetMap,
  dt: number,
): boolean {
  let active = false;
  for (const key of BOOK_CHANNELS) {
    if (stepSpring(channels[key], targets[key], BOOK_SPRING_CONFIGS[key], dt)) {
      active = true;
    }
  }
  return active;
}

/** Responsive hardcover book geometry matching the 3:4 SVG cover aspect ratio. */
export function getBookDimensions(stageWidth: number): {
  width: number;
  height: number;
  depth: number;
} {
  const width = Math.round(clampNumber(stageWidth * 0.118, 124, 204));
  const height = Math.round(width * (4 / 3));
  const depth = Math.max(15, Math.round(width * 0.125));
  return { width, height, depth };
}

function seededUnit(index: number, seed: number): number {
  let x = (Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(seed + 1, 0x85ebca6b)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b) >>> 0;
  x ^= x >>> 16;
  return x / 4294967296;
}

function ensureSlotPermutation(count: number, shuffleSeed: number): Int32Array {
  if (cachedSlotCount === count && cachedSlotSeed === shuffleSeed) {
    return cachedSlots;
  }
  if (cachedSlots.length < count) {
    cachedSlots = new Int32Array(count);
  }
  for (let i = 0; i < count; i += 1) {
    cachedSlots[i] = i;
  }
  if (shuffleSeed !== 0 && count > 1) {
    for (let i = count - 1; i > 0; i -= 1) {
      const j = Math.floor(seededUnit(i + count * 17, shuffleSeed) * (i + 1));
      const a = cachedSlots[i] ?? i;
      const b = cachedSlots[j] ?? j;
      cachedSlots[i] = b;
      cachedSlots[j] = a;
    }
  }
  cachedSlotCount = count;
  cachedSlotSeed = shuffleSeed;
  return cachedSlots;
}

function ensureSuperellipseLut(rx: number, ry: number): void {
  if (Math.abs(rx - cachedLutRx) < 0.5 && Math.abs(ry - cachedLutRy) < 0.5) {
    return;
  }
  let totalLen = 0;
  let prevX = rx;
  let prevY = 0;
  lutX[0] = prevX;
  lutY[0] = prevY;
  lutCumLen[0] = 0;

  for (let i = 1; i <= LUT_SEGMENTS; i += 1) {
    const theta = (i / LUT_SEGMENTS) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    // Exponent 0.5 squircle parameterization frames the central editorial statement cleanly.
    const x = rx * Math.sign(cosT) * Math.sqrt(Math.abs(cosT));
    const y = ry * Math.sign(sinT) * Math.sqrt(Math.abs(sinT));
    const dx = x - prevX;
    const dy = y - prevY;
    totalLen += Math.hypot(dx, dy);
    lutX[i] = x;
    lutY[i] = y;
    lutCumLen[i] = totalLen;
    prevX = x;
    prevY = y;
  }

  const invTotal = totalLen > 0 ? 1 / totalLen : 1;
  for (let i = 0; i <= LUT_SEGMENTS; i += 1) {
    lutCumLen[i] = (lutCumLen[i] ?? 0) * invTotal;
  }

  cachedLutRx = rx;
  cachedLutRy = ry;
}

function sampleLutAtFraction(fraction: number): { x: number; y: number } {
  const wrapped = ((fraction % 1) + 1) % 1;
  let lo = 0;
  let hi = LUT_SEGMENTS;

  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if ((lutCumLen[mid] ?? 0) <= wrapped) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const lenA = lutCumLen[lo] ?? 0;
  const lenB = lutCumLen[hi] ?? 1;
  const span = lenB - lenA;
  const t = span > 1e-7 ? (wrapped - lenA) / span : 0;

  const xA = lutX[lo] ?? 0;
  const xB = lutX[hi] ?? xA;
  const yA = lutY[lo] ?? 0;
  const yB = lutY[hi] ?? yA;

  return {
    x: xA + (xB - xA) * t,
    y: yA + (yB - yA) * t,
  };
}

function ensureOutPoint(out: OrbitPoint[], index: number): OrbitPoint {
  let point = out[index];
  if (!point) {
    point = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1, orderIndex: index };
    out[index] = point;
  }
  return point;
}

/**
 * Computes equal arc-length positions on a squircle superellipse framing the center statement.
 * Pass a pre-allocated `out` array to keep per-frame allocations at zero.
 */
export function computeOrbitPositions(
  count: number,
  width: number,
  height: number,
  scrollOffset: number,
  shuffleSeed: number,
  out: OrbitPoint[] = [],
): OrbitPoint[] {
  if (count <= 0 || width <= 0 || height <= 0) {
    out.length = 0;
    return out;
  }

  const dims = getBookDimensions(width);
  const cx = width * 0.5;
  const cy = height * 0.505;
  const maxRx = Math.max(120, width * 0.5 - dims.width * 0.68);
  const maxRy = Math.max(110, height * 0.5 - dims.height * 0.68);
  const rx = Math.min(width * 0.415, maxRx);
  const ry = Math.min(height * 0.385, maxRy);

  ensureSuperellipseLut(rx, ry);
  const slots = ensureSlotPermutation(count, shuffleSeed);
  out.length = count;

  const topClearanceWidth = width * 0.22;
  const bottomClearanceWidth = width * 0.17;

  for (let i = 0; i < count; i += 1) {
    const slot = slots[i] ?? i;
    const fraction = slot / count + scrollOffset;
    const sample = sampleLutAtFraction(fraction);
    const point = ensureOutPoint(out, i);

    const nx = rx > 0 ? sample.x / rx : 0;
    const ny = ry > 0 ? sample.y / ry : 0;

    let yOffset = 0;
    let zDepth = -14 + (seededUnit(i * 5 + 1, shuffleSeed) - 0.5) * 42 + (ny > 0 ? 16 : -8);
    let scale = 0.96 + (seededUnit(i * 5 + 2, shuffleSeed) - 0.5) * 0.12;

    if (sample.y < 0 && Math.abs(sample.x) < topClearanceWidth) {
      const clearance = 1 - Math.abs(sample.x) / topClearanceWidth;
      scale *= 1 - 0.15 * clearance;
      zDepth -= 34 * clearance;
      yOffset -= 10 * clearance;
    } else if (sample.y > 0 && Math.abs(sample.x) < bottomClearanceWidth) {
      const bottomClearance = 1 - Math.abs(sample.x) / bottomClearanceWidth;
      scale *= 1 - 0.08 * bottomClearance;
      zDepth -= 18 * bottomClearance;
    }

    point.x = cx + sample.x;
    point.y = cy + sample.y + yOffset;
    point.z = zDepth;
    point.rx = ny * 7.5;
    point.ry = -nx * 14 + (seededUnit(i * 5 + 3, shuffleSeed) - 0.5) * 7;
    point.rz = (seededUnit(i * 5 + 4, shuffleSeed) - 0.5) * 14;
    point.scale = scale;
    point.orderIndex = slot;
  }

  return out;
}

/**
 * Computes balanced multi-column shelf grid coordinates for Orbit <-> Grid morphing.
 */
export function computeGridPositions(
  count: number,
  width: number,
  topClearance: number,
  bottomClearance: number,
  out: OrbitPoint[] = [],
): GridLayoutResult {
  if (count <= 0 || width <= 0) {
    out.length = 0;
    return { positions: out, requiredHeight: topClearance + bottomClearance, scale: 1 };
  }

  const dims = getBookDimensions(width);
  const cols = width >= 1320 ? (count <= 10 ? 5 : 6) : width >= 1040 ? 5 : width >= 820 ? 4 : 3;
  const rows = Math.ceil(count / cols);

  const horizontalMargin = Math.max(28, width * 0.055);
  const usableWidth = Math.max(320, width - horizontalMargin * 2);
  const colGap = Math.max(18, Math.min(36, usableWidth * 0.03));
  const maxCardW = (usableWidth - colGap * (cols - 1)) / cols;
  const scale = clampNumber(maxCardW / dims.width, 0.64, 0.92);

  const cardW = dims.width * scale;
  const cardH = dims.height * scale;
  const rowGap = Math.max(26, Math.round(cardH * 0.18));

  const gridTotalHeight = rows * cardH + (rows - 1) * rowGap;
  const requiredHeight = Math.ceil(topClearance + gridTotalHeight + bottomClearance);

  out.length = count;
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const itemsInRow = row === rows - 1 ? count - row * cols : cols;
    const rowWidth = itemsInRow * cardW + (itemsInRow - 1) * colGap;
    const rowStartX = (width - rowWidth) * 0.5;

    const point = ensureOutPoint(out, i);
    point.x = rowStartX + col * (cardW + colGap) + cardW * 0.5;
    point.y = topClearance + row * (cardH + rowGap) + cardH * 0.5;
    point.z = 0;
    point.rx = 2.5;
    point.ry = 11;
    point.rz = 0;
    point.scale = scale;
    point.orderIndex = i;
  }

  return { positions: out, requiredHeight, scale };
}

export function createDragTracker(): DragTracker {
  return {
    isDragging: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTimeMs: 0,
    vx: 0,
    vy: 0,
    distanceMoved: 0,
  };
}

export function startDrag(
  tracker: DragTracker,
  clientX: number,
  clientY: number,
  timeMs: number,
): void {
  tracker.isDragging = true;
  tracker.startX = clientX;
  tracker.startY = clientY;
  tracker.lastX = clientX;
  tracker.lastY = clientY;
  tracker.lastTimeMs = timeMs;
  tracker.vx = 0;
  tracker.vy = 0;
  tracker.distanceMoved = 0;
}

export function updateDrag(
  tracker: DragTracker,
  clientX: number,
  clientY: number,
  timeMs: number,
  maxVelocity = DEFAULT_MAX_THROW_VELOCITY,
): void {
  if (!tracker.isDragging) return;
  const dx = clientX - tracker.lastX;
  const dy = clientY - tracker.lastY;
  const dtSec = Math.max(0.004, (timeMs - tracker.lastTimeMs) / 1000);

  const instVx = clampNumber(dx / dtSec, -maxVelocity, maxVelocity);
  const instVy = clampNumber(dy / dtSec, -maxVelocity, maxVelocity);

  tracker.vx = clampNumber(tracker.vx * 0.35 + instVx * 0.65, -maxVelocity, maxVelocity);
  tracker.vy = clampNumber(tracker.vy * 0.35 + instVy * 0.65, -maxVelocity, maxVelocity);
  tracker.distanceMoved += Math.hypot(dx, dy);
  tracker.lastX = clientX;
  tracker.lastY = clientY;
  tracker.lastTimeMs = timeMs;
}

export function releaseDrag(
  tracker: DragTracker,
  impulseScale = 0.08,
  maxVelocity = DEFAULT_MAX_THROW_VELOCITY,
): { vx: number; vy: number; wasClick: boolean } {
  tracker.isDragging = false;
  const wasClick = tracker.distanceMoved < CLICK_DRAG_THRESHOLD_PX;
  const vx = wasClick ? 0 : clampNumber(tracker.vx * impulseScale, -maxVelocity, maxVelocity);
  const vy = wasClick ? 0 : clampNumber(tracker.vy * impulseScale, -maxVelocity, maxVelocity);
  tracker.vx = 0;
  tracker.vy = 0;
  return { vx, vy, wasClick };
}

/** Viscous exponential damping independent of monitor refresh rate. */
export function stepThrowDecay(velocity: number, dampingPerSecond: number, dt: number): number {
  const decayed = velocity * Math.exp(-dampingPerSecond * clampNumber(dt, 0, 0.05));
  return Math.abs(decayed) < 0.0005 ? 0 : decayed;
}
