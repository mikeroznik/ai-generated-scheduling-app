import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Game } from '../types';

interface CalendarProps {
  games: Game[];
  onGameClick: (game: Game) => void;
  currentDate?: Date;
  onDateChange?: (date: Date) => void;
}

export const Calendar: React.FC<CalendarProps> = ({ 
  games, 
  onGameClick, 
  currentDate = new Date(),
  onDateChange 
}) => {
  const { calendarDays, monthYear } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days: Array<{ date: Date | null; games: Game[] }> = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push({ date: null, games: [] });
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayGames = games.filter(game => 
        new Date(game.date).toDateString() === date.toDateString()
      );
      days.push({ date, games: dayGames });
    }
    
    return {
      calendarDays: days,
      monthYear: firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    };
  }, [currentDate, games]);

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    onDateChange?.(newDate);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">{monthYear}</h2>
        <div className="flex space-x-2">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors duration-150"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>
          <button
            onClick={() => navigateMonth('next')}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors duration-150"
          >
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
            {day}
          </div>
        ))}
        
        {calendarDays.map((day, index) => (
          <div
            key={index}
            className="min-h-24 p-1 border border-gray-100 hover:bg-gray-50 transition-colors duration-150"
          >
            {day.date && (
              <>
                <div className="text-sm font-medium text-gray-900 mb-1">
                  {day.date.getDate()}
                </div>
                <div className="space-y-1">
                  {day.games.slice(0, 3).map((game, gameIndex) => (
                    <div
                      key={game.id}
                      onClick={() => onGameClick(game)}
                      className={`text-xs p-1 rounded cursor-pointer transition-colors duration-150 ${
                        game.scoreKeeper
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                      }`}
                    >
                      <div className="font-medium truncate">
                        {game.time} - {game.rink}
                      </div>
                      <div className="truncate">
                        {game.homeTeam} vs {game.awayTeam}
                      </div>
                    </div>
                  ))}
                  {day.games.length > 3 && (
                    <div className="text-xs text-gray-500 text-center">
                      +{day.games.length - 3} more
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};