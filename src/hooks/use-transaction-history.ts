import { useQuery } from "@tanstack/react-query";
import { useWalletStore } from "@/store/wallet-store";
import { toast } from "sonner";
import { Client } from "xrpl";
import type { AccountTxResponse, AccountTxTransaction } from "xrpl";
import { WSS_URL } from "@/config/app";

export type Transaction = {
  tx: {
    TransactionType: string;
    Account: string;
    Destination?: string;
    Amount?: string | { value: string; currency?: string; issuer?: string };
    DeliverMax?: string | { value: string; mpt_issuance_id?: string };
    MPTokenIssuanceID?: string;
    [key: string]: any;
  };
  meta: {
    TransactionResult: string;
    [key: string]: any;
  };
  validated: boolean;
  ledger_index: number;
  ledger_hash?: string;
  hash: string;
  date?: number;
};

export function useTransactionHistory() {
  const { address } = useWalletStore();

  const query = useQuery({
    queryKey: ["transaction-history", address],
    queryFn: async () => {
      if (!address) {
        return [];
      }

      const client = new Client(WSS_URL);

      try {
        await client.connect();

        const response = (await client.request({
          command: "account_tx",
          account: address,
          ledger_index_min: -1,
          ledger_index_max: -1,
          limit: 100,
        })) as AccountTxResponse;

        const rawTransactions = response.result.transactions || [];
        const transactions: Transaction[] = rawTransactions
          .filter((tx) => (tx as any).tx_json !== undefined)
          .map((tx) => {
            const accountTx = tx as any;
            const txJson = accountTx.tx_json || {};
            const meta = accountTx.meta || {};
            const metaObj =
              typeof meta === "string"
                ? { TransactionResult: meta }
                : meta || { TransactionResult: "" };

            return {
              tx: txJson,
              meta: metaObj as {
                TransactionResult: string;
                [key: string]: any;
              },
              validated: accountTx.validated ?? false,
              ledger_index: accountTx.ledger_index ?? txJson.ledger_index ?? 0,
              ledger_hash: accountTx.ledger_hash,
              hash: accountTx.hash || "",
              date: txJson.date ?? accountTx.date,
            };
          });
        return transactions;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "トランザクション履歴の取得に失敗しました";
        toast.error(errorMessage);
        throw err;
      } finally {
        await client.disconnect();
      }
    },
    enabled: !!address,
  });

  return {
    ...query,
    refetch: query.refetch,
  };
}
