import './LoadingSkeleton.css'

export function SkeletonCard() {
  return (
    <div className="skeleton-card glass-card">
      <div className="skeleton sk-label" />
      <div className="skeleton sk-value" />
      <div className="skeleton sk-sub" />
    </div>
  )
}

export function SkeletonChart() {
  return (
    <div className="skeleton-chart glass-card">
      <div className="skeleton sk-title" />
      <div className="skeleton sk-chart-body" />
    </div>
  )
}

export function LoadingSpinner() {
  return (
    <div className="loading-spinner-wrap">
      <div className="spinner">
        <div className="spinner-ring" />
        <div className="spinner-ring" style={{ animationDelay: '-0.3s', width: '50px', height: '50px' }} />
        <div className="spinner-dot" />
      </div>
      <p className="loading-text">Fetching weather data...</p>
    </div>
  )
}
