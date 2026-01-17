"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const mptFlags = [
  {
    name: "tfMPTCanLock",
    hexValue: "0x00000002",
    decimalValue: 2,
    internalFlag: "lsfMPTCanLock",
    description:
      "トークンを個別または全体でロックできるようにする。このフラグが設定されていない場合、トークンをロックすることはできません。",
  },
  {
    name: "tfMPTRequireAuth",
    hexValue: "0x00000004",
    decimalValue: 4,
    internalFlag: "lsfMPTRequireAuth",
    description:
      "保有者に対して発行者からの認証を必要とする。いわゆる「許可リスト（allow-listing）」を有効にします。このフラグが設定されている場合、トークン保有者は発行者からの認可が必要になります。",
  },
  {
    name: "tfMPTCanEscrow",
    hexValue: "0x00000008",
    decimalValue: 8,
    internalFlag: "lsfMPTCanEscrow",
    description:
      "保有者がそのバランスをエスクローに入れられることを許可します。このフラグが設定されていない場合、エスクロー機能を使用することはできません。",
  },
  {
    name: "tfMPTCanTrade",
    hexValue: "0x00000010",
    decimalValue: 16,
    internalFlag: "lsfMPTCanTrade",
    description:
      "XRP LedgerのDEX（分散取引所）またはAMMで取引できることを許可します。このフラグが設定されていない場合、DEXやAMMでの取引はできません。",
  },
  {
    name: "tfMPTCanTransfer",
    hexValue: "0x00000020",
    decimalValue: 32,
    internalFlag: "lsfMPTCanTransfer",
    description:
      "非発行者（non-issuer）アカウント間での転送を許可します。このフラグが設定されていない場合、非発行者が持つトークンは発行者へ戻す以外転送できません。TransferFeeを設定する場合は、このフラグを設定する必要があります。",
  },
  {
    name: "tfMPTCanClawback",
    hexValue: "0x00000040",
    decimalValue: 64,
    internalFlag: "lsfMPTCanClawback",
    description:
      "発行者が保有者からトークンを取り戻す（clawback）ことを許可します。トークン発行時にこのフラグが設定されていない場合、Clawbackは行えません。",
  },
] as const;

export function MptFlagTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>MPTokenIssuanceCreate フラグ一覧</CardTitle>
        <CardDescription>
          MPTokenIssuanceCreateトランザクションで設定可能なフラグの一覧です。
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">フラグ名</TableHead>
              <TableHead className="w-[120px]">16進数値</TableHead>
              <TableHead className="w-[100px]">10進数値</TableHead>
              <TableHead className="w-[180px]">内部フラグ名</TableHead>
              <TableHead>説明</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mptFlags.map((flag) => (
              <TableRow key={flag.name}>
                <TableCell className="font-mono font-medium">
                  {flag.name}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {flag.hexValue}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {flag.decimalValue}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {flag.internalFlag}
                </TableCell>
                <TableCell className="text-sm">{flag.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
