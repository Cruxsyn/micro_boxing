import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Player {
  id: string;
  health: number;
  stamina: number;
  position: Vec3;
  rotation: Vec3;
  isBlocking: boolean;
  isDodging: boolean;
}

interface PlayerState {
  localPlayerId: string | null;
  localPlayer: Player | null;
  opponent: Player | null;
}

interface PlayerActions {
  setLocalPlayerId: (id: string) => void;
  updateLocalPlayer: (updates: Partial<Player>) => void;
  updateOpponent: (updates: Partial<Player>) => void;
  setPlayers: (local: Player, opponent: Player) => void;
  reset: () => void;
}

const initialState: PlayerState = {
  localPlayerId: null,
  localPlayer: null,
  opponent: null,
};

export const usePlayerStore = create<PlayerState & PlayerActions>()(
  immer((set) => ({
    ...initialState,
    setLocalPlayerId: (id) =>
      set((state) => {
        state.localPlayerId = id;
      }),
    updateLocalPlayer: (updates) =>
      set((state) => {
        if (state.localPlayer) {
          Object.assign(state.localPlayer, updates);
        }
      }),
    updateOpponent: (updates) =>
      set((state) => {
        if (state.opponent) {
          Object.assign(state.opponent, updates);
        }
      }),
    setPlayers: (local, opponent) =>
      set((state) => {
        state.localPlayer = local;
        state.opponent = opponent;
      }),
    reset: () =>
      set((state) => {
        Object.assign(state, initialState);
      }),
  }))
);


