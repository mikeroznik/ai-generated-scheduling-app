import { Game, ScoreKeeper } from '../types';

export const isScoreKeeperEligible = (
  scoreKeeper: ScoreKeeper,
  game: Game,
  allGames: Game[]
): boolean => {
  const gameDate = new Date(game.date);
  const gameDayName = gameDate.toLocaleDateString('en-US', { weekday: 'long' });

  // Check if scorekeeper has a day restriction and this day is in their list
  if (scoreKeeper.days.length > 0 && !scoreKeeper.days.includes(gameDayName)) {
    return false;
  }

  // Check if rink is in their no-go list
  if (scoreKeeper.noGoRinks.includes(game.rink)) {
    return false;
  }

  // Check if they have any restricted teams playing this game
  if (scoreKeeper.teams.some(team => team.toLowerCase() === game.homeTeam.toLowerCase()) || 
      scoreKeeper.teams.some(team => team.toLowerCase() === game.awayTeam.toLowerCase())) {
    return false;
  }

  // Check if scorekeeper is already assigned to another game on the same day at a different rink
  const sameDay = gameDate.toDateString();
  const conflictingGame = allGames.find(g => 
    g.id !== game.id &&
    new Date(g.date).toDateString() === sameDay &&
    g.rink !== game.rink &&
    g.scoreKeeper === scoreKeeper.name
  );

  if (conflictingGame) {
    return false;
  }

  // Check if any of their restricted teams are playing anywhere on this day
  const teamConflict = allGames.find(g =>
    new Date(g.date).toDateString() === sameDay &&
    scoreKeeper.teams.some(team => 
      team.toLowerCase() === g.homeTeam.toLowerCase() || 
      team.toLowerCase() === g.awayTeam.toLowerCase()
    )
  );

  if (teamConflict) {
    return false;
  }

  return true;
};

export const getEligibleScoreKeepers = (
  game: Game,
  scoreKeepers: ScoreKeeper[],
  allGames: Game[]
): ScoreKeeper[] => {
  return scoreKeepers.filter(sk => isScoreKeeperEligible(sk, game, allGames));
};