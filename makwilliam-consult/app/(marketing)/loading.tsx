export default function MarketingLoading() {
  return (
    <div className="section-brand min-h-[50vh]" aria-hidden="true">
      <div className="container-brand">
        <div className="h-10 w-2/3 animate-pulse rounded bg-surface-muted" />
        <div className="mt-6 h-4 w-full max-w-2xl animate-pulse rounded bg-surface-muted" />
        <div className="mt-3 h-4 w-5/6 max-w-2xl animate-pulse rounded bg-surface-muted" />
      </div>
    </div>
  );
}
