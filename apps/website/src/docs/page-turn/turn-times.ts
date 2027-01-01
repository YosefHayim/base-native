// A page that is there within this time shows no wait at all. React brings in a
// page that had to load after 0.3 seconds at the earliest.
export const QUIET_TIME = 380

// A wait that can be seen stays at least this long, so nothing flashes.
export const READABLE_TIME = 420

interface PageLoad {
  askedAt: number
  arrivedAt: number
}

// When the old page makes room for the one that has arrived.
export function planArrival({ askedAt, arrivedAt }: PageLoad) {
  const waitSeenAt = askedAt + QUIET_TIME

  if (arrivedAt < waitSeenAt) {
    return arrivedAt
  }

  return Math.max(arrivedAt, waitSeenAt + READABLE_TIME)
}
