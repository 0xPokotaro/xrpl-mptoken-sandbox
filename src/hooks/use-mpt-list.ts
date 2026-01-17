import { useQuery } from "@tanstack/react-query";
import { useWalletStore } from "@/store/wallet-store";
import { toast } from "sonner";
import { Client } from "xrpl";
import type { AccountObjectsResponse } from "xrpl";
import { WSS_URL } from "@/config/app";

type MPToken = {
  LedgerEntryType: string;
  Account: string;
  MPTokenIssuanceID: string;
  Sequence?: number;
  Issuer?: string;
  AssetScale?: number;
  MaximumAmount?: string;
  TransferFee?: number;
  Flags?: number;
  MPTokenMetadata?: string;
};

export function useMptList() {
  const { address } = useWalletStore();

  const query = useQuery({
    queryKey: ["mpt-list", address],
    queryFn: async () => {
      if (!address) {
        return [];
      }

      const client = new Client(WSS_URL);

      try {
        await client.connect();

        const response = (await client.request({
          command: "account_objects",
          account: address,
          limit: 200,
        })) as AccountObjectsResponse;

        const accountObjects = response.result.account_objects as any;
        console.log(accountObjects);

        const MpTokens: MPToken[] = [];
        for (const accountObject of accountObjects) {
          if (accountObject.LedgerEntryType === "MPTokenIssuance") {
            MpTokens.push({
              ...accountObject,
              MPTokenIssuanceID: accountObject.mpt_issuance_id,
              AssetScale: accountObject.AssetScale || 0,
              MaximumAmount: accountObject.MaximumAmount,
              TransferFee: accountObject.TransferFee,
              Flags: accountObject.Flags,
              MPTokenMetadata: accountObject.MPTokenMetadata,
            });
          }
        }

        return MpTokens;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "MPTokenの取得に失敗しました";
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

export type { MPToken };
