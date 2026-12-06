// Role order for UI controls. The database enforces permissions on writes.
const RANK = { N: 0, R: 1, W: 2, A: 3, O: 4 }

export function hasPermission(level, needed) {
  return RANK[level] >= RANK[needed]
}
