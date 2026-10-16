export function createRenderBudget(maximum: number) {
  const minimum = Math.min(maximum, 0.6);
  let ratio = maximum;
  let samples = 0;
  let slow = 0;
  let stable = 0;
  return {
    sample(duration: number) {
      if (!Number.isFinite(duration) || duration <= 0) return ratio;
      // Ignore shader warm-up, then respond to sustained frame pressure.
      if (++samples <= 2) return ratio;
      slow = duration > 55 ? slow + 1 : 0;
      stable = duration < 40 ? stable + 1 : 0;
      if (slow >= 2) {
        const next = Math.round(ratio * Math.sqrt(33 / duration) * 100) / 100;
        ratio = Math.min(maximum, Math.max(minimum, next));
        slow = 0;
        stable = 0;
      } else if (stable >= 120) {
        ratio = Math.min(maximum, Math.round((ratio + 0.1) * 100) / 100);
        stable = 0;
      }
      return ratio;
    },
    reset() {
      samples = 0;
      slow = 0;
      stable = 0;
    },
  };
}
