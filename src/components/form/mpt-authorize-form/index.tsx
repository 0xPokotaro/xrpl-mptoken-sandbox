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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMptAuthorizeForm } from "./use-mpt-authorize-form";
import { mptAuthorizeFormSchema } from "./schema";
import { FieldError } from "@/components/form/common/field-error";
import { zodValidator } from "@/components/form/common/validators";

export function MptAuthorizeForm() {
  const { form, mptokens, isLoadingTokens } = useMptAuthorizeForm();

  return (
    <Card>
      <CardHeader>
        <CardTitle>MPToken認証</CardTitle>
        <CardDescription>
          MPTokenAuthorizeトランザクションを送信して、MPTokenIssuanceをロック/アンロック、または個別のホルダーを認証します。
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <CardContent className="space-y-4 pb-4">
          {/* Account */}
          <form.Field
            name="Account"
            validators={{
              onChange: zodValidator(mptAuthorizeFormSchema.shape.Account),
            }}
          >
            {(field: any) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>アカウント *</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(value) =>
                    field.handleChange(value as "user1" | "user2")
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="アカウントを選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user1">ユーザー1</SelectItem>
                    <SelectItem value="user2">ユーザー2</SelectItem>
                  </SelectContent>
                </Select>
                <FieldError field={field} />
              </div>
            )}
          </form.Field>

          {/* MPTokenIssuanceID */}
          <form.Field
            name="MPTokenIssuanceID"
            validators={{
              onChange: zodValidator(
                mptAuthorizeFormSchema.shape.MPTokenIssuanceID,
              ),
            }}
          >
            {(field: any) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>MPTokenIssuanceID *</Label>
                {isLoadingTokens ? (
                  <div className="text-sm text-muted-foreground">
                    読み込み中...
                  </div>
                ) : mptokens.length > 0 ? (
                  <Select
                    value={field.state.value}
                    onValueChange={(value) => field.handleChange(value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="MPTokenIssuanceIDを選択" />
                    </SelectTrigger>
                    <SelectContent>
                      {mptokens.map((token) => (
                        <SelectItem
                          key={token.MPTokenIssuanceID}
                          value={token.MPTokenIssuanceID}
                        >
                          {token.MPTokenIssuanceID}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="MPTokenIssuanceIDを入力"
                    className="w-full"
                  />
                )}
                <FieldError field={field} />
                {!isLoadingTokens && mptokens.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    このアカウントには発行済みのMPTokenがありません。MPTokenIssuanceIDを直接入力してください。
                  </p>
                )}
              </div>
            )}
          </form.Field>

          {/* Holder */}
          <form.Field
            name="Holder"
            validators={{
              onChange: zodValidator(mptAuthorizeFormSchema.shape.Holder),
            }}
          >
            {(field: any) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Holder（オプション）</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value || ""}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="ホルダーアドレス（省略時は全体に適用）"
                  className="w-full"
                />
                <FieldError field={field} />
                <p className="text-xs text-muted-foreground">
                  Holderを指定しない場合は、MPTokenIssuance全体にロック/アンロックが適用されます。
                </p>
              </div>
            )}
          </form.Field>

          {/* Submit Button */}
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={form.state.isSubmitting}>
              {form.state.isSubmitting ? "送信中..." : "認証"}
            </Button>
          </div>
        </CardContent>
      </form>
    </Card>
  );
}
