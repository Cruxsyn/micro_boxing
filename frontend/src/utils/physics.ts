import { Vec3 } from '../stores/playerStore';

/**
 * Calculate distance between two 3D points
 */
export function calculateDistance(pos1: Vec3, pos2: Vec3): number {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  const dz = pos1.z - pos2.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Check if a punch hits the opponent
 */
export function checkPunchHit(
  attackerPos: Vec3,
  attackerRotation: Vec3,
  targetPos: Vec3,
  punchRange: number = 1.5
): boolean {
  const distance = calculateDistance(attackerPos, targetPos);
  return distance <= punchRange;
}

/**
 * Apply knockback to a player
 */
export function applyKnockback(
  position: Vec3,
  direction: Vec3,
  force: number
): Vec3 {
  return {
    x: position.x + direction.x * force,
    y: position.y + direction.y * force,
    z: position.z + direction.z * force,
  };
}

/**
 * Clamp position within environment bounds
 */
export function clampPosition(
  position: Vec3,
  bounds: { min: Vec3; max: Vec3 }
): Vec3 {
  return {
    x: Math.max(bounds.min.x, Math.min(bounds.max.x, position.x)),
    y: Math.max(bounds.min.y, Math.min(bounds.max.y, position.y)),
    z: Math.max(bounds.min.z, Math.min(bounds.max.z, position.z)),
  };
}

/**
 * Get environment bounds based on type
 */
export function getEnvironmentBounds(environment: string): { min: Vec3; max: Vec3 } {
  switch (environment) {
    case 'car':
      return {
        min: { x: -2, y: 0, z: -1 },
        max: { x: 2, y: 1.5, z: 1 },
      };
    case 'phone_booth':
      return {
        min: { x: -1, y: 0, z: -1 },
        max: { x: 1, y: 2, z: 1 },
      };
    case 'elevator':
      return {
        min: { x: -1.5, y: 0, z: -1.5 },
        max: { x: 1.5, y: 2.5, z: 1.5 },
      };
    case 'fridge':
      return {
        min: { x: -1, y: 0, z: -0.5 },
        max: { x: 1, y: 1.8, z: 0.5 },
      };
    default:
      return {
        min: { x: -2, y: 0, z: -2 },
        max: { x: 2, y: 2, z: 2 },
      };
  }
}


