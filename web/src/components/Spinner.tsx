export const Spinner = ({ className = 'h-8 w-8' }: { className?: string }) => (
  <span
    role="status"
    aria-label="Loading"
    className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
  />
);
