export interface Vec2 {
  x: number;
  z: number;
}

export interface CompanionState {
  x: number;
  z: number;
  yaw: number;
  walkSpeed: number;
  holdingHands: boolean;
  lookingAtVizzy: boolean;
}

export interface CompanionStepInput {
  dt: number;
  vizzyPos: Vec2;
  vizzyYaw: number;
  vizzyMoving: boolean;
  raya: CompanionState;
  boundsRadius: number;
}

export function clampToCircle(pos: Vec2, radius: number): Vec2 {
  const lenSq = pos.x * pos.x + pos.z * pos.z;
  if (lenSq <= radius * radius) return pos;
  const len = Math.sqrt(lenSq);
  return {
    x: (pos.x / len) * radius,
    z: (pos.z / len) * radius,
  };
}

export function normalizeAngle(a: number): number {
  let angle = a;
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export function lerpAngle(current: number, target: number, alpha: number): number {
  const diff = normalizeAngle(target - current);
  return normalizeAngle(current + diff * alpha);
}

/**
 * Computes Raya's natural companion position & facing relative to Vizzy.
 * When holding hands, she walks directly at his right side (offset ~0.72m).
 * Otherwise she trails softly beside and slightly behind him (~1.35m).
 */
export function stepCompanionFollow(input: CompanionStepInput): CompanionState {
  const dt = Math.min(Math.max(input.dt, 0), 0.05);
  const { vizzyPos, vizzyYaw, raya } = input;

  // Right vector from Vizzy's yaw (forward = [sin(yaw), cos(yaw)])
  const rightX = Math.cos(vizzyYaw);
  const rightZ = -Math.sin(vizzyYaw);
  const backX = -Math.sin(vizzyYaw);
  const backZ = -Math.cos(vizzyYaw);

  const sideOffset = raya.holdingHands ? 0.72 : 1.15;
  const backOffset = raya.holdingHands ? 0.06 : 0.68;

  const targetX = vizzyPos.x + rightX * sideOffset + backX * backOffset;
  const targetZ = vizzyPos.z + rightZ * sideOffset + backZ * backOffset;

  const dx = targetX - raya.x;
  const dz = targetZ - raya.z;
  const dist = Math.hypot(dx, dz);

  let nextX = raya.x;
  let nextZ = raya.z;
  let walkSpeed = 0;

  const followThreshold = raya.holdingHands ? 0.04 : 0.14;
  if (dist > followThreshold) {
    const responsiveness = raya.holdingHands ? 9.5 : 4.8;
    const stepAlpha = 1 - Math.exp(-responsiveness * dt);
    nextX += dx * stepAlpha;
    nextZ += dz * stepAlpha;
    walkSpeed = Math.min(4.5, (dist * stepAlpha) / Math.max(dt, 0.001));
  }

  const clamped = clampToCircle({ x: nextX, z: nextZ }, input.boundsRadius);

  // Face direction of travel when walking, or turn gently toward Vizzy when resting
  let targetYaw = vizzyYaw;
  if (walkSpeed > 0.35 && dist > 0.15) {
    targetYaw = Math.atan2(dx, dz);
  } else if (!input.vizzyMoving) {
    const toVizzyX = vizzyPos.x - clamped.x;
    const toVizzyZ = vizzyPos.z - clamped.z;
    if (Math.hypot(toVizzyX, toVizzyZ) > 0.1) {
      targetYaw = lerpAngle(vizzyYaw, Math.atan2(toVizzyX, toVizzyZ), 0.45);
    }
  }

  const yawAlpha = 1 - Math.exp(-7 * dt);
  const nextYaw = lerpAngle(raya.yaw, targetYaw, yawAlpha);

  return {
    x: clamped.x,
    z: clamped.z,
    yaw: nextYaw,
    walkSpeed,
    holdingHands: raya.holdingHands,
    lookingAtVizzy: !input.vizzyMoving && walkSpeed < 0.2,
  };
}
