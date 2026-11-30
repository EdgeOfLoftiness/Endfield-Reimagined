export function Loader({ label, small }: { label?: string; small?: boolean }) {
  return (
    <div class="rlc-loader" data-size={small ? 'sm' : undefined} role="status" aria-live="polite">
      <span class="rlc-loader-ring" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {label ? <span class="rlc-loader-label">{label}</span> : null}
    </div>
  );
}
