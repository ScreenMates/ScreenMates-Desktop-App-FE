export const generateRoomId = (roomName) => {
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  const sanitizedName = roomName.replace(/[^a-zA-Z0-9]/g, '-');
  return `${sanitizedName}-${randomSuffix}`;
};

export const parseBreakIntervals = (value) => {
  return value
    .split(',')
    .map((n) => Number.parseInt(n.trim(), 10))
    .filter((n) => !Number.isNaN(n));
};

export const persistRoomCreationStats = (roomId, roomName) => {
  const history = JSON.parse(localStorage.getItem('letswatch_history') || '[]');
  history.unshift({ roomId, roomName, timestamp: new Date().toISOString() });
  if (history.length > 10) history.pop();
  localStorage.setItem('letswatch_history', JSON.stringify(history));

  const stats = JSON.parse(localStorage.getItem('letswatch_stats') || '{"roomsJoined": 0, "hoursWatched": 0}');
  stats.roomsJoined += 1;
  localStorage.setItem('letswatch_stats', JSON.stringify(stats));
};
