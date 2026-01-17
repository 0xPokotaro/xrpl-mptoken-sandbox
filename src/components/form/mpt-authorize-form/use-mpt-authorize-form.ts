"use client";

import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import {
  Wallet,
  Client,
  type MPTokenAuthorize,
  type AccountObjectsResponse,
} from "xrpl";
import { toast } from "sonner";
import type { MptAuthorizeFormData } from "./schema";
import { WSS_URL, USER_WALLET_1, USER_WALLET_2 } from "@/config/app";
import { useWalletStore } from "@/store/wallet-store";

type MPToken = {
  MPTokenIssuanceID: string;
};

export function useMptAuthorizeForm() {
  const { address: issuerAddress } = useWalletStore();
  const form = useForm({
    defaultValues: {
      Account: "user1" as const,
      MPTokenIssuanceID: "",
      Holder: "",
    },
    onSubmit: async ({ value }: { value: MptAuthorizeFormData }) => {
      // 選択されたウォレットを取得
      const selectedWallet =
        value.Account === "user1" ? USER_WALLET_1 : USER_WALLET_2;

      const client = new Client(WSS_URL);

      try {
        await client.connect();

        // Walletインスタンスを生成
        const wallet = Wallet.fromSeed(selectedWallet.seed);

        // MPTokenAuthorizeトランザクションを作成
        const tx: MPTokenAuthorize = {
          TransactionType: "MPTokenAuthorize",
          Account: selectedWallet.address,
          MPTokenIssuanceID: value.MPTokenIssuanceID,
        };

        // Holderが指定されている場合のみ追加
        if (value.Holder && value.Holder.trim() !== "") {
          tx.Holder = value.Holder.trim();
        }

        // トランザクションの自動入力（手数料、シーケンス番号など）
        const prepared = await client.autofill(tx);

        // トランザクションに署名
        const signedTx = wallet.sign(prepared);

        // トランザクションを送信
        const response = await client.submit(signedTx.tx_blob);

        if (response.result.engine_result === "tesSUCCESS") {
          toast.success("MPTokenの認証に成功しました");
          form.reset();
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
          let errorDetail =
            errorParts.length > 0 ? errorParts.join("\n") : "不明なエラー";

          // tecOBJECT_NOT_FOUNDエラーの場合、詳細な解決方法を追加
          if (response.result.engine_result === "tecOBJECT_NOT_FOUND") {
            errorDetail += "\n\n解決方法:";
            errorDetail +=
              "\nallow-listモードでは、まずホルダーがMPTokenAuthorizeトランザクションを送信してMPTokenエントリーを作成する必要があります。";
            if (value.Holder) {
              errorDetail += `\nホルダー（${value.Holder}）が先にMPTokenAuthorizeトランザクションを送信してください。`;
            }
            errorDetail += "\nその後、発行者が再度認証を実行してください。";
          }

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
        console.error("MPTokenの認証エラー:", error);
        toast.error(`MPTokenの認証に失敗しました: ${errorMessage}`);
        // エラーを再throw
        throw error;
      } finally {
        await client.disconnect();
      }
    },
  });

  // MPTokenリストの取得
  const { data: mptokens = [], isLoading: isLoadingTokens } = useQuery<
    MPToken[]
  >({
    queryKey: ["mptoken-list", issuerAddress],
    queryFn: async () => {
      if (!issuerAddress) {
        return [];
      }

      const client = new Client(WSS_URL);
      try {
        await client.connect();
        const response = (await client.request({
          command: "account_objects",
          account: issuerAddress,
          limit: 200,
        })) as AccountObjectsResponse;

        const accountObjects = response.result.account_objects as any;
        const mpTokens: MPToken[] = [];

        for (const accountObject of accountObjects) {
          if (accountObject.LedgerEntryType === "MPTokenIssuance") {
            mpTokens.push({
              MPTokenIssuanceID: accountObject.mpt_issuance_id,
            });
          }
        }

        return mpTokens;
      } finally {
        await client.disconnect();
      }
    },
    enabled: !!issuerAddress,
  });

  return {
    form,
    mptokens,
    isLoadingTokens,
  };
}
