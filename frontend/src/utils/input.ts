import { usePlayerStore } from '../stores/playerStore';
import { getWebSocketClient } from '../network/websocketClient';

/**
 * Handle punch action
 */
export function handlePunch(side: 'left' | 'right') {
  const client = getWebSocketClient();
  client.sendAction(side === 'left' ? 'punch_left' : 'punch_right');
}

/**
 * Handle block action
 */
export function handleBlock(active: boolean) {
  const client = getWebSocketClient();
  client.sendAction('block', { active });
  usePlayerStore.getState().updateLocalPlayer({ isBlocking: active });
}

/**
 * Handle dodge action
 */
export function handleDodge(active: boolean) {
  const client = getWebSocketClient();
  client.sendAction('dodge', { active });
  usePlayerStore.getState().updateLocalPlayer({ isDodging: active });
}

/**
 * Handle movement (joystick input)
 */
export function handleMovement(deltaX: number, deltaZ: number) {
  const { localPlayer } = usePlayerStore.getState();
  if (!localPlayer) return;

  const speed = 0.1;
  const newPosition = {
    x: localPlayer.position.x + deltaX * speed,
    y: localPlayer.position.y,
    z: localPlayer.position.z + deltaZ * speed,
  };

  usePlayerStore.getState().updateLocalPlayer({ position: newPosition });
  
  const client = getWebSocketClient();
  client.sendPosition(newPosition, localPlayer.rotation);
}

/**
 * Debounce function to prevent action spam
 */
export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

