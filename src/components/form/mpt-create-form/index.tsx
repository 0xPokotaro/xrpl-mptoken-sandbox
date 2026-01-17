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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InfoIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useMptCreateForm } from "./use-mpt-create-form";
import { useWalletStore } from "@/store/wallet-store";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { mptCreateFormSchema } from "./schema";
import { FieldError } from "@/components/form/common/field-error";
import {
  zodValidator,
  zodNestedValidator,
  simpleValidator,
} from "@/components/form/common/validators";
import { z } from "zod";

const fieldDescriptions: Record<
  string,
  { title: string; description: React.ReactNode }
> = {
  AssetScale: {
    title: "Asset Scale",
    description: (
      <>
        <p className="mb-2">
          このトークンを小数点以下何桁まで使えるかを指定します。
        </p>
        <ul className="list-disc list-inside space-y-1">
          <li>0を指定した場合：小数点は使えません。</li>
          <li>1を指定した場合：小数点以下1桁まで使えます。</li>
          <li>2を指定した場合：小数点以下2桁まで使えます。</li>
          <li>3を指定した場合：小数点以下3桁まで使えます。</li>
          <li>4を指定した場合：小数点以下4桁まで使えます。</li>
          <li>5を指定した場合：小数点以下5桁まで使えます。</li>
          <li>6を指定した場合：小数点以下6桁まで使えます。</li>
          <li>7を指定した場合：小数点以下7桁まで使えます。</li>
        </ul>
      </>
    ),
  },
  MaximumAmount: {
    title: "Maximum Amount",
    description: (
      <>
        <p className="mb-2">
          このトークンで発行できる最大量を指定できます。0から9223372036854775807までの範囲で入力できます。
        </p>
        <p>未入力の場合は、自動的に9223372036854775807が使用されます。</p>
      </>
    ),
  },
  TransferFee: {
    title: "Transfer Fee",
    description: (
      <>
        <p className="mb-2">
          トークンの転送時に発行者が請求する手数料を指定できます。0から50,000までの値で、0.000%から50.000%まで0.001%刻みで設定できます。
        </p>
        <p>
          この手数料を設定する場合は、FlagsにtfMPTCanTransferフラグを設定する必要があります。
        </p>
      </>
    ),
  },
  MPTokenMetadata: {
    title: "MPToken Metadata (XLS-89)",
    description: (
      <>
        <p className="mb-2">
          XLS-89標準に準拠したMPTokenのメタデータを設定します。以下のフィールドを入力してください。
        </p>
        <div className="space-y-2 mt-3">
          <div>
            <strong className="text-sm">必須フィールド：</strong>
            <ul className="list-disc list-inside space-y-1 text-sm mt-1">
              <li>
                <strong>Ticker (t)</strong>: 大文字英数字、最大6文字
              </li>
              <li>
                <strong>Name (n)</strong>: トークンの表示名
              </li>
              <li>
                <strong>Icon URI (i)</strong>: トークンアイコンのURI
              </li>
              <li>
                <strong>Asset Class (ac)</strong>: トークンの分類（rwa, memes,
                wrapped, gaming, defi, other）
              </li>
              <li>
                <strong>Issuer Name (in)</strong>: 発行者名
              </li>
            </ul>
          </div>
          <div>
            <strong className="text-sm">任意フィールド：</strong>
            <ul className="list-disc list-inside space-y-1 text-sm mt-1">
              <li>
                <strong>Description (d)</strong>: トークンの説明
              </li>
              <li>
                <strong>Asset Subclass (as)</strong>: Asset
                Classがrwaの場合のみ必須（stablecoin, commodity, real_estate,
                private_credit, equity, treasury, other）
              </li>
              <li>
                <strong>Related URIs (us)</strong>:
                関連URIの配列（ウェブサイト、ドキュメント、ソーシャルメディアなど）
              </li>
              <li>
                <strong>Additional Info (ai)</strong>:
                追加情報（JSONオブジェクトまたは文字列）
              </li>
            </ul>
          </div>
        </div>
      </>
    ),
  },
  Flags: {
    title: "Flags",
    description: (
      <>
        <p className="mb-2">
          トークンの動作を制御するフラグを選択できます。複数のフラグを組み合わせて設定できます。
        </p>
        <ul className="list-disc list-inside space-y-1">
          <li>
            <strong>tfMPTCanLock</strong>: ロック機能を有効にします。
          </li>
          <li>
            <strong>tfMPTRequireAuth</strong>:
            認可必須（発行者による認可が必要）にします。
          </li>
          <li>
            <strong>tfMPTCanEscrow</strong>: Escrow機能を有効にします。
          </li>
          <li>
            <strong>tfMPTCanTrade</strong>: DEXでの取引機能を有効にします。
          </li>
          <li>
            <strong>tfMPTCanTransfer</strong>:
            第三者間の転送機能を有効にします（TransferFeeを設定する場合は必須）。
          </li>
          <li>
            <strong>tfMPTCanClawback</strong>: Clawback機能を有効にします。
          </li>
        </ul>
      </>
    ),
  },
};

