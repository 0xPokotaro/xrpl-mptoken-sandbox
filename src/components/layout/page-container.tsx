export function PageContainer({ children }: { children: React.ReactNode }) {
  return (
    <div className="@container/main flex flex-1 flex-col gap-2 px-8 py-8">
      {children}
    </div>
  );
}
