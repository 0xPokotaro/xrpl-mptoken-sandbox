"use client";

import { useForm } from "@tanstack/react-form";
import { Wallet } from "xrpl";
import { useWalletStore } from "@/store/wallet-store";
import { toast } from "sonner";
import { walletFormSchema, type WalletFormData } from "./schema";

export function useRegisterWalletForm() {
  const { setWallet } = useWalletStore();
  const form = useForm({
    defaultValues: {
      seed: "",
    },
    onSubmit: async ({ value }: { value: WalletFormData }) => {
      // Zodスキーマでバリデーション
      const result = walletFormSchema.safeParse(value);
      if (!result.success) {
        throw new Error(
          result.error.issues[0]?.message || "バリデーションエラー",
        );
      }

      try {
        const wallet = Wallet.fromSeed(value.seed);
        setWallet(wallet.address, value.seed);
        form.reset();
        toast.success("ウォレットを保存しました");
      } catch (error) {
        toast.error("ウォレットの保存に失敗しました");
        throw error;
      }
    },
  });

  return form;
}
