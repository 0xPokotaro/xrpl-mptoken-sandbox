"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRegisterWalletForm } from "./use-register-wallet-form";
import { useWalletStore } from "@/store/wallet-store";
import { walletFormSchema } from "./schema";
import { FieldError } from "@/components/form/common/field-error";
import { zodValidator } from "@/components/form/common/validators";

export function RegisterWalletForm() {
  const { address, clearWallet } = useWalletStore();
  const form = useRegisterWalletForm();

  if (address) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>ウォレット設定</CardTitle>
          <CardDescription>
            MPTokenを作成するアカウントを設定してください。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>ウォレットアドレス</Label>
            <div className="flex gap-2">
              <p className="text-sm font-mono break-all flex-1">{address}</p>
              <Button onClick={clearWallet} variant="outline">
                解除
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>ウォレット設定</CardTitle>
      </CardHeader>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <CardContent className="pb-4">
          <form.Field
            name="seed"
            validators={{
              onChange: zodValidator(walletFormSchema.shape.seed),
            }}
          >
            {(field: any) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Seed</Label>
                <div className="flex gap-2">
                  <Input
                    id={field.name}
                    type="text"
                    placeholder="Seed"
                    className="flex-1"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <Button type="submit" disabled={form.state.isSubmitting}>
                    {form.state.isSubmitting ? "設定中..." : "設定"}
                  </Button>
                </div>
                <FieldError field={field} />
              </div>
            )}
          </form.Field>
        </CardContent>
      </form>
    </Card>
  );
}
