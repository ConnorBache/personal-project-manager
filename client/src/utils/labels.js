// Enum values must match db/schema.sql exactly.
export const TERM_LABELS = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  long_term: 'Long-term',
}

export const STATUS_LABELS = {
  new: 'New',
  in_progress: 'In Progress',
  done: 'Done',
}

export const ACCESS_LABELS = {
  R: 'Can view',
  W: 'Can edit',
  A: 'Admin',
  N: 'Remove access',
}

export const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}
