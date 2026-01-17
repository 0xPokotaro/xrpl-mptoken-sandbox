import { z } from "zod";

// XLS-89準拠のメタデータスキーマ
export const mptMetadataSchema = z
  .object({
    // 必須フィールド
    t: z
      .string()
      .regex(/^[A-Z0-9]+$/, "tickerは大文字英数字のみ使用できます")
      .max(6, "tickerは最大6文字までです"),
    n: z.string().min(1, "nameは必須です"),
    i: z.string().min(1, "iconは必須です"),
    ac: z.enum(["rwa", "memes", "wrapped", "gaming", "defi", "other"], {
      message:
        "asset_classは'rwa', 'memes', 'wrapped', 'gaming', 'defi', 'other'のいずれかである必要があります",
    }),
    in: z.string().min(1, "issuer_nameは必須です"),

    // 任意フィールド
    d: z.string().optional(),
    as: z
      .enum(
        [
          "stablecoin",
          "commodity",
          "real_estate",
          "private_credit",
          "equity",
          "treasury",
          "other",
        ],
        {
          message:
            "asset_subclassは'stablecoin', 'commodity', 'real_estate', 'private_credit', 'equity', 'treasury', 'other'のいずれかである必要があります",
        },
      )
      .optional(),
    us: z
      .array(
        z.object({
          u: z.string().min(1, "uriは必須です"),
          c: z.enum(["website", "social", "docs", "other"], {
            message:
              "categoryは'website', 'social', 'docs', 'other'のいずれかである必要があります",
          }),
          t: z.string().min(1, "titleは必須です"),
        }),
      )
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined)),
    ai: z.union([z.record(z.string(), z.any()), z.string()]).optional(),
  })
  .refine(
    (data) => {
      // asset_classが'rwa'の場合、asset_subclassは必須
      if (data.ac === "rwa") {
        return data.as !== undefined;
      }
      return true;
    },
    {
      message: "asset_classが'rwa'の場合、asset_subclassは必須です",
      path: ["as"],
    },
  );

export type MptMetadata = z.infer<typeof mptMetadataSchema>;

export const mptCreateFormSchema = z
  .object({
    // AssetScale: 0以上の整数、デフォルト0
    AssetScale: z.number().int().min(0).default(0),

    // MaximumAmount: 非負整数文字列、63ビット範囲（0x7FFFFFFFFFFFFFFF = 9223372036854775807）
    MaximumAmount: z
      .string()
      .optional()
      .refine(
        (val) => {
          if (!val) return true;
          const num = BigInt(val);
          const max = BigInt("0x7FFFFFFFFFFFFFFF");
          return num >= BigInt(0) && num <= max;
        },
        {
          message:
            "MaximumAmountは0から9223372036854775807の範囲で指定してください",
        },
      ),

    // TransferFee: 0-50000の範囲（0.001%刻み、0.000%から50.000%まで）
    TransferFee: z.number().int().min(0).max(50000).optional(),

    // MPTokenMetadata: XLS-89準拠のメタデータオブジェクト（オプション）
    MPTokenMetadata: mptMetadataSchema.optional(),

    // Flags: MPTokenIssuanceCreateFlagsInterface形式のオブジェクト（オプション）
    Flags: z
      .object({
        tfMPTCanLock: z.boolean().optional(),
        tfMPTRequireAuth: z.boolean().optional(),
        tfMPTCanEscrow: z.boolean().optional(),
        tfMPTCanTrade: z.boolean().optional(),
        tfMPTCanTransfer: z.boolean().optional(),
        tfMPTCanClawback: z.boolean().optional(),
      })
      .optional(),
  })
  .refine(
    (data) => {
      // TransferFeeが設定されている場合、FlagsにtfMPTCanTransferが設定されている必要がある
      if (data.TransferFee !== undefined && data.TransferFee > 0) {
        if (!data.Flags || !data.Flags.tfMPTCanTransfer) {
          return false;
        }
      }
      return true;
    },
    {
      message:
        "TransferFeeを設定する場合は、FlagsにtfMPTCanTransferを設定してください",
      path: ["Flags"],
    },
  );

export type MptCreateFormData = z.infer<typeof mptCreateFormSchema>;
