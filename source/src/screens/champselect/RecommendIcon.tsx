export function RecommendIcon({ size = 14 }: { size?: number }) {
  return (
    <svg class="rlc-re-recicon" viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
      <path d="M5.5 3.3 8 .8l2.5 2.5M12.7 5.5 15.2 8l-2.5 2.5M10.5 12.7 8 15.2l-2.5-2.5M3.3 10.5.8 8l2.5-2.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="square" />
      <path d="M9.6 3.9 5.7 8.6h2.6l-1.9 3.5 3.9-4.7H7.7z" fill="currentColor" />
      <path d="M13.2 1.2h1.6v1.6" fill="none" stroke="currentColor" stroke-width="1" opacity=".6" />
    </svg>
  );
}
