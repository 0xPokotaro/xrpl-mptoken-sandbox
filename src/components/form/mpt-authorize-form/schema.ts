import { z } from "zod";

// XRPLアドレスの簡易バリデーション（rで始まる43文字の文字列）
const xrplAddressRegex = /^r[1-9A-HJ-NP-Za-km-z]{25,34}$/;

export const mptAuthorizeFormSchema = z.object({
  // Account: ユーザー1またはユーザー2を選択
  Account: z.enum(["user1", "user2"], {
    message: "アカウントを選択してください",
  }),

  // MPTokenIssuanceID: 必須（文字列）
  MPTokenIssuanceID: z.string().min(1, "MPTokenIssuanceIDは必須です"),

  // Holder: オプション（XRPLアドレス形式、省略時は全体に適用）
  Holder: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val || val.trim() === "") return true; // 空文字列も許可（オプション）
        return xrplAddressRegex.test(val);
      },
      {
        message: "有効なXRPLアドレスを入力してください",
      },
    ),
});

export type MptAuthorizeFormData = z.infer<typeof mptAuthorizeFormSchema>;
