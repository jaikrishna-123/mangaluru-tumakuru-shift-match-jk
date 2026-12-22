export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--primary)" />
      <path d="M9 11h14v3H12.5v2.5H21v3h-8.5V24H9z" fill="var(--primary-foreground)" />
      <circle cx="23" cy="22" r="3" fill="var(--accent-soft)" />
    </svg>
  );
}
