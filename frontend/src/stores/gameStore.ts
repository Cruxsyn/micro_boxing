import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export type GameStatus = 'idle' | 'matchmaking' | 'playing' | 'paused' | 'finished';

export type Environment = 'car' | 'phone_booth' | 'elevator' | 'fridge';

interface GameState {
  status: GameStatus;
  environment: Environment | null;
  gameId: string | null;
  winner: string | null;
  startTime: number | null;
}

interface GameActions {
  setStatus: (status: GameStatus) => void;
  setEnvironment: (env: Environment) => void;
  setGameId: (id: string) => void;
  setWinner: (winner: string | null) => void;
  startGame: (gameId: string, environment: Environment) => void;
  endGame: (winner: string | null) => void;
  reset: () => void;
}

const initialState: GameState = {
  status: 'idle',
  environment: null,
  gameId: null,
  winner: null,
  startTime: null,
};

export const useGameStore = create<GameState & GameActions>()(
  immer((set) => ({
    ...initialState,
    setStatus: (status) =>
      set((state) => {
        state.status = status;
      }),
    setEnvironment: (env) =>
      set((state) => {
        state.environment = env;
      }),
    setGameId: (id) =>
      set((state) => {
        state.gameId = id;
      }),
    setWinner: (winner) =>
      set((state) => {
        state.winner = winner;
      }),
    startGame: (gameId, environment) =>
      set((state) => {
        state.gameId = gameId;
        state.environment = environment;
        state.status = 'playing';
        state.startTime = Date.now();
        state.winner = null;
      }),
    endGame: (winner) =>
      set((state) => {
        state.status = 'finished';
        state.winner = winner;
      }),
    reset: () =>
      set((state) => {
        Object.assign(state, initialState);
      }),
  }))
);


