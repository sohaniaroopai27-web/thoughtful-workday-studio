export function AspenLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="aspen-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--teal)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#aspen-g)" />
      <path d="M16 6 L25 25 H20.5 L16 15 L11.5 25 H7 Z" fill="white" />
      <circle cx="16" cy="21.5" r="2" fill="white" />
    </svg>
  );
}
