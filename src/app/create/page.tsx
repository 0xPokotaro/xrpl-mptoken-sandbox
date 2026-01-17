"use client";

import { MptCreateForm } from "@/components/form/mpt-create-form";
import { PageContainer } from "@/components/layout/page-container";
import { PageTitle } from "@/components/layout/page-title";

export default function CreatePage() {
  return (
    <PageContainer>
      <div className="space-y-4">
        <PageTitle title="新規作成" description="MPTokenを発行します。" />
        <MptCreateForm />
      </div>
    </PageContainer>
  );
}
