import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, Users, AlertTriangle } from 'lucide-react';
import { Game, ScoreKeeper } from '../types';
import { getEligibleScoreKeepers } from '../utils/scorekeeperLogic';

interface GameModalProps {
  game: Game | null;
  isOpen: boolean;
  onClose: () => void;
  scoreKeepers: ScoreKeeper[];
  allGames: Game[];
  onAssignScoreKeeper: (gameId: string, scorekeeperName: string | undefined) => void;
}

export const GameModal: React.FC<GameModalProps> = ({
  game,
  isOpen,
  onClose,
  scoreKeepers,
  allGames,
  onAssignScoreKeeper
}) => {
  const [selectedScoreKeeper, setSelectedScoreKeeper] = useState<string>('');
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');

  if (!isOpen || !game) return null;

  const eligibleScoreKeepers = getEligibleScoreKeepers(game, scoreKeepers, allGames);

  const checkTeamConflicts = (scorekeeperName: string): string[] => {
    const scorekeeper = scoreKeepers.find(sk => sk.name === scorekeeperName);
    if (!scorekeeper || scorekeeper.teams.length === 0) return [];

    const gameDate = new Date(game.date).toDateString();
    const conflictingTeams: string[] = [];

    // Check if any of their restricted teams are playing anywhere on this day
    scorekeeper.teams.forEach(team => {
      const teamPlaying = allGames.some(g =>
        new Date(g.date).toDateString() === gameDate &&
        (g.homeTeam.toLowerCase() === team.toLowerCase() || g.awayTeam.toLowerCase() === team.toLowerCase())
      );
      if (teamPlaying) {
        conflictingTeams.push(team);
      }
    });

    return conflictingTeams;
  };

  const handleAssign = () => {
    if (!selectedScoreKeeper) return;

    const conflictingTeams = checkTeamConflicts(selectedScoreKeeper);
    if (conflictingTeams.length > 0) {
      const teamList = conflictingTeams.join(', ');
      setWarningMessage(`${teamList} ${conflictingTeams.length === 1 ? 'plays' : 'play'} on that day`);
      setShowWarning(true);
      return;
    }

    // No conflicts, proceed with assignment
    onAssignScoreKeeper(game.id, selectedScoreKeeper || undefined);
    onClose();
  };

  const handleConfirmAssign = () => {
    onAssignScoreKeeper(game.id, selectedScoreKeeper || undefined);
    setShowWarning(false);
    onClose();
  };

  const handleCancelAssign = () => {
    setShowWarning(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Game Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-150"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center space-x-3">
            <Calendar className="h-5 w-5 text-gray-400" />
            <span className="text-gray-900">{new Date(game.date).toLocaleDateString()}</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <Clock className="h-5 w-5 text-gray-400" />
            <span className="text-gray-900">{game.time}</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <MapPin className="h-5 w-5 text-gray-400" />
            <span className="text-gray-900">{game.rink}</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <Users className="h-5 w-5 text-gray-400" />
            <span className="text-gray-900">{game.homeTeam} vs {game.awayTeam}</span>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assign Score Keeper
          </label>
          <select
            value={selectedScoreKeeper}
            onChange={(e) => setSelectedScoreKeeper(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select Score Keeper</option>
            {scoreKeepers.map(sk => (
              <option key={sk.id} value={sk.name}>
                {sk.name}
              </option>
            ))}
          </select>
          
          {eligibleScoreKeepers.length === 0 && (
            <p className="text-sm text-red-600 mt-1">
              No eligible score keepers available for this game.
            </p>
          )}
        </div>

        {showWarning ? (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex items-center space-x-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <h4 className="text-sm font-medium text-yellow-800">Team Conflict Warning</h4>
            </div>
            <p className="text-sm text-yellow-700 mb-4">
              {warningMessage}. Do you want to assign {selectedScoreKeeper} anyway?
            </p>
            <div className="flex space-x-3">
              <button
                onClick={handleConfirmAssign}
                className="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 transition-colors duration-150"
              >
                Assign Anyway
              </button>
              <button
                onClick={handleCancelAssign}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors duration-150"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex space-x-3">
            <button
              onClick={handleAssign}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-150"
            >
              Assign
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors duration-150"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};