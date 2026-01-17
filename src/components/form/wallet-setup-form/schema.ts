import { z } from "zod";
import { Wallet } from "xrpl";

export const seedSchema = z.object({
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

export type SeedFormData = z.infer<typeof seedSchema>;
