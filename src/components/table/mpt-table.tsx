"use client";

import { useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type CellContext,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  convertHexToString,
  Wallet,
  Client,
  type MPTokenIssuanceDestroy,
  type Payment,
} from "xrpl";
import { useWalletStore } from "@/store/wallet-store";
import { toast } from "sonner";
import { WSS_URL } from "@/config/app";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { useMptList, type MPToken } from "@/hooks/use-mpt-list";

export function MptTable() {
  const { data: mptokens = [], isLoading, error, refetch } = useMptList();
  const { address, seed } = useWalletStore();
  const [selectedToken, setSelectedToken] = useState<MPToken | null>(null);
  const [deletingTokenId, setDeletingTokenId] = useState<string | null>(null);
  const [tokenToDelete, setTokenToDelete] = useState<MPToken | null>(null);
  const [tokenToIssue, setTokenToIssue] = useState<MPToken | null>(null);
  const [recipientAddress, setRecipientAddress] = useState<string>("");
  const [issueAmount, setIssueAmount] = useState<string>("");
  const [issuingTokenId, setIssuingTokenId] = useState<string | null>(null);

  const handleDeleteClick = (token: MPToken) => {
    setTokenToDelete(token);
  };

  const handleDeleteConfirm = async () => {
    if (!tokenToDelete) return;

    await handleDelete(tokenToDelete);
    setTokenToDelete(null);
  };

  const handleIssue = async () => {
    if (!tokenToIssue) return;

    // ストアから直接値を取得（persistミドルウェアの初期化タイミングに依存しない）
    const { address, seed } = useWalletStore.getState();

    if (!address || !seed) {
      toast.error("ウォレットが設定されていません");
      return;
    }

    if (!tokenToIssue.MPTokenIssuanceID) {
      toast.error("トークンIDが取得できませんでした");
      return;
    }

    if (!recipientAddress.trim()) {
      toast.error("送付先アドレスを入力してください");
      return;
    }

    if (!issueAmount.trim() || parseFloat(issueAmount) <= 0) {
      toast.error("有効な数量を入力してください");
      return;
    }

    setIssuingTokenId(tokenToIssue.MPTokenIssuanceID);
    const client = new Client(WSS_URL);

    try {
      await client.connect();

      // Walletインスタンスを生成
      const wallet = Wallet.fromSeed(seed);

      // Paymentトランザクションを作成
      const tx: Payment = {
        TransactionType: "Payment",
        Account: address,
        Destination: recipientAddress.trim(),
        Amount: {
          mpt_issuance_id: tokenToIssue.MPTokenIssuanceID,
          value: issueAmount.trim(),
        },
      };

      // トランザクションの自動入力（手数料、シーケンス番号など）
      const prepared = await client.autofill(tx);

      // トランザクションに署名
      const signedTx = wallet.sign(prepared);

      // トランザクションを送信
      const response = await client.submit(signedTx.tx_blob);

      if (response.result.engine_result === "tesSUCCESS") {
        toast.success("MPTokenの発行に成功しました");
        // 入力値をリセット
        setRecipientAddress("");
        setIssueAmount("");
        setTokenToIssue(null);
      } else {
        // 詳細なエラー情報を構築
        const errorParts = [];
        if (response.result.engine_result) {
          errorParts.push(`結果: ${response.result.engine_result}`);
        }
        if (response.result.engine_result_message) {
          errorParts.push(
            `メッセージ: ${response.result.engine_result_message}`,
          );
        }
        if (response.result.engine_result_code !== undefined) {
          errorParts.push(`コード: ${response.result.engine_result_code}`);
        }
        const errorDetail =
          errorParts.length > 0 ? errorParts.join("\n") : "不明なエラー";
        console.error("トランザクション送信エラー:", response.result);
        toast.error(`トランザクション送信に失敗しました:\n${errorDetail}`, {
          duration: 10000,
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "不明なエラーが発生しました";
      console.error("MPTokenの発行エラー:", error);
      toast.error(`MPTokenの発行に失敗しました: ${errorMessage}`, {
        duration: 10000,
      });
    } finally {
      setIssuingTokenId(null);
      await client.disconnect();
    }
  };

  const handleDelete = async (token: MPToken) => {
    // ストアから直接値を取得（persistミドルウェアの初期化タイミングに依存しない）
    const { address, seed } = useWalletStore.getState();

    if (!address || !seed) {
      toast.error("ウォレットが設定されていません");
      return;
    }

    if (!token.MPTokenIssuanceID) {
      toast.error("トークンIDが取得できませんでした");
      return;
    }

    setDeletingTokenId(token.MPTokenIssuanceID);
    const client = new Client(WSS_URL);

    try {
      await client.connect();

      // Walletインスタンスを生成
      const wallet = Wallet.fromSeed(seed);

      // トランザクションオブジェクトを作成
      const tx: MPTokenIssuanceDestroy = {
        TransactionType: "MPTokenIssuanceDestroy",
        Account: address,
        MPTokenIssuanceID: token.MPTokenIssuanceID,
      };

      // トランザクションの自動入力（手数料、シーケンス番号など）
      const prepared = await client.autofill(tx);

      // トランザクションに署名
      const signedTx = wallet.sign(prepared);

      // トランザクションを送信
      const response = await client.submit(signedTx.tx_blob);

      if (response.result.engine_result === "tesSUCCESS") {
        toast.success("MPTokenの削除に成功しました");
        // データをリフレッシュ
        await refetch();
      } else {
        // 詳細なエラー情報を構築
        const errorParts = [];
        if (response.result.engine_result) {
          errorParts.push(`結果: ${response.result.engine_result}`);
        }
        if (response.result.engine_result_message) {
          errorParts.push(
            `メッセージ: ${response.result.engine_result_message}`,
          );
        }
        if (response.result.engine_result_code !== undefined) {
          errorParts.push(`コード: ${response.result.engine_result_code}`);
        }
        const errorDetail =
          errorParts.length > 0 ? errorParts.join("\n") : "不明なエラー";
        console.error("トランザクション送信エラー:", response.result);
        toast.error(`トランザクション送信に失敗しました:\n${errorDetail}`, {
          duration: 10000,
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "不明なエラーが発生しました";
      console.error("MPTokenの削除エラー:", error);
      toast.error(`MPTokenの削除に失敗しました: ${errorMessage}`, {
        duration: 10000,
      });
    } finally {
      setDeletingTokenId(null);
      await client.disconnect();
    }
  };

  const columns = useMemo<ColumnDef<MPToken>[]>(
    () => [
      {
        accessorKey: "Sequence",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="h-8 px-2 -ml-2 hover:bg-transparent"
            >
              Sequence
              {column.getIsSorted() === "desc" ? (
                <ArrowDown className="ml-2 h-4 w-4" />
              ) : column.getIsSorted() === "asc" ? (
                <ArrowUp className="ml-2 h-4 w-4" />
              ) : (
                <ArrowUpDown className="ml-2 h-4 w-4" />
              )}
            </Button>
          );
        },
        enableSorting: true,
        cell: (info: CellContext<MPToken, unknown>) => {
          const value = info.getValue() as number | undefined;
          return (
            <span className="font-medium font-mono text-sm">
              {value !== undefined ? value : "-"}
            </span>
          );
        },
      },
      {
        accessorKey: "Issuer",
        header: "Issuer",
        cell: (info: CellContext<MPToken, unknown>) => {
          const value = info.getValue() as string | undefined;
          return <span className="font-mono text-sm">{value || "-"}</span>;
        },
      },
      {
        accessorKey: "AssetScale",
        header: "Asset Scale",
        cell: (info: CellContext<MPToken, unknown>) => {
          const value = info.getValue() as number | undefined;
          return <span>{value !== undefined ? value : "-"}</span>;
        },
      },
      {
        accessorKey: "MaximumAmount",
        header: "Maximum Amount",
        cell: (info: CellContext<MPToken, unknown>) => {
          const value = info.getValue() as string | undefined;
          return <span>{value || "-"}</span>;
        },
      },
      {
        accessorKey: "TransferFee",
        header: "Transfer Fee",
        cell: (info: CellContext<MPToken, unknown>) => {
          const value = info.getValue() as number | undefined;
          return <span>{value !== undefined ? value : "-"}</span>;
        },
      },
      {
        id: "actions",
        header: "Actions",
        cell: (info: CellContext<MPToken, unknown>) => {
          const row = info.row.original;
          return (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedToken(row);
                }}
              >
                詳細
              </Button>
              <Button
                variant="default"
                size="sm"
                disabled={issuingTokenId === row.MPTokenIssuanceID}
                onClick={() => {
                  setTokenToIssue(row);
                  setRecipientAddress("");
                  setIssueAmount("");
                }}
              >
                発行
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={deletingTokenId === row.MPTokenIssuanceID}
                onClick={() => {
                  handleDeleteClick(row);
                }}
              >
                {deletingTokenId === row.MPTokenIssuanceID
                  ? "削除中..."
                  : "削除"}
              </Button>
            </div>
          );
        },
      },
    ],
    [],
  );

  const table = useReactTable({
    data: mptokens,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: [
        {
          id: "Sequence",
          desc: true,
        },
      ],
    },
  });

  return (
    <>
      <Card>
        <CardContent>
          <Table>
            <TableCaption>作成したMPTokenの一覧</TableCaption>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    読み込み中...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-destructive"
                  >
                    {error instanceof Error
                      ? error.message
                      : "MPTokenの取得に失敗しました"}
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    MPTokenが見つかりませんでした。
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog
        open={selectedToken !== null}
        onOpenChange={(open) => !open && setSelectedToken(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>MPToken詳細</DialogTitle>
          </DialogHeader>
          {selectedToken && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <div className="text-sm font-medium">Token ID</div>
                <div className="font-mono text-sm bg-muted p-2 rounded">
                  {selectedToken.MPTokenIssuanceID}
                </div>
              </div>
              <div className="grid gap-2">
                <div className="text-sm font-medium">Issuer</div>
                <div className="font-mono text-sm bg-muted p-2 rounded">
                  {selectedToken.Issuer || "-"}
                </div>
              </div>
              <div className="grid gap-2">
                <div className="text-sm font-medium">Asset Scale</div>
                <div className="text-sm bg-muted p-2 rounded">
                  {selectedToken.AssetScale !== undefined
                    ? selectedToken.AssetScale
                    : "-"}
                </div>
              </div>
              <div className="grid gap-2">
                <div className="text-sm font-medium">Maximum Amount</div>
                <div className="text-sm bg-muted p-2 rounded">
                  {selectedToken.MaximumAmount || "-"}
                </div>
              </div>
              <div className="grid gap-2">
                <div className="text-sm font-medium">Transfer Fee</div>
                <div className="text-sm bg-muted p-2 rounded">
                  {selectedToken.TransferFee !== undefined
                    ? selectedToken.TransferFee
                    : "-"}
                </div>
              </div>
              <div className="grid gap-2">
                <div className="text-sm font-medium">Flags</div>
                <div className="text-sm bg-muted p-2 rounded">
                  {selectedToken.Flags !== undefined
                    ? selectedToken.Flags.toString()
                    : "-"}
                </div>
              </div>
              <div className="grid gap-2">
                <div className="text-sm font-medium">Metadata</div>
                {selectedToken.MPTokenMetadata ? (
                  <div className="space-y-2">
                    <div className="font-mono text-xs bg-muted p-2 rounded break-all">
                      <strong className="text-sm font-medium block mb-1">
                        Raw (hex):
                      </strong>
                      {selectedToken.MPTokenMetadata}
                    </div>
                    {(() => {
                      try {
                        const decoded = convertHexToString(
                          selectedToken.MPTokenMetadata,
                        );
                        const parsed = JSON.parse(decoded);
                        return (
                          <div className="bg-muted p-2 rounded">
                            <strong className="text-sm font-medium block mb-1">
                              Decoded (JSON):
                            </strong>
                            <pre className="mt-1 text-xs overflow-auto font-mono">
                              {JSON.stringify(parsed, null, 2)}
                            </pre>
                          </div>
                        );
                      } catch (error) {
                        return (
                          <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                            デコードに失敗しました:{" "}
                            {error instanceof Error
                              ? error.message
                              : "不明なエラー"}
                          </div>
                        );
                      }
                    })()}
                  </div>
                ) : (
                  <div className="text-sm bg-muted p-2 rounded">-</div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={tokenToDelete !== null}
        onOpenChange={(open) => !open && setTokenToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>本当に削除しますか？</DialogTitle>
            <DialogDescription>
              この操作は取り消せません。MPToken「
              {tokenToDelete?.MPTokenIssuanceID}」が完全に削除されます。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setTokenToDelete(null)}
              disabled={deletingTokenId === tokenToDelete?.MPTokenIssuanceID}
            >
              キャンセル
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deletingTokenId === tokenToDelete?.MPTokenIssuanceID}
            >
              {deletingTokenId === tokenToDelete?.MPTokenIssuanceID
                ? "削除中..."
                : "削除"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={tokenToIssue !== null}
        onOpenChange={(open) => !open && setTokenToIssue(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>MPToken発行</DialogTitle>
            <DialogDescription>
              トークン「{tokenToIssue?.MPTokenIssuanceID}
              」を送付先に発行します。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="recipient-address">送付先アドレス</Label>
              <Input
                id="recipient-address"
                placeholder="rXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                disabled={issuingTokenId === tokenToIssue?.MPTokenIssuanceID}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="issue-amount">数量</Label>
              <Input
                id="issue-amount"
                type="number"
                placeholder="1000"
                value={issueAmount}
                onChange={(e) => setIssueAmount(e.target.value)}
                disabled={issuingTokenId === tokenToIssue?.MPTokenIssuanceID}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setTokenToIssue(null);
                setRecipientAddress("");
                setIssueAmount("");
              }}
              disabled={issuingTokenId === tokenToIssue?.MPTokenIssuanceID}
            >
              キャンセル
            </Button>
            <Button
              variant="default"
              onClick={handleIssue}
              disabled={
                issuingTokenId === tokenToIssue?.MPTokenIssuanceID ||
                !recipientAddress.trim() ||
                !issueAmount.trim()
              }
            >
              {issuingTokenId === tokenToIssue?.MPTokenIssuanceID
                ? "発行中..."
                : "発行"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
