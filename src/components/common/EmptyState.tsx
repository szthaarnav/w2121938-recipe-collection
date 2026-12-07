interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = 'No recipes found',
  description = 'There are no recipes matching your current criteria.',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="feedback-banner empty-banner" role="status">
      <div className="feedback-banner-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      </div>
      <div className="feedback-banner-content">
        <h3 className="feedback-banner-title">{title}</h3>
        <p className="feedback-banner-message">{description}</p>
      </div>
      {actionLabel && onAction && (
        <div className="feedback-banner-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
