"use client";

import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { Wallet, Client } from "xrpl";
import { useWalletStore } from "@/store/wallet-store";
import { toast } from "sonner";
import { seedSchema, type SeedFormData } from "./schema";
import { WSS_URL } from "@/config/app";

export function useWalletSetupForm() {
  const { setWallet } = useWalletStore();
  const [isCreating, setIsCreating] = useState(false);
  const form = useForm({
    defaultValues: {
      seed: "",
    },
    onSubmit: async ({ value }: { value: SeedFormData }) => {
      // Zodスキーマでバリデーション
      const result = seedSchema.safeParse(value);
      if (!result.success) {
        throw new Error(
          result.error.issues[0]?.message || "バリデーションエラー",
        );
      }

      try {
        const wallet = Wallet.fromSeed(value.seed);
        setWallet(wallet.address, value.seed);
        form.reset();
        toast.success("ウォレットを設定しました");
      } catch (error) {
        toast.error("ウォレットの設定に失敗しました");
        throw error;
      }
    },
  });

  const handleCreateWallet = async () => {
    setIsCreating(true);
    const client = new Client(WSS_URL);

    try {
      await client.connect();
      const fundWallet = await client.fundWallet();
      const wallet = fundWallet.wallet;

      setWallet(wallet.address, wallet.seed || "");
      toast.success("ウォレットを作成しました");
    } catch (error) {
      toast.error("ウォレットの作成に失敗しました");
    } finally {
      await client.disconnect();
      setIsCreating(false);
    }
  };

  return {
    form,
    handleCreateWallet,
    isCreating,
  };
}
