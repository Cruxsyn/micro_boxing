import { usePlayerStore } from '../stores/playerStore';
import { getWebSocketClient } from '../network/websocketClient';
import { Platform } from 'react-native';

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

/**
 * Keyboard input handler for web
 */
export class KeyboardInputHandler {
  private keys: Set<string> = new Set();
  private movementInterval: ReturnType<typeof setInterval> | null = null;
  private readonly moveSpeed = 0.1;

  constructor() {
    if (Platform.OS === 'web') {
      this.setupKeyboardListeners();
    }
  }

  private setupKeyboardListeners() {
    if (typeof window === 'undefined') return;

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private handleKeyDown = (event: KeyboardEvent) => {
    this.keys.add(event.key.toLowerCase());
    this.updateMovement();
    
    // Handle action keys
    switch (event.key.toLowerCase()) {
      case 'j':
        handlePunch('left');
        break;
      case 'k':
        handlePunch('right');
        break;
      case 'space':
        event.preventDefault();
        handleBlock(true);
        break;
      case 'shift':
        handleDodge(true);
        break;
    }
  };

  private handleKeyUp = (event: KeyboardEvent) => {
    this.keys.delete(event.key.toLowerCase());
    this.updateMovement();
    
    switch (event.key.toLowerCase()) {
      case 'space':
        handleBlock(false);
        break;
      case 'shift':
        handleDodge(false);
        break;
    }
  };

  private updateMovement() {
    if (this.movementInterval) {
      clearInterval(this.movementInterval);
      this.movementInterval = null;
    }

    if (this.keys.size === 0) return;

    let deltaX = 0;
    let deltaZ = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) {
      deltaZ -= this.moveSpeed;
    }
    if (this.keys.has('s') || this.keys.has('arrowdown')) {
      deltaZ += this.moveSpeed;
    }
    if (this.keys.has('a') || this.keys.has('arrowleft')) {
      deltaX -= this.moveSpeed;
    }
    if (this.keys.has('d') || this.keys.has('arrowright')) {
      deltaX += this.moveSpeed;
    }

    if (deltaX !== 0 || deltaZ !== 0) {
      handleMovement(deltaX, deltaZ);
      
      // Continuous movement
      this.movementInterval = setInterval(() => {
        handleMovement(deltaX, deltaZ);
      }, 16); // ~60fps
    }
  }

  cleanup() {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown);
      window.removeEventListener('keyup', this.handleKeyUp);
    }
    if (this.movementInterval) {
      clearInterval(this.movementInterval);
    }
  }
}

