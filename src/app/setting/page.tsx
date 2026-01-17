"use client";

import { WalletSetupForm } from "@/components/form/wallet-setup-form";
import { PageContainer } from "@/components/layout/page-container";
import { PageTitle } from "@/components/layout/page-title";
import { TestWalletCard } from "@/components/setting/test-wallet-card";
import { USER_WALLET_1, USER_WALLET_2 } from "@/config/app";

export default function SettingPage() {
  return (
    <PageContainer>
      <div className="space-y-4">
        <PageTitle
          title="設定"
          description="XRPLウォレットの設定を行います。シークレットキーを入力してウォレットを登録してください。また、テスト用に共通で使用できるウォレット情報も表示しています。"
        />
        <WalletSetupForm />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TestWalletCard title="ユーザー1" wallet={USER_WALLET_1} />
          <TestWalletCard title="ユーザー2" wallet={USER_WALLET_2} />
        </div>
      </div>
    </PageContainer>
  );
}
