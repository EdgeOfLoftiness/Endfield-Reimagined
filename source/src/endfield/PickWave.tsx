export function PickWave({ seconds }: { seconds: number }) {
  return (
    <div class="rlc-cs-wave" data-urgent={seconds > 0 && seconds <= 5 ? 'true' : undefined} aria-hidden="true">
      <i key={`edge-${seconds}`} class="rlc-cs-wave-edge" />
      <i key={`crest-${seconds}`} class="rlc-cs-wave-ring" />
      <i key={`trail-${seconds}`} class="rlc-cs-wave-ring" data-trail="true" />
    </div>
  );
}
