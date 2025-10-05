import { useState } from 'react';
import * as XLSX from 'xlsx';
import { Game, ScoreKeeper, ColumnMapping, ExcelPreview, ColumnFormat } from '../types';
import { parseExcelTime, detectColumnFormat } from '../utils/dateTimeDetection';

export const useExcelData = (onScoreKeeperCreated?: (scorekeeper: Omit<ScoreKeeper, 'id'>) => void) => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [excelPreview, setExcelPreview] = useState<ExcelPreview | null>(null);

  const loadExcelPreview = async (file: File) => {
    setLoading(true);
    setError(null);

    try {
      const reader = new FileReader();
      
      const result = await new Promise<ExcelPreview>((resolve, reject) => {
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            if (jsonData.length === 0) {
              reject(new Error('Excel file is empty'));
              return;
            }
            
            const headers = (jsonData[0] as string[]).map(h => String(h || ''));
            const rows = jsonData.slice(1).map(row => 
              (row as any[]).map(cell => String(cell || ''))
            );
            
            // Detect formats for each column
            const detectedFormats: { [columnIndex: number]: 'text' | 'excel' | 'mixed' } = {};
            headers.forEach((_, index) => {
              const columnData = rows.map(row => row[index]).filter(Boolean);
              detectedFormats[index] = detectColumnFormat(columnData);
            });
            
            const preview: ExcelPreview = {
              headers,
              rows: [headers, ...rows.slice(0, 5)], // Show first 5 data rows
              hasHeaderRow: true,
              detectedFormats
            };
            
            resolve(preview);
          } catch (err) {
            reject(new Error(`Failed to parse Excel file: ${err instanceof Error ? err.message : 'Unknown error'}`));
          }
        };
        
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsArrayBuffer(file);
      });

      setExcelPreview(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const parseExcelWithMapping = async (mapping: ColumnMapping, useHeaderRow: boolean, formats: ColumnFormat) => {
    if (!excelPreview) return;

    setLoading(true);
    setError(null);

    try {
      const dataRows = useHeaderRow ? excelPreview.rows.slice(1) : excelPreview.rows;
      const newGames: Game[] = [];
      const createdScoreKeepers = new Set<string>();

      for (let index = 0; index < dataRows.length; index++) {
        const row = dataRows[index];
        try {
          if (!row || row.every(cell => !cell)) return;

          const homeTeam = row[mapping.homeTeam!]?.toString().trim();
          const awayTeam = row[mapping.awayTeam!]?.toString().trim();
          const rink = row[mapping.rink!]?.toString().trim();
          
          // Stop processing if we encounter a row without required data
          if (!homeTeam || !awayTeam || !rink) {
            break;
          }

          const dateValue = row[mapping.date!];
          const timeValue = row[mapping.time!];
          const scoreKeeperName = mapping.scoreKeeper !== null ? row[mapping.scoreKeeper]?.toString().trim() : '';

          // Parse date
          let gameDate: Date;
          if (formats.date === 'excel' && typeof dateValue === 'string' && !isNaN(parseFloat(dateValue))) {
            const numericDate = parseFloat(dateValue);
            // Excel date serial number conversion
            // Excel date serial number conversion - Excel uses January 1, 1900 as day 1
            // But Excel incorrectly treats 1900 as a leap year, so we need to adjust
            const excelEpoch = new Date(1900, 0, 1); // January 1, 1900
            const adjustedDays = numericDate > 59 ? numericDate - 2 : numericDate - 1;
            gameDate = new Date(excelEpoch.getTime() + adjustedDays * 24 * 60 * 60 * 1000);
          } else {
            // For text dates, parse directly but ensure we get a valid date
            gameDate = new Date(dateValue);
            // If the date is invalid, try parsing with different formats
            if (isNaN(gameDate.getTime())) {
              // Try MM/DD/YYYY format
              const parts = dateValue.toString().split(/[\/\-\.]/);
              if (parts.length === 3) {
                const month = parseInt(parts[0]) - 1; // Month is 0-indexed
                const day = parseInt(parts[1]);
                const year = parseInt(parts[2]);
                gameDate = new Date(year, month, day);
              }
            }
          }

          // Ensure we have a valid date
          if (isNaN(gameDate.getTime())) {
            console.warn(`Invalid date for row ${index + 2}:`, dateValue);
            continue; // Skip this row if date is invalid
          }

          // Parse time
          let timeString = '';
          if (timeValue !== undefined && timeValue !== null && timeValue !== '') {
            timeString = parseExcelTime(timeValue, formats.time || 'text');
          }

          const game: Game = {
            id: `game-${Date.now()}-${index}`,
            date: gameDate.toISOString().split('T')[0],
            time: timeString,
            homeTeam,
            awayTeam,
            rink,
            scoreKeeper: scoreKeeperName || undefined
          };

          newGames.push(game);

          // Auto-create score-keeper if they don't exist
          if (scoreKeeperName && !createdScoreKeepers.has(scoreKeeperName.toLowerCase())) {
            onScoreKeeperCreated?.({
              name: scoreKeeperName,
              teams: [],
              days: [],
              noGoRinks: []
            });
            createdScoreKeepers.add(scoreKeeperName.toLowerCase());
          }
        } catch (err) {
          console.warn(`Error processing row ${index + 2}:`, err);
        }
      }

      setGames(newGames);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Excel parsing error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = (gamesToExport: Game[]) => {
    try {
      const worksheetData = [
        ['Date', 'Time', 'Rink', 'Home Team', 'Away Team', 'Score Keeper'],
        ...gamesToExport.map(game => [
          new Date(game.date).toLocaleDateString(),
          game.time,
          game.rink,
          game.homeTeam,
          game.awayTeam,
          game.scoreKeeper || ''
        ])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Games');

      const fileName = `games-export-${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);
    } catch (err) {
      console.error('Export failed:', err);
      setError('Failed to export Excel file');
    }
  };

  return {
    games,
    setGames,
    loading,
    error,
    excelPreview,
    loadExcelPreview,
    parseExcelWithMapping,
    exportToExcel
  };
};