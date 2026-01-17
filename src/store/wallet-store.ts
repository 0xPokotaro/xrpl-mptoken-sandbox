import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WalletState {
  address: string | null;
  seed: string | null;
  setWallet: (address: string, seed: string) => void;
  clearWallet: () => void;
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      address: null,
      seed: null,
      setWallet: (address, seed) => set({ address, seed }),
      clearWallet: () => set({ address: null, seed: null }),
    }),
    {
      name: "wallet-storage",
    },
  ),
);
