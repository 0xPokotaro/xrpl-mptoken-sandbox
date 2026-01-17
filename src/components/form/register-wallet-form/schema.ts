import { z } from "zod";
import { Wallet } from "xrpl";

export const walletFormSchema = z.object({
  seed: z
    .string()
    .min(1, "Seedは必須です")
    .refine(
      (seed) => {
        try {
          Wallet.fromSeed(seed);
          return true;
        } catch {
          return false;
        }
      },
      {
        message: "無効なSeedです",
      },
    ),
});

export type WalletFormData = z.infer<typeof walletFormSchema>;
