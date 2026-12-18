const BASE_ACTIVITIES = 3;
const MILESTONES = [12, 40, 100];

export const MAX_ACTIVITIES_PER_DAY = BASE_ACTIVITIES + MILESTONES.length;

export function activitySlotProgress(run) {
  const completed = (run.shifts ?? 0) + (run.gigs ?? 0) + (run.orders ?? 0)
    + (run.routines?.completed ?? 0) + (run.arcade?.wins ?? 0);
  const nextIndex = MILESTONES.findIndex(target => completed < target);
  const limit = nextIndex < 0 ? MAX_ACTIVITIES_PER_DAY : BASE_ACTIVITIES + nextIndex;
  return {
    completed, limit,
    nextAt: MILESTONES[nextIndex] ?? null,
    nextLimit: nextIndex < 0 ? null : limit + 1,
  };
}
