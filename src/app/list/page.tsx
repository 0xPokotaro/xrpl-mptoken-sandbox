import { PageContainer } from "@/components/layout/page-container";
import { PageTitle } from "@/components/layout/page-title";
import { MptTable } from "@/components/table/mpt-table";

export default function ListPage() {
  return (
    <PageContainer>
      <div className="space-y-4">
        <PageTitle
          title="MPToken一覧"
          description="発行済みのMPToken一覧を確認できます。"
        />
        <MptTable />
      </div>
    </PageContainer>
  );
}
