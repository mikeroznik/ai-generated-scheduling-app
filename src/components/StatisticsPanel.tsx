import React from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import { ScoreKeeperStats } from '../types';

interface StatisticsPanelProps {
  stats: ScoreKeeperStats;
}

export const StatisticsPanel: React.FC<StatisticsPanelProps> = ({ stats }) => {
  const currentMonth = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long' 
  });

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center space-x-2 mb-4">
        <BarChart3 className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Score Keeper Statistics</h3>
      </div>
      
      {Object.keys(stats).length === 0 ? (
        <p className="text-gray-500 text-center py-4">No statistics available yet</p>
      ) : (
        <div className="space-y-3">
          {Object.entries(stats).map(([name, scorekeeperStats]) => (
            <div key={name} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{name}</h4>
                <div className="flex items-center space-x-1 text-sm text-gray-500">
                  <TrendingUp className="h-4 w-4" />
                  <span>All time: {scorekeeperStats.allTime}</span>
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">This month ({currentMonth.split(' ')[0]}):</span>
                  <span className="font-medium text-blue-600">
                    {scorekeeperStats.monthly[currentMonth] || 0}
                  </span>
                </div>
                
                {Object.entries(scorekeeperStats.monthly)
                  .filter(([month]) => month !== currentMonth)
                  .slice(-2)
                  .map(([month, count]) => (
                    <div key={month} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{month.split(' ')[0]}:</span>
                      <span className="text-gray-700">{count}</span>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};