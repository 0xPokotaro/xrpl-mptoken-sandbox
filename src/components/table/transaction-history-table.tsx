"use client";

import { useMemo } from "react";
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
import { Badge } from "@/components/ui/badge";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import {
  useTransactionHistory,
  type Transaction,
} from "@/hooks/use-transaction-history";

// Rippleエポック（2000-01-01 00:00:00 UTC）からの経過秒数を日時に変換
function formatDate(date?: number): string {
  if (!date) return "-";
  const rippleEpoch = 946684800; // 2000-01-01 00:00:00 UTC の Unix タイムスタンプ
  const timestamp = (date + rippleEpoch) * 1000;
  const d = new Date(timestamp);
  return d.toLocaleString("ja-JP");
}

// Amountを文字列に変換
function formatAmount(
  amount?: string | { value: string; currency?: string },
): string {
  if (!amount) return "-";
  if (typeof amount === "string") {
    return amount;
  }
  if (typeof amount === "object" && "value" in amount) {
    return `${amount.value} ${amount.currency || ""}`.trim();
  }
  return "-";
}

// トランザクションタイプに応じてバッジのバリアントとクラスを取得
function getTransactionBadgeStyle(txType: string): {
  variant: "default" | "secondary" | "destructive" | "outline";
  className?: string;
} {
  switch (txType) {
    case "MPTokenIssuanceCreate":
      // 作成: 緑系（成功・作成を表現）
      return {
        variant: "outline",
        className:
          "border-green-500 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400",
      };
    case "MPTokenAuthorize":
      // 認証: オレンジ/黄色系（注意・認証を表現）
      return {
        variant: "outline",
        className:
          "border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-400",
      };
    case "MPTokenIssuanceDestroy":
      // 削除: 赤系（破壊的アクション）
      return {
        variant: "destructive",
      };
    case "MPTokenIssuanceSet":
      // 設定変更: 紫/シアン系（変更・更新を表現）
      return {
        variant: "outline",
        className:
          "border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-400",
      };
    case "Payment":
      // 支払い: 青系（取引・移動を表現）
      return {
        variant: "default",
      };
    default:
      // その他: グレー系
      return {
        variant: "outline",
      };
  }
}

export function TransactionHistoryTable() {
  const { data: transactions = [], isLoading, error } = useTransactionHistory();

  const columns = useMemo<ColumnDef<Transaction>[]>(
    () => [
      {
        accessorKey: "date",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="h-8 px-2 -ml-2 hover:bg-transparent"
            >
              日時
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
        cell: (info: CellContext<Transaction, unknown>) => {
          const transaction = info.row.original;
          return (
            <span className="text-sm">{formatDate(transaction.date)}</span>
          );
        },
      },
      {
        accessorKey: "hash",
        header: "トランザクションハッシュ",
        cell: (info: CellContext<Transaction, unknown>) => {
          const value = info.getValue() as string;
          if (!value) return <span className="text-sm">-</span>;
          // 最初の8文字と最後の8文字を表示
          const shortened =
            value.length > 16
              ? `${value.slice(0, 8)}...${value.slice(-8)}`
              : value;
          const explorerUrl = `https://devnet.xrpl.org/transactions/${value}`;
          return (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-primary hover:underline"
              title={value}
            >
              {shortened}
            </a>
          );
        },
      },
      {
        accessorKey: "tx.TransactionType",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="h-8 px-2 -ml-2 hover:bg-transparent"
            >
              タイプ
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
        cell: (info: CellContext<Transaction, unknown>) => {
          const value = info.getValue() as string;
          if (!value) return <span className="text-sm">-</span>;

          const { variant, className } = getTransactionBadgeStyle(value);
          return (
            <Badge variant={variant} className={className}>
              {value}
            </Badge>
          );
        },
      },
      {
        accessorKey: "tx.Account",
        header: "送信元",
        cell: (info: CellContext<Transaction, unknown>) => {
          const value = info.getValue() as string;
          return <span className="font-mono text-sm">{value || "-"}</span>;
        },
      },
      {
        accessorKey: "tx.Destination",
        header: "送信先",
        cell: (info: CellContext<Transaction, unknown>) => {
          const value = info.getValue() as string | undefined;
          return <span className="font-mono text-sm">{value || "-"}</span>;
        },
      },
      {
        accessorKey: "tx.Amount",
        header: "金額",
        cell: (info: CellContext<Transaction, unknown>) => {
          const transaction = info.row.original;
          // AmountまたはDeliverMaxから金額を取得
          const amount = transaction.tx.Amount || transaction.tx.DeliverMax;
          if (typeof amount === "object" && "value" in amount) {
            const currency =
              "mpt_issuance_id" in amount && amount.mpt_issuance_id
                ? "MPT"
                : "currency" in amount
                  ? amount.currency
                  : undefined;
            return (
              <span className="text-sm">
                {formatAmount({ value: amount.value, currency })}
              </span>
            );
          }
          return <span className="text-sm">{formatAmount(amount)}</span>;
        },
      },
      {
        accessorKey: "meta.TransactionResult",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="h-8 px-2 -ml-2 hover:bg-transparent"
            >
              ステータス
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
        cell: (info: CellContext<Transaction, unknown>) => {
          const value = info.getValue() as string;
          const isSuccess = value === "tesSUCCESS";
          return (
            <span
              className={`text-sm ${isSuccess ? "text-green-600" : "text-red-600"}`}
            >
              {value || "-"}
            </span>
          );
        },
      },
    ],
    [],
  );

  const table = useReactTable({
    data: transactions,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: [
        {
          id: "date",
          desc: true,
        },
      ],
    },
  });

  return (
    <Card>
      <CardContent>
        <Table>
          <TableCaption>トランザクション履歴一覧</TableCaption>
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
                    : "トランザクション履歴の取得に失敗しました"}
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
                  トランザクションが見つかりませんでした。
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
