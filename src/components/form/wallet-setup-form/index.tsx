"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { useWalletSetupForm } from "./use-wallet-setup-form";
import { useWalletStore } from "@/store/wallet-store";
import { maskSeed } from "@/utils/seed";
import { seedSchema } from "./schema";
import { FieldError } from "@/components/form/common/field-error";
import { zodValidator } from "@/components/form/common/validators";

export function WalletSetupForm() {
  const [walletType, setWalletType] = useState<"new" | "existing">("new");
  const [showSeed, setShowSeed] = useState(false);
  const { address, seed, clearWallet } = useWalletStore();
  const { form, handleCreateWallet, isCreating } = useWalletSetupForm();

  if (address && seed) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>RWA管理ウォレット設定</CardTitle>
          <CardDescription>
            RWAをトークナイズするためのウォレットを設定してください。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>ウォレットアドレス</Label>
            <p className="text-sm font-mono break-all">{address}</p>
          </div>
          <div className="space-y-2">
            <Label>Seed</Label>
            <div className="flex gap-2 items-center">
              <p className="text-sm font-mono break-all flex-1">
                {showSeed ? seed : maskSeed(seed)}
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
          <div className="flex justify-end">
            <Button onClick={clearWallet} variant="outline">
              解除
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>RWA管理ウォレット設定</CardTitle>
        <CardDescription>
          RWAをトークナイズするためのウォレットを設定してください。
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <Label>ウォレットタイプ</Label>
          <RadioGroup
            value={walletType}
            onValueChange={(value) =>
              setWalletType(value as "new" | "existing")
            }
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="new" id="new" />
              <Label htmlFor="new" className="font-normal cursor-pointer">
                ウォレットを作成
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="existing" id="existing" />
              <Label htmlFor="existing" className="font-normal cursor-pointer">
                既存のSeedを使用
              </Label>
            </div>
          </RadioGroup>
        </div>

        {walletType === "new" ? (
          <div className="space-y-2">
            <div className="flex justify-end">
              <Button
                type="button"
                onClick={handleCreateWallet}
                disabled={isCreating}
              >
                {isCreating ? "作成中..." : "ウォレットを作成"}
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }}
          >
            <div className="space-y-2">
              <form.Field
                name="seed"
                validators={{
                  onChange: zodValidator(seedSchema.shape.seed),
                }}
              >
                {(field: any) => (
                  <>
                    <Label htmlFor={field.name}>Seed</Label>
                    <Input
                      id={field.name}
                      type="text"
                      placeholder="Seed"
                      className="w-full"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    <FieldError field={field} />
                  </>
                )}
              </form.Field>
              <div className="flex justify-end">
                <Button type="submit" disabled={form.state.isSubmitting}>
                  {form.state.isSubmitting ? "設定中..." : "設定"}
                </Button>
              </div>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
