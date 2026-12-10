export type LaneIndex = 0 | 1 | 2;

export const LANE_X_POSITIONS: readonly [number, number, number] = [-3.2, 0, 3.2];

export interface CollectibleItem {
  id: number;
  lane: LaneIndex;
  z: number;
  kind: 'heart' | 'golden-heart';
  collected: boolean;
}

export interface TrafficObstacle {
  id: number;
  lane: LaneIndex;
  z: number;
  speed: number;
  color: number;
}

export interface HeartGameTickInput {
  dt: number;
  playerLane: LaneIndex;
  playerX: number;
  speedMultiplier: number; // 0.65 (brake) to 1.65 (accelerate)
  magnetTimer: number;
  distance: number;
  targetDistance: number;
  collectibles: CollectibleItem[];
  obstacles: TrafficObstacle[];
  invulnerableTimer: number;
}

export interface HeartGameTickResult {
  nextPlayerX: number;
  nextDistance: number;
  nextMagnetTimer: number;
  nextInvulnerableTimer: number;
  collectedRegular: number;
  collectedGolden: number;
  hitObstacle: boolean;
  reachedGoal: boolean;
}

export const HEART_GAME_MESSAGES: ReadonlyArray<{ threshold: number; message: string }> = [
  { threshold: 0, message: 'Collecting little moments with you.' },
  { threshold: 6, message: 'Every road feels better with you.' },
  { threshold: 14, message: 'One more reason to smile.' },
  { threshold: 22, message: 'Wish this drive could last forever.' },
];

export const GOLDEN_HEART_MESSAGE = "You're my favourite person to get lost with.";

export function getHeartMilestoneMessage(
  sessionHearts: number,
  unlockedGolden: boolean
): string {
  if (unlockedGolden) {
    return GOLDEN_HEART_MESSAGE;
  }
  let chosen = HEART_GAME_MESSAGES[0].message;
  for (const item of HEART_GAME_MESSAGES) {
    if (sessionHearts >= item.threshold) {
      chosen = item.message;
    }
  }
  return chosen;
}

export function moveLane(current: LaneIndex, delta: -1 | 1): LaneIndex {
  const next = current + delta;
  if (next <= 0) return 0;
  if (next >= 2) return 2;
  return next as LaneIndex;
}

export function stepHeartGame(input: HeartGameTickInput): HeartGameTickResult {
  const dt = Math.min(Math.max(input.dt, 0), 0.05);
  const baseSpeed = 24 * input.speedMultiplier;
  const targetX = LANE_X_POSITIONS[input.playerLane];
  const lerpAlpha = 1 - Math.exp(-12 * dt);
  const nextPlayerX = input.playerX + (targetX - input.playerX) * lerpAlpha;
  const nextDistance = input.distance + baseSpeed * dt;
  const nextMagnetTimer = Math.max(0, input.magnetTimer - dt);
  const nextInvulnerableTimer = Math.max(0, input.invulnerableTimer - dt);

  let collectedRegular = 0;
  let collectedGolden = 0;
  let hitObstacle = false;

  const magnetRadius = nextMagnetTimer > 0 ? 6.8 : 1.75;

  for (const c of input.collectibles) {
    if (c.collected) continue;
    c.z += baseSpeed * dt;
    const itemX = LANE_X_POSITIONS[c.lane];
    const dz = Math.abs(c.z);
    const dx = Math.abs(itemX - nextPlayerX);
    if (dz < (nextMagnetTimer > 0 ? 4.2 : 2.1) && dx < magnetRadius) {
      c.collected = true;
      if (c.kind === 'golden-heart') {
        collectedGolden += 1;
      } else {
        collectedRegular += 1;
      }
    }
  }

  for (const obs of input.obstacles) {
    obs.z += (baseSpeed - obs.speed) * dt;
    if (nextInvulnerableTimer <= 0) {
      const obsX = LANE_X_POSITIONS[obs.lane];
      if (Math.abs(obs.z) < 2.6 && Math.abs(obsX - nextPlayerX) < 1.35) {
        hitObstacle = true;
      }
    }
  }

  return {
    nextPlayerX,
    nextDistance,
    nextMagnetTimer,
    nextInvulnerableTimer: hitObstacle ? 1.2 : nextInvulnerableTimer,
    collectedRegular,
    collectedGolden,
    hitObstacle,
    reachedGoal: nextDistance >= input.targetDistance,
  };
}
