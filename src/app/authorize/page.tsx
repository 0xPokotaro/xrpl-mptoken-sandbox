import { PageContainer } from "@/components/layout/page-container";
import { PageTitle } from "@/components/layout/page-title";
import { MptAuthorizeForm } from "@/components/form/mpt-authorize-form";

export default function AuthorizePage() {
  return (
    <PageContainer>
      <div className="space-y-4">
        <PageTitle title="認証" />
        <MptAuthorizeForm />
      </div>
    </PageContainer>
  );
}
