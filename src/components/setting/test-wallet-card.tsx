"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import type { TestWallet } from "@/config/app";
import { maskSeed } from "@/utils/seed";

interface TestWalletCardProps {
  title: string;
  wallet: TestWallet;
}

export function TestWalletCard({ title, wallet }: TestWalletCardProps) {
  const [showSeed, setShowSeed] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>アドレス</Label>
          <p className="text-sm font-mono break-all">{wallet.address}</p>
        </div>
        <div className="space-y-2">
          <Label>Seed</Label>
          <div className="flex gap-2 items-center">
            <p className="text-sm font-mono break-all flex-1">
              {showSeed ? wallet.seed : maskSeed(wallet.seed)}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowSeed(!showSeed)}
              aria-label={showSeed ? "Seedを非表示" : "Seedを表示"}
            >
              {showSeed ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