const flagOptions = [
  {
    key: "tfMPTCanLock" as const,
    label: "tfMPTCanLock",
    description: "ロック機能を有効にする",
  },
  {
    key: "tfMPTRequireAuth" as const,
    label: "tfMPTRequireAuth",
    description: "認可必須（発行者による認可が必要）",
  },
  {
    key: "tfMPTCanEscrow" as const,
    label: "tfMPTCanEscrow",
    description: "Escrow機能を有効にする",
  },
  {
    key: "tfMPTCanTrade" as const,
    label: "tfMPTCanTrade",
    description: "DEXでの取引機能を有効にする",
  },
  {
    key: "tfMPTCanTransfer" as const,
    label: "tfMPTCanTransfer",
    description: "第三者間の転送機能を有効にする",
  },
  {
    key: "tfMPTCanClawback" as const,
    label: "tfMPTCanClawback",
    description: "Clawback機能を有効にする",
  },
] as const;

export function MptCreateForm() {
  const { address } = useWalletStore();
  const form = useMptCreateForm();
  const [openDialog, setOpenDialog] = useState<string | null>(null);

  if (!address) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>MPToken作成</CardTitle>
          <CardDescription>
            MPTokenを作成するには、まずウォレットを設定してください。
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>MPToken作成</CardTitle>
          <CardDescription>
            MPTokenIssuanceCreateトランザクションを発行するための設定を入力してください。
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
            {/* AssetScale */}
            <form.Field
              name="AssetScale"
              validators={{
                onChange: zodValidator(mptCreateFormSchema.shape.AssetScale),
              }}
            >
              {(field: any) => (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={field.name}>Asset Scale</Label>
                    <button
                      type="button"
                      onClick={() => setOpenDialog("AssetScale")}
                      className="inline-flex"
                    >
                      <InfoIcon className="h-4 w-4 text-muted-foreground hover:text-foreground cursor-pointer" />
                    </button>
                  </div>
                  <Input
                    id={field.name}
                    type="number"
                    placeholder="0"
                    className="w-full"
                    value={field.state.value ?? ""}
                    onBlur={field.handleBlur}
                    onChange={(e) =>
                      field.handleChange(
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                      )
                    }
                  />
                  <FieldError field={field} />
                </div>
              )}
            </form.Field>

            {/* MaximumAmount */}
            <form.Field
              name="MaximumAmount"
              validators={{
                onChange: zodValidator(
                  mptCreateFormSchema.shape.MaximumAmount,
                  { allowEmpty: true },
                ),
              }}
            >
              {(field: any) => (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={field.name}>Maximum Amount</Label>
                    <button
                      type="button"
                      onClick={() => setOpenDialog("MaximumAmount")}
                      className="inline-flex"
                    >
                      <InfoIcon className="h-4 w-4 text-muted-foreground hover:text-foreground cursor-pointer" />
                    </button>
                  </div>
                  <Input
                    id={field.name}
                    type="text"
                    placeholder="9223372036854775807"
                    className="w-full"
                    value={field.state.value ?? ""}
                    onBlur={field.handleBlur}
                    onChange={(e) =>
                      field.handleChange(
                        e.target.value === "" ? undefined : e.target.value,
                      )
                    }
                  />
                  <FieldError field={field} />
                </div>
              )}
            </form.Field>

            {/* TransferFee */}
            <form.Field
              name="TransferFee"
              validators={{
                onChange: zodValidator(mptCreateFormSchema.shape.TransferFee),
              }}
            >
              {(field: any) => (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={field.name}>Transfer Fee (0-50000)</Label>
                    <button
                      type="button"
                      onClick={() => setOpenDialog("TransferFee")}
                      className="inline-flex"
                    >
                      <InfoIcon className="h-4 w-4 text-muted-foreground hover:text-foreground cursor-pointer" />
                    </button>
                  </div>
                  <Input
                    id={field.name}
                    type="number"
                    placeholder="0"
                    className="w-full"
                    value={field.state.value ?? ""}
                    onBlur={field.handleBlur}
                    onChange={(e) =>
                      field.handleChange(
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                      )
                    }
                  />
                  <FieldError field={field} />
                </div>
              )}
            </form.Field>

            {/* MPTokenMetadata - 構造化フィールド */}
            <div className="space-y-4 rounded-md border p-4">
              <div className="flex items-center gap-2 mb-4">
                <Label className="text-base font-semibold">
                  MPToken Metadata (XLS-89)
                </Label>
                <button
                  type="button"
                  onClick={() => setOpenDialog("MPTokenMetadata")}
                  className="inline-flex"
                >
                  <InfoIcon className="h-4 w-4 text-muted-foreground hover:text-foreground cursor-pointer" />
                </button>
              </div>

              <div className="space-y-4">
                {/* t (ticker) */}
                <form.Field
                  name="MPTokenMetadata.t"
                  validators={{
                    onChange: zodNestedValidator(
                      mptCreateFormSchema.shape.MPTokenMetadata.unwrap() as z.ZodObject<any>,
                      "t",
                    ),
                  }}
                >
                  {(field: any) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Ticker *</Label>
                      <Input
                        id={field.name}
                        type="text"
                        placeholder="EXMPL"
                        className="w-full uppercase"
                        maxLength={6}
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        onChange={(e) => {
                          const upperValue = e.target.value.toUpperCase();
                          field.handleChange(upperValue);
                        }}
                      />
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>

                {/* n (name) */}
                <form.Field
                  name="MPTokenMetadata.n"
                  validators={{
                    onChange: zodNestedValidator(
                      mptCreateFormSchema.shape.MPTokenMetadata.unwrap() as z.ZodObject<any>,
                      "n",
                    ),
                  }}
                >
                  {(field: any) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Name *</Label>
                      <Input
                        id={field.name}
                        type="text"
                        placeholder="Example Token"
                        className="w-full"
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>

                {/* i (icon) */}
                <form.Field
                  name="MPTokenMetadata.i"
                  validators={{
                    onChange: zodNestedValidator(
                      mptCreateFormSchema.shape.MPTokenMetadata.unwrap() as z.ZodObject<any>,
                      "i",
                    ),
                  }}
                >
                  {(field: any) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Icon URI *</Label>
                      <Input
                        id={field.name}
                        type="text"
                        placeholder="https://example.org/token-icon.png"
                        className="w-full"
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>

                {/* ac (asset_class) */}
                <form.Field
                  name="MPTokenMetadata.ac"
                  validators={{
                    onChange: zodNestedValidator(
                      mptCreateFormSchema.shape.MPTokenMetadata.unwrap() as z.ZodObject<any>,
                      "ac",
                    ),
                  }}
                >
                  {(field: any) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Asset Class *</Label>
                      <Select
                        value={field.state.value || ""}
                        onValueChange={(value) => {
                          field.handleChange(value);
                          // rwa以外の場合はasset_subclassをクリア
                          if (value !== "rwa") {
                            form.setFieldValue(
                              "MPTokenMetadata.as" as any,
                              undefined,
                            );
                          }
                        }}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="選択してください" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="rwa">
                            RWA (Real-World Asset)
                          </SelectItem>
                          <SelectItem value="memes">Memes</SelectItem>
                          <SelectItem value="wrapped">Wrapped</SelectItem>
                          <SelectItem value="gaming">Gaming</SelectItem>
                          <SelectItem value="defi">DeFi</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>

                {/* as (asset_subclass) - asset_classがrwaの場合のみ表示 */}
                <form.Field name="MPTokenMetadata.ac">
                  {(acField: any) => {
                    const assetClass = acField.state.value;
                    if (assetClass !== "rwa") return null;
                    return (
                      <form.Field
                        name={"MPTokenMetadata.as" as any}
                        validators={{
                          onChange: ({ value }) => {
                            if (!value) return undefined;
                            const metadataSchema =
                              mptCreateFormSchema.shape.MPTokenMetadata;
                            if (!metadataSchema || !metadataSchema._def)
                              return undefined;
                            const asSchema = (metadataSchema as any).shape?.as;
                            if (!asSchema) return undefined;
                            const result = asSchema.safeParse(value);
                            return result.success
                              ? undefined
                              : result.error.issues[0]?.message;
                          },
                        }}
                      >
                        {(field: any) => (
                          <div className="space-y-2">
                            <Label htmlFor={field.name}>Asset Subclass *</Label>
                            <Select
                              value={field.state.value || ""}
                              onValueChange={field.handleChange}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="選択してください" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="stablecoin">
                                  Stablecoin
                                </SelectItem>
                                <SelectItem value="commodity">
                                  Commodity
                                </SelectItem>
                                <SelectItem value="real_estate">
                                  Real Estate
                                </SelectItem>
                                <SelectItem value="private_credit">
                                  Private Credit
                                </SelectItem>
                                <SelectItem value="equity">Equity</SelectItem>
                                <SelectItem value="treasury">
                                  Treasury
                                </SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FieldError field={field} />
                          </div>
                        )}
                      </form.Field>
                    );
                  }}
                </form.Field>

                {/* in (issuer_name) */}
                <form.Field
                  name="MPTokenMetadata.in"
                  validators={{
                    onChange: zodNestedValidator(
                      mptCreateFormSchema.shape.MPTokenMetadata.unwrap() as z.ZodObject<any>,
                      "in",
                    ),
                  }}
                >
                  {(field: any) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Issuer Name *</Label>
                      <Input
                        id={field.name}
                        type="text"
                        placeholder="Example Issuer"
                        className="w-full"
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>

                {/* d (desc) - 任意 */}
                <form.Field name={"MPTokenMetadata.d" as any}>
                  {(field: any) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Description</Label>
                      <Textarea
                        id={field.name}
                        placeholder="A sample token used for demonstration"
                        className="w-full"
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>

                {/* us (uris) - 任意、動的配列 */}
                <form.Field name={"MPTokenMetadata.us" as any}>
                  {(field: any) => {
                    const uris = field.state.value || [];
                    return (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Related URIs</Label>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              field.pushValue({ u: "", c: "website", t: "" })
                            }
                          >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            追加
                          </Button>
                        </div>
                        {uris.length === 0 && (
                          <p className="text-sm text-muted-foreground">
                            URIが設定されていません
                          </p>
                        )}
                        {uris.map((_: any, index: number) => (
                          <div
                            key={index}
                            className="space-y-2 rounded-md border p-3"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <Label className="text-sm font-medium">
                                URI {index + 1}
                              </Label>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => field.removeValue(index)}
                              >
                                <TrashIcon className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                            <div className="space-y-2">
                              <form.Field
                                name={`MPTokenMetadata.us.${index}.u` as any}
                                validators={{
                                  onChange: simpleValidator<string>(
                                    (value) =>
                                      Boolean(
                                        value &&
                                          typeof value === "string" &&
                                          value.trim() !== "",
                                      ),
                                    "uriは必須です",
                                  ),
                                }}
                              >
                                {(uriField: any) => (
                                  <div className="space-y-1">
                                    <Label
                                      htmlFor={uriField.name}
                                      className="text-xs"
                                    >
                                      URI *
                                    </Label>
                                    <Input
                                      id={uriField.name}
                                      type="text"
                                      placeholder="https://example.org"
                                      className="w-full"
                                      value={uriField.state.value ?? ""}
                                      onBlur={uriField.handleBlur}
                                      onChange={(e) =>
                                        uriField.handleChange(e.target.value)
                                      }
                                    />
                                    <FieldError field={uriField} size="xs" />
                                  </div>
                                )}
                              </form.Field>
                              <form.Field
                                name={`MPTokenMetadata.us.${index}.c` as any}
                                validators={{
                                  onChange: simpleValidator(
                                    (value) => Boolean(value),
                                    "categoryは必須です",
                                  ),
                                }}
                              >
                                {(categoryField: any) => (
                                  <div className="space-y-1">
                                    <Label
                                      htmlFor={categoryField.name}
                                      className="text-xs"
                                    >
                                      Category *
                                    </Label>
                                    <Select
                                      value={
                                        categoryField.state.value || "website"
                                      }
                                      onValueChange={categoryField.handleChange}
                                    >
                                      <SelectTrigger className="w-full">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="website">
                                          Website
                                        </SelectItem>
                                        <SelectItem value="social">
                                          Social
                                        </SelectItem>
                                        <SelectItem value="docs">
                                          Docs
                                        </SelectItem>
                                        <SelectItem value="other">
                                          Other
                                        </SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FieldError
                                      field={categoryField}
                                      size="xs"
                                    />
                                  </div>
                                )}
                              </form.Field>
                              <form.Field
                                name={`MPTokenMetadata.us.${index}.t` as any}
                                validators={{
                                  onChange: simpleValidator<string>(
                                    (value) =>
                                      Boolean(
                                        value &&
                                          typeof value === "string" &&
                                          value.trim() !== "",
                                      ),
                                    "titleは必須です",
                                  ),
                                }}
                              >
                                {(titleField: any) => (
                                  <div className="space-y-1">
                                    <Label
                                      htmlFor={titleField.name}
                                      className="text-xs"
                                    >
                                      Title *
                                    </Label>
                                    <Input
                                      id={titleField.name}
                                      type="text"
                                      placeholder="Product Page"
                                      className="w-full"
                                      value={titleField.state.value ?? ""}
                                      onBlur={titleField.handleBlur}
                                      onChange={(e) =>
                                        titleField.handleChange(e.target.value)
                                      }
                                    />
                                    <FieldError field={titleField} size="xs" />
                                  </div>
                                )}
                              </form.Field>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }}
                </form.Field>

                {/* ai (additional_info) - 任意、JSONオブジェクトまたは文字列 */}
                <form.Field name={"MPTokenMetadata.ai" as any}>
                  {(field: any) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Additional Info</Label>
                      <Textarea
                        id={field.name}
                        placeholder='{"interest_rate": "4.75%", "maturity_date": "2030-06-30"} または文字列'
                        className="w-full font-mono text-sm"
                        rows={4}
                        value={
                          field.state.value === undefined ||
                          field.state.value === null
                            ? ""
                            : typeof field.state.value === "string"
                              ? field.state.value
                              : JSON.stringify(field.state.value, null, 2)
                        }
                        onBlur={field.handleBlur}
                        onChange={(e) => {
                          const value = e.target.value.trim();
                          if (!value) {
                            field.handleChange(undefined);
                            return;
                          }
                          // JSONとして解析を試みる
                          try {
                            const parsed = JSON.parse(value);
                            // オブジェクトまたは文字列として設定
                            if (
                              typeof parsed === "object" &&
                              parsed !== null &&
                              !Array.isArray(parsed)
                            ) {
                              field.handleChange(parsed);
                            } else {
                              // 配列やその他の型は文字列として扱う
                              field.handleChange(value);
                            }
                          } catch {
                            // JSONとして解析できない場合は文字列として扱う
                            field.handleChange(value);
                          }
                        }}
                      />
                      <p className="text-xs text-muted-foreground">
                        JSONオブジェクト（例: {`{"interest_rate": "4.75%"}`}
                        ）または文字列として入力できます。
                      </p>
                      <FieldError field={field} />
                    </div>
                  )}
                </form.Field>
              </div>
            </div>

            {/* Flags */}
            <form.Field name="Flags">
              {(field: any) => {
                const flags =
                  field.state.value || ({} as Record<string, boolean>);
                return (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label>Flags</Label>
                      <button
                        type="button"
                        onClick={() => setOpenDialog("Flags")}
                        className="inline-flex"
                      >
                        <InfoIcon className="h-4 w-4 text-muted-foreground hover:text-foreground cursor-pointer" />
                      </button>
                    </div>
                    <div className="space-y-3 rounded-md border p-4">
                      {flagOptions.map((flag) => {
                        const isChecked = flags[flag.key] || false;

                        return (
                          <div
                            key={flag.key}
                            className="flex items-start gap-3"
                          >
                            <Checkbox
                              id={`Flags.${flag.key}`}
                              checked={isChecked}
                              onCheckedChange={(checked) => {
                                const newFlags = {
                                  ...flags,
                                  [flag.key]: checked === true,
                                };
                                // falseの値は削除
                                if (checked !== true) {
                                  delete newFlags[flag.key];
                                }
                                field.handleChange(newFlags);
                              }}
                            />
                            <div className="grid gap-1.5 leading-none">
                              <label
                                htmlFor={`Flags.${flag.key}`}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                              >
                                {flag.label}
                              </label>
                              <p className="text-xs text-muted-foreground">
                                {flag.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <FieldError field={field} />
                  </div>
                );
              }}
            </form.Field>

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={form.state.isSubmitting}>
                {form.state.isSubmitting ? "作成中..." : "作成"}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>

      <Dialog
        open={openDialog !== null}
        onOpenChange={(open) => !open && setOpenDialog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {openDialog && fieldDescriptions[openDialog]?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="text-muted-foreground text-sm text-left">
            {openDialog && fieldDescriptions[openDialog]?.description}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
