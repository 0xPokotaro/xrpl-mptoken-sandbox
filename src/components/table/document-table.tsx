"use client";

import Link from "next/link";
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
import { ExternalLinkIcon } from "lucide-react";

const documents = [
  {
    title: "XLS-0033 - Multi-Purpose Tokens (MPTs)",
    url: "https://xls.xrpl.org/xls/XLS-0033-multi-purpose-tokens.html",
  },
  {
    title: "XLS-0089 - Multi-Purpose Token Metadata Schema",
    url: "https://xls.xrpl.org/xls/XLS-0089-multi-purpose-token-metadata-schema.html",
  },
  {
    title: "XLS-0090 - Multi-Purpose Token Issuance",
    url: "https://xls.xrpl.org/xls/XLS-0090-multi-purpose-token-issuance.html",
  },
  {
    title: "XRPL Tutorial - Issue a Multi-Purpose Token",
    url: "https://xrpl.org/docs/tutorials/how-tos/use-tokens/issue-a-multi-purpose-token",
  },
  {
    title: "xrpl.js - Interface MPTokenIssuanceCreate",
    url: "https://js.xrpl.org/interfaces/MPTokenIssuanceCreate.html",
  },
  {
    title: "xrpl.js - Interface MPTokenIssuanceDestroy",
    url: "https://js.xrpl.org/interfaces/MPTokenIssuanceDestroy.html",
  },
  {
    title: "xrpl.js - Interface MPTokenIssuanceSet",
    url: "https://js.xrpl.org/interfaces/MPTokenIssuanceSet.html",
  },
  {
    title: "xrpl-sample-code - MPTokens",
    url: "https://github.com/XRPLJapan/xrpl-sample-code/tree/main/src/xrpl/MPTokens",
  },
] as const;

export function DocumentTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>関連ドキュメント</CardTitle>
        <CardDescription>
          MPTokenに関する公式ドキュメントへのリンクです。
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ドキュメント名</TableHead>
              <TableHead>URL</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.url}>
                <TableCell>{doc.title}</TableCell>
                <TableCell>
                  <Link
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary inline-flex items-center gap-1 underline underline-offset-4 hover:no-underline"
                  >
                    {doc.url}
                    <ExternalLinkIcon className="h-3 w-3" />
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
