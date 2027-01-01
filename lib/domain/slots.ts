/**
 * Demo availability. Start times are built on the client, so a page that
 * shows slots must render after mount (the AppStore gate does that).
 */

export interface DemoSlot {
  id: string;
  startAt: string; // ISO
}

/** Stable offsets per tutor, so the same tutor shows the same times. */
function seedFor(teacherId: string): number {
  let seed = 0;
  for (const char of teacherId) seed += char.charCodeAt(0);
  return seed;
}

/** Next available 30-minute slots, on the hour or the half hour. */
export function slotsFor(teacherId: string, count = 4): DemoSlot[] {
  const seed = seedFor(teacherId);
  const base = new Date();
  base.setSeconds(0, 0);
  base.setMinutes(Math.ceil((base.getMinutes() + 1) / 30) * 30);

  return Array.from({ length: count }, (_, index) => {
    const start = new Date(base.getTime() + (index * 60 + (seed % 2) * 30) * 60 * 1000);
    return {
      id: `${teacherId}-${start.toISOString()}`,
      startAt: start.toISOString(),
    };
  });
}
