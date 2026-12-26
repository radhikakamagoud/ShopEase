export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="skeleton" style={{ aspectRatio: '4 / 3.8', width: '100%' }} />
          <div className="skeleton" style={{ height: 12, width: '40%' }} />
          <div className="skeleton" style={{ height: 18, width: '85%' }} />
          <div className="skeleton" style={{ height: 14, width: '55%' }} />
          <div className="skeleton" style={{ height: 38, width: '100%', borderRadius: 999 }} />
        </div>
      ))}
    </div>
  );
}

export default LoadingSpinner;
