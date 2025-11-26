import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

interface NetworkState {
  isConnected: boolean;
  latency: number | null;
  lastPingTime: number | null;
  connectionError: string | null;
  queuedMessages: Array<{ type: string; data: any }>;
}

interface NetworkActions {
  setConnected: (connected: boolean) => void;
  setLatency: (latency: number) => void;
  setConnectionError: (error: string | null) => void;
  queueMessage: (message: { type: string; data: any }) => void;
  clearQueue: () => void;
  reset: () => void;
}

const initialState: NetworkState = {
  isConnected: false,
  latency: null,
  lastPingTime: null,
  connectionError: null,
  queuedMessages: [],
};

export const useNetworkStore = create<NetworkState & NetworkActions>()(
  immer((set) => ({
    ...initialState,
    setConnected: (connected) =>
      set((state) => {
        state.isConnected = connected;
        if (connected) {
          state.connectionError = null;
        }
      }),
    setLatency: (latency) =>
      set((state) => {
        state.latency = latency;
      }),
    setConnectionError: (error) =>
      set((state) => {
        state.connectionError = error;
      }),
    queueMessage: (message) =>
      set((state) => {
        state.queuedMessages.push(message);
      }),
    clearQueue: () =>
      set((state) => {
        state.queuedMessages = [];
      }),
    reset: () =>
      set((state) => {
        Object.assign(state, initialState);
      }),
  }))
);


