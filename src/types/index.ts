export interface Game {
  id: string;
  date: string;
  time: string;
  rink: string;
  homeTeam: string;
  awayTeam: string;
  scoreKeeper?: string;
  originalRowIndex?: number;
}

export interface ScoreKeeper {
  id: string;
  name: string;
  teams: string[];
  days: string[];
  noGoRinks: string[];
}

export interface GameStats {
  monthly: { [key: string]: number };
  allTime: number;
}

export interface ScoreKeeperStats {
  [scorekeeperName: string]: GameStats;
}
export interface ColumnMapping {
  date: number | null;
  time: number | null;
  rink: number | null;
  homeTeam: number | null;
  awayTeam: number | null;
  scoreKeeper: number | null;
}

export interface ColumnFormat {
  date: 'text' | 'excel' | null;
  time: 'text' | 'excel' | null;
}

export interface ExcelPreview {
  headers: string[];
  rows: string[][];
  hasHeaderRow: boolean;
  detectedFormats: { [columnIndex: number]: 'text' | 'excel' | 'mixed' };
}