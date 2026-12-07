interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingSpinner({
  label = 'Loading...',
  size = 'md',
}: LoadingSpinnerProps) {
  return (
    <div
      className={`spinner-container spinner-${size}`}
      role="status"
      aria-live="polite"
    >
      <svg
        className="spinner-svg"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          className="spinner-track"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="spinner-indicator"
          d="M12 2a10 10 0 0 1 10 10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="spinner-label">{label}</span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
