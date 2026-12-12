export function getReferenceCountdown({
  scheduledAt,
  now,
  live = false,
  demo = false,
}: {
  scheduledAt?: string | null;
  now: number;
  live?: boolean;
  demo?: boolean;
}) {
  const start = scheduledAt ? new Date(scheduledAt).getTime() : NaN;
  const remaining = !live && !demo && Number.isFinite(start)
    ? Math.max(0, Math.ceil((start - now) / 1000))
    : 0;
  return {
    start,
    remaining,
    isSoon: remaining > 0 && remaining < 86400,
    parts: [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60],
  };
}
