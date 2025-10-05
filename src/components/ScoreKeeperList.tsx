import React from 'react';
import { User, Edit, Trash2, Plus } from 'lucide-react';
import { ScoreKeeper } from '../types';

interface ScoreKeeperListProps {
  scoreKeepers: ScoreKeeper[];
  onEdit: (scoreKeeper: ScoreKeeper) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

export const ScoreKeeperList: React.FC<ScoreKeeperListProps> = ({
  scoreKeepers,
  onEdit,
  onDelete,
  onAdd
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <User className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Score Keepers</h3>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center space-x-2 bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 transition-colors duration-150"
        >
          <Plus className="h-4 w-4" />
          <span>Add New</span>
        </button>
      </div>

      {scoreKeepers.length === 0 ? (
        <p className="text-gray-500 text-center py-4">No score keepers added yet</p>
      ) : (
        <div className="space-y-3">
          {scoreKeepers.map(sk => (
            <div key={sk.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">{sk.name}</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>
                      <span className="font-medium">Teams:</span>{' '}
                      {sk.teams.length > 0 ? sk.teams.join(', ') : 'None'}
                    </div>
                    <div>
                      <span className="font-medium">Days:</span>{' '}
                      {sk.days.length > 0 ? sk.days.join(', ') : 'All days'}
                    </div>
                    <div>
                      <span className="font-medium">No-go rinks:</span>{' '}
                      {sk.noGoRinks.length > 0 ? sk.noGoRinks.join(', ') : 'None'}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => onEdit(sk)}
                    className="p-2 text-blue-600 hover:bg-blue-100 rounded transition-colors duration-150"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDelete(sk.id)}
                    className="p-2 text-red-600 hover:bg-red-100 rounded transition-colors duration-150"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};