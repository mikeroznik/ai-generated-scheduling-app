import { useState, useEffect } from 'react';
import { ScoreKeeper } from '../types';

export const useScoreKeepers = () => {
  const [scoreKeepers, setScoreKeepers] = useState<ScoreKeeper[]>([]);

  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem('scoreKeepers');
    if (saved) {
      setScoreKeepers(JSON.parse(saved));
    } else {
      // Initialize with sample data
      const sampleScoreKeepers: ScoreKeeper[] = [
        {
          id: 'sk-1',
          name: 'John Smith',
          teams: ['Eagles', 'Hawks'],
          days: ['Monday', 'Wednesday'],
          noGoRinks: ['Rink C']
        },
        {
          id: 'sk-2',
          name: 'Sarah Johnson',
          teams: ['Lions'],
          days: [],
          noGoRinks: ['Rink A', 'Rink D']
        }
      ];
      setScoreKeepers(sampleScoreKeepers);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('scoreKeepers', JSON.stringify(scoreKeepers));
  }, [scoreKeepers]);

  const addScoreKeeper = (scoreKeeper: Omit<ScoreKeeper, 'id'>) => {
    const newScoreKeeper: ScoreKeeper = {
      id: `sk-${Date.now()}`,
      name: scoreKeeper.name,
      teams: [...scoreKeeper.teams],
      days: [...scoreKeeper.days],
      noGoRinks: [...scoreKeeper.noGoRinks]
    };
    setScoreKeepers(prev => [...prev, newScoreKeeper]);
  };

  const updateScoreKeeper = (id: string, updates: Partial<ScoreKeeper>) => {
    setScoreKeepers(prev => 
      prev.map(sk => sk.id === id ? { 
        ...sk, 
        ...updates,
        teams: updates.teams ? [...updates.teams] : sk.teams,
        days: updates.days ? [...updates.days] : sk.days,
        noGoRinks: updates.noGoRinks ? [...updates.noGoRinks] : sk.noGoRinks
      } : sk)
    );
  };

  const deleteScoreKeeper = (id: string) => {
    setScoreKeepers(prev => prev.filter(sk => sk.id !== id));
  };

  return {
    scoreKeepers,
    addScoreKeeper,
    updateScoreKeeper,
    deleteScoreKeeper
  };
};