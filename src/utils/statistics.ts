import { Game, ScoreKeeperStats } from '../types';

export const calculateScoreKeeperStats = (games: Game[]): ScoreKeeperStats => {
  const stats: ScoreKeeperStats = {};

  // Defensive check to ensure games is an array
  if (!games || !Array.isArray(games)) {
    return stats;
  }

  games.forEach(game => {
    if (game.scoreKeeper) {
      if (!stats[game.scoreKeeper]) {
        stats[game.scoreKeeper] = {
          monthly: {},
          allTime: 0
        };
      }

      // Ensure game.date is a Date object
      const gameDate = game.date instanceof Date ? game.date : new Date(game.date);
      const monthKey = gameDate.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long' 
      });

      stats[game.scoreKeeper].monthly[monthKey] = 
        (stats[game.scoreKeeper].monthly[monthKey] || 0) + 1;
      
      stats[game.scoreKeeper].allTime += 1;
    }
  });

  return stats;
};