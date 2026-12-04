// Badges are derived, never stored, so they cannot go out of date.
export const BADGES = [
  { id: 'first-finish', label: 'First finish', description: 'Complete 1 game', test: (s) => s.completed >= 1 },
  { id: 'five-done', label: '5 completed', description: 'Complete 5 games', test: (s) => s.completed >= 5 },
  { id: 'ten-done', label: '10 completed', description: 'Complete 10 games', test: (s) => s.completed >= 10 },
  { id: 'hours-25', label: '25 hours', description: 'Log 25 hours this year', test: (s) => s.hours >= 25 },
  { id: 'hours-100', label: '100 hours', description: 'Log 100 hours this year', test: (s) => s.hours >= 100 },
  { id: 'explorer', label: 'Genre explorer', description: 'Play 5 different genres', test: (s) => s.genres >= 5 },
  { id: 'critic', label: 'Critic', description: 'Write 3 reviews', test: (s) => s.reviews >= 3 },
  { id: 'goal', label: 'Goal reached', description: 'Hit your yearly goal', test: (s) => s.goal > 0 && s.completedThisYear >= s.goal },
];

export const computeBadges = (summary) => BADGES.map((b) => ({ ...b, earned: b.test(summary) }));
