import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { ScoreKeeper } from '../types';

interface ScoreKeeperModalProps {
  scoreKeeper: ScoreKeeper | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (scoreKeeper: Omit<ScoreKeeper, 'id'>) => void;
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const ScoreKeeperModal: React.FC<ScoreKeeperModalProps> = ({
  scoreKeeper,
  isOpen,
  onClose,
  onSave
}) => {
  const [name, setName] = useState('');
  const [teams, setTeams] = useState<string[]>([]);
  const [days, setDays] = useState<string[]>([]);
  const [noGoRinks, setNoGoRinks] = useState<string[]>([]);
  const [newTeam, setNewTeam] = useState('');
  const [newRink, setNewRink] = useState('');

  useEffect(() => {
    if (scoreKeeper) {
      setName(scoreKeeper.name);
      setTeams([...scoreKeeper.teams]);
      setDays([...scoreKeeper.days]);
      setNoGoRinks([...scoreKeeper.noGoRinks]);
    } else {
      setName('');
      setTeams([]);
      setDays([]);
      setNoGoRinks([]);
    }
    setNewTeam('');
    setNewRink('');
  }, [scoreKeeper, isOpen]);

  if (!isOpen) return null;

  const addTeam = () => {
    if (newTeam && !teams.includes(newTeam)) {
      setTeams([...teams, newTeam]);
      setNewTeam('');
    }
  };

  const removeTeam = (team: string) => {
    setTeams(teams.filter(t => t !== team));
  };

  const toggleDay = (day: string) => {
    if (days.includes(day)) {
      setDays(days.filter(d => d !== day));
    } else {
      setDays([...days, day]);
    }
  };

  const addRink = () => {
    if (newRink && !noGoRinks.includes(newRink)) {
      setNoGoRinks([...noGoRinks, newRink]);
      setNewRink('');
    }
  };

  const removeRink = (rink: string) => {
    setNoGoRinks(noGoRinks.filter(r => r !== rink));
  };

  const handleSave = () => {
    if (name.trim()) {
      onSave({
        name: name.trim(),
        teams,
        days,
        noGoRinks
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-96 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {scoreKeeper ? 'Edit Score Keeper' : 'Add Score Keeper'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-150"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Restricted Teams
            </label>
            <div className="flex space-x-2 mb-2">
              <input
                type="text"
                value={newTeam}
                onChange={(e) => setNewTeam(e.target.value)}
                className="flex-1 p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add team"
                onKeyPress={(e) => e.key === 'Enter' && addTeam()}
              />
              <button
                onClick={addTeam}
                className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-150"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              {teams.map(team => (
                <div key={team} className="flex items-center justify-between bg-gray-100 p-2 rounded">
                  <span className="text-sm">{team}</span>
                  <button
                    onClick={() => removeTeam(team)}
                    className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors duration-150"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Available Days (leave empty for all days)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DAYS_OF_WEEK.map(day => (
                <label key={day} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={days.includes(day)}
                    onChange={() => toggleDay(day)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{day}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              No-Go Rinks
            </label>
            <div className="flex space-x-2 mb-2">
              <input
                type="text"
                value={newRink}
                onChange={(e) => setNewRink(e.target.value)}
                className="flex-1 p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add rink"
                onKeyPress={(e) => e.key === 'Enter' && addRink()}
              />
              <button
                onClick={addRink}
                className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-150"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              {noGoRinks.map(rink => (
                <div key={rink} className="flex items-center justify-between bg-gray-100 p-2 rounded">
                  <span className="text-sm">{rink}</span>
                  <button
                    onClick={() => removeRink(rink)}
                    className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors duration-150"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-150"
          >
            Save
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors duration-150"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};