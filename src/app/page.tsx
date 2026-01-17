"use client";

import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { PageTitle } from "@/components/layout/page-title";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AlertCircleIcon } from "lucide-react";
import { useWalletStore } from "@/store/wallet-store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DocumentTable } from "@/components/table/document-table";
import { MptFlagTable } from "@/components/table/mpt-flag-table";

export default function Home() {
  const { address } = useWalletStore();

  return (
    <PageContainer>
      <div className="space-y-4">
        <PageTitle
          title="XRPL MPToken Sandbox"
          description="XRPLのDevnet上で、MPTokenを発行し、トークナイズや所有権の管理を行うことができるサイトです。"
        />
        <Card>
          <CardHeader>
            <CardTitle>使い方</CardTitle>
            <CardDescription>
              このサイトの基本的な使い方を説明します。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2">
              <li>
                <Link
                  href="/setting"
                  className="text-primary underline underline-offset-4 hover:no-underline"
                >
                  設定画面
                </Link>
                からウォレットの設定を行います。
              </li>
              <li>
                <Link
                  href="/create"
                  className="text-primary underline underline-offset-4 hover:no-underline"
                >
                  新規作成
                </Link>
                ページからMPTokenを作成します。
              </li>
              <li>
                <Link
                  href="/list"
                  className="text-primary underline underline-offset-4 hover:no-underline"
                >
                  一覧
                </Link>
                ページで発行済みのトークンを確認・管理できます。
              </li>
              <li>
                <Link
                  href="/authorize"
                  className="text-primary underline underline-offset-4 hover:no-underline"
                >
                  認証
                </Link>
                ページでトークン発行の認証を行います。
              </li>
            </ol>
          </CardContent>
        </Card>
        {!address && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>ウォレットが設定されていません</AlertTitle>
            <AlertDescription className="flex items-center gap-2">
              まずは
              <Link
                href="/setting"
                className="text-primary underline underline-offset-4 hover:no-underline"
              >
                設定画面
              </Link>
              からウォレットの設定をしてください。
            </AlertDescription>
          </Alert>
        )}
        <DocumentTable />
        <MptFlagTable />
      </div>
    </PageContainer>
  );
}
