"use client";

import { PageContainer } from "@/components/layout/page-container";
import { PageTitle } from "@/components/layout/page-title";
import { TransactionHistoryTable } from "@/components/table/transaction-history-table";
import { useWalletStore } from "@/store/wallet-store";
import { Card, CardContent } from "@/components/ui/card";

export default function HistoryPage() {
  const { address } = useWalletStore();

  return (
    <PageContainer>
      <PageTitle
        title="トランザクション履歴"
        description="トランザクション履歴を確認できます。"
      />
      {address ? (
        <TransactionHistoryTable />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              ウォレットが設定されていません。設定画面でウォレットを設定してください。
            </p>
          </CardContent>
        </Card>
      )}
    </PageContainer>
  );
}
