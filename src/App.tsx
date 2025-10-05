import React, { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, Table, Download, Users } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { GameTable } from './components/GameTable';
import { Calendar } from './components/Calendar';
import { GameModal } from './components/GameModal';
import { ScoreKeeperModal } from './components/ScoreKeeperModal';
import { ColumnMappingModal } from './components/ColumnMappingModal';
import { StatisticsPanel } from './components/StatisticsPanel';
import { ScoreKeeperList } from './components/ScoreKeeperList';
import { useExcelData } from './hooks/useExcelData';
import { useScoreKeepers } from './hooks/useScoreKeepers';
import { calculateScoreKeeperStats } from './utils/statistics';
import { Game, ScoreKeeper, ColumnMapping } from './types';

type ViewMode = 'table' | 'calendar';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [gameModalOpen, setGameModalOpen] = useState(false);
  const [scorekeeperModalOpen, setScorekeeperModalOpen] = useState(false);
  const [editingScorekeeper, setEditingScorekeeper] = useState<ScoreKeeper | null>(null);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [columnMappingOpen, setColumnMappingOpen] = useState(false);

  const {
    games,
    setGames,
    loading,
    error,
    excelPreview,
    loadExcelPreview,
    parseExcelWithMapping,
    exportToExcel
  } = useExcelData((scorekeeperData) => {
    // Check if score-keeper already exists (by name)
    const exists = scoreKeepers.some(sk => sk.name.toLowerCase() === scorekeeperData.name.toLowerCase());
    if (!exists) {
      addScoreKeeper(scorekeeperData);
    }
  });

  const {
    scoreKeepers,
    addScoreKeeper,
    updateScoreKeeper,
    deleteScoreKeeper
  } = useScoreKeepers();

  const stats = useMemo(() => calculateScoreKeeperStats(games), [games]);

  const handleFileSelect = (file: File) => {
    loadExcelPreview(file);
    setColumnMappingOpen(true);
  };

  const handleColumnMappingConfirm = (mapping: ColumnMapping, useHeaderRow: boolean, formats: ColumnFormat) => {
    parseExcelWithMapping(mapping, useHeaderRow, formats);
    setColumnMappingOpen(false);
  };

  const handleGameClick = (game: Game) => {
    setSelectedGame(game);
    setGameModalOpen(true);
  };

  const handleAssignScoreKeeper = (gameId: string, scorekeeperName: string | undefined) => {
    setGames(prevGames =>
      prevGames.map(game =>
        game.id === gameId ? { ...game, scoreKeeper: scorekeeperName } : game
      )
    );
  };

  const handleEditScorekeeper = (scorekeeper: ScoreKeeper) => {
    setEditingScorekeeper(scorekeeper);
    setScorekeeperModalOpen(true);
  };

  const handleAddScorekeeper = () => {
    setEditingScorekeeper(null);
    setScorekeeperModalOpen(true);
  };

  const handleSaveScorekeeper = (scorekeeperData: Omit<ScoreKeeper, 'id'>) => {
    if (editingScorekeeper) {
      updateScoreKeeper(editingScorekeeper.id, scorekeeperData);
    } else {
      addScoreKeeper(scorekeeperData);
    }
    setEditingScorekeeper(null);
  };

  const handleExportExcel = () => {
    exportToExcel(games);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Users className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Game Schedule Manager</h1>
            </div>
            
            {games.length > 0 && (
              <div className="flex items-center space-x-4">
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors duration-150 ${
                      viewMode === 'table'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Table className="h-4 w-4" />
                    <span>Table</span>
                  </button>
                  <button
                    onClick={() => setViewMode('calendar')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors duration-150 ${
                      viewMode === 'calendar'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <CalendarIcon className="h-4 w-4" />
                    <span>Calendar</span>
                  </button>
                </div>
                
                <button
                  onClick={handleExportExcel}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors duration-150"
                >
                  <Download className="h-4 w-4" />
                  <span>Export Excel</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {games.length === 0 ? (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Welcome to Game Schedule Manager
              </h2>
              <p className="text-lg text-gray-600">
                Upload your Excel file to get started with managing games and score keepers
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} loading={loading} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              {viewMode === 'table' ? (
                <GameTable games={games} onGameClick={handleGameClick} />
              ) : (
                <Calendar 
                  games={games} 
                  onGameClick={handleGameClick}
                  currentDate={calendarDate}
                  onDateChange={setCalendarDate}
                />
              )}
            </div>
            
            <div className="space-y-6">
              <StatisticsPanel stats={stats} />
              <ScoreKeeperList
                scoreKeepers={scoreKeepers}
                onEdit={handleEditScorekeeper}
                onDelete={deleteScoreKeeper}
                onAdd={handleAddScorekeeper}
              />
            </div>
          </div>
        )}
      </main>

      <GameModal
        game={selectedGame}
        isOpen={gameModalOpen}
        onClose={() => setGameModalOpen(false)}
        scoreKeepers={scoreKeepers}
        allGames={games}
        onAssignScoreKeeper={handleAssignScoreKeeper}
      />

      <ScoreKeeperModal
        scoreKeeper={editingScorekeeper}
        isOpen={scorekeeperModalOpen}
        onClose={() => setScorekeeperModalOpen(false)}
        onSave={handleSaveScorekeeper}
      />

      <ColumnMappingModal
        preview={excelPreview}
        isOpen={columnMappingOpen}
        onClose={() => setColumnMappingOpen(false)}
        onConfirm={handleColumnMappingConfirm}
      />
    </div>
  );
}

export default App;