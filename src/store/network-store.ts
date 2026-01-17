import { create } from "zustand";
import { Client } from "xrpl";

interface NetworkState {
  client: Client | null;
  isConnected: boolean;
  setClient: (client: Client | null) => void;
  setIsConnected: (isConnected: boolean) => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  client: null,
  isConnected: false,
  setClient: (client) => set({ client }),
  setIsConnected: (isConnected) => set({ isConnected }),
}));
