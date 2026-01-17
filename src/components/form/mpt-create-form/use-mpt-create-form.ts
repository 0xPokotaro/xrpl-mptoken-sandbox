"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import {
  Wallet,
  convertStringToHex,
  Client,
  type MPTokenIssuanceCreate,
} from "xrpl";
import { useWalletStore } from "@/store/wallet-store";
import { toast } from "sonner";
import { mptCreateFormSchema, type MptCreateFormData } from "./schema";
import { WSS_URL } from "@/config/app";

export function useMptCreateForm() {
  const { address, seed } = useWalletStore();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      AssetScale: 0,
      MaximumAmount: undefined as string | undefined,
      TransferFee: 0,
      MPTokenMetadata: {
        t: "MPT",
        n: "MPToken",
        i: "https://example.org/mpt-icon.png",
        ac: "other" as const,
        as: undefined as
          | "stablecoin"
          | "commodity"
          | "real_estate"
          | "private_credit"
          | "equity"
          | "treasury"
          | "other"
          | undefined,
        in: "MPToken Issuer",
        d: undefined as string | undefined,
        us: undefined as
          | Array<{
              u: string;
              c: "website" | "social" | "docs" | "other";
              t: string;
            }>
          | undefined,
        ai: undefined as Record<string, any> | string | undefined,
      },
      Flags: {},
    },
    onSubmit: async ({ value }: { value: MptCreateFormData }) => {
      // Zodスキーマでバリデーション
      const validationResult = mptCreateFormSchema.safeParse(value);
      if (!validationResult.success) {
        const firstError = validationResult.error.issues[0];
        toast.error(
          `バリデーションエラー: ${firstError.path.join(".")} - ${firstError.message}`,
        );
        throw new Error(firstError.message);
      }

      const data = validationResult.data;

      if (!address || !seed) {
        toast.error("ウォレットが設定されていません");
        return;
      }

      // デバッグ用：送信データをログ出力
      console.log("送信データ:", JSON.stringify(data, null, 2));
      console.log("MPTokenMetadata型:", typeof data.MPTokenMetadata);
      console.log("MPTokenMetadata値:", data.MPTokenMetadata);

      // メタデータの前処理：空の配列やundefinedの値をクリーンアップ
      if (data.MPTokenMetadata) {
        const cleanedMetadata: any = { ...data.MPTokenMetadata };

        // us配列が空の場合はundefinedに変換
        if (
          cleanedMetadata.us &&
          Array.isArray(cleanedMetadata.us) &&
          cleanedMetadata.us.length === 0
        ) {
          cleanedMetadata.us = undefined;
        }

        // undefinedの値を削除
        Object.keys(cleanedMetadata).forEach((key) => {
          if (cleanedMetadata[key] === undefined) {
            delete cleanedMetadata[key];
          }
        });

        data.MPTokenMetadata = cleanedMetadata as typeof data.MPTokenMetadata;
      }

      const client = new Client(WSS_URL);

      try {
        await client.connect();

        // Walletインスタンスを生成
        const wallet = Wallet.fromSeed(seed);

        // トランザクションオブジェクトを作成
        const tx: MPTokenIssuanceCreate = {
          TransactionType: "MPTokenIssuanceCreate",
          Account: address,
        };

        // オプションフィールドを追加（値が存在する場合のみ）
        if (data.AssetScale !== undefined) {
          tx.AssetScale = data.AssetScale;
        }
        if (data.MaximumAmount) {
          tx.MaximumAmount = data.MaximumAmount;
        }
        // TransferFeeが0より大きい場合のみ追加
        if (data.TransferFee !== undefined && data.TransferFee > 0) {
          tx.TransferFee = data.TransferFee;
        }
        // メタデータオブジェクトをJSON文字列→hexに変換
        if (data.MPTokenMetadata) {
          // undefinedのキーを削除してJSONにシリアライズ
          const metadataToSerialize = Object.fromEntries(
            Object.entries(data.MPTokenMetadata).filter(
              ([_, v]) => v !== undefined,
            ),
          );
          const metadataJson = JSON.stringify(metadataToSerialize);
          const metadataHex = convertStringToHex(metadataJson);
          tx.MPTokenMetadata = metadataHex;
        }
        // フラグを追加（data.Flagsが存在する場合）
        const flags: Record<string, boolean> = {};
        if (data.Flags !== undefined) {
          if (data.Flags.tfMPTCanLock) flags.tfMPTCanLock = true;
          if (data.Flags.tfMPTRequireAuth) flags.tfMPTRequireAuth = true;
          if (data.Flags.tfMPTCanEscrow) flags.tfMPTCanEscrow = true;
          if (data.Flags.tfMPTCanTrade) flags.tfMPTCanTrade = true;
          if (data.Flags.tfMPTCanTransfer) flags.tfMPTCanTransfer = true;
          if (data.Flags.tfMPTCanClawback) flags.tfMPTCanClawback = true;
        }

        // フラグが1つ以上ある場合のみトランザクションに追加
        if (Object.keys(flags).length > 0) {
          tx.Flags = flags;
        }

        // トランザクションの自動入力（手数料、シーケンス番号など）
        const prepared = await client.autofill(tx);

        // トランザクションに署名
        const signedTx = wallet.sign(prepared);

        // トランザクションを送信
        const response = await client.submit(signedTx.tx_blob);

        if (response.result.engine_result === "tesSUCCESS") {
          toast.success("MPTokenの作成に成功しました");
          form.reset();
          // 一覧画面に遷移
          router.push("/list");
          return;
        } else {
          // 詳細なエラー情報を構築
          const errorParts = [];
          if (response.result.engine_result) {
            errorParts.push(`結果: ${response.result.engine_result}`);
          }
          if (response.result.engine_result_message) {
            errorParts.push(
              `メッセージ: ${response.result.engine_result_message}`,
            );
          }
          if (response.result.engine_result_code !== undefined) {
            errorParts.push(`コード: ${response.result.engine_result_code}`);
          }
          const errorDetail =
            errorParts.length > 0 ? errorParts.join("\n") : "不明なエラー";

          // コンソールに詳細を出力
          console.error("トランザクション送信エラー:", response.result);
          console.error("エラー詳細:", errorDetail);

          // エラーをthrow
          const error = new Error(
            `トランザクション送信に失敗しました: ${errorDetail}`,
          );
          throw error;
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "不明なエラーが発生しました";
        console.error("MPTokenの作成エラー:", error);
        toast.error(`MPTokenの作成に失敗しました: ${errorMessage}`);
        // エラーを再throw
        throw error;
      } finally {
        await client.disconnect();
      }
    },
  });

  return form;
}
