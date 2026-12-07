interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({
  title = 'Unable to load content',
  message,
  onRetry,
}: ErrorBannerProps) {
  return (
    <div className="feedback-banner error-banner" role="alert">
      <div className="feedback-banner-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <div className="feedback-banner-content">
        <h3 className="feedback-banner-title">{title}</h3>
        <p className="feedback-banner-message">{message}</p>
      </div>
      {onRetry && (
        <div className="feedback-banner-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRetry}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
