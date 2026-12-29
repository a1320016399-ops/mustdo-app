export function LoadingState() {
  return (
    <div className="page" role="status" aria-label="正在加载">
      <div className="skeleton skeleton-control" />
      <div className="skeleton skeleton-card" />
      <div className="skeleton skeleton-row" />
      <div className="skeleton skeleton-row" />
      <div className="skeleton skeleton-row short" />
    </div>
  );
}
