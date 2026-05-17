'use client';

import { useState, useEffect, useRef } from 'react';
import { Player } from '@/lib/gameLogic';

interface GameTimerProps {
  currentPlayer: Player;
  isRunning: boolean;
  initialTime: number;
  onTimeout: (player: Player) => void;
}

export default function GameTimer({ currentPlayer, isRunning, initialTime, onTimeout }: GameTimerProps) {
  const [whiteTime, setWhiteTime] = useState(initialTime);
  const [blackTime, setBlackTime] = useState(initialTime);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setWhiteTime(initialTime);
    setBlackTime(initialTime);
  }, [initialTime]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      if (currentPlayer === 'white') {
        setWhiteTime(prev => {
          if (prev <= 1) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            onTimeout('white');
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime(prev => {
          if (prev <= 1) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            onTimeout('black');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [currentPlayer, isRunning, onTimeout]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const isLow = (seconds: number) => seconds <= 30;

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className={`flex items-center justify-between p-2 rounded-lg transition-all ${
        currentPlayer === 'white' && isRunning ? 'bg-yellow-400/20 border border-yellow-400/40' : 'bg-white/5'
      }`}>
        <span className="text-sm text-white">⬜ Белые</span>
        <span className={`font-mono font-bold text-lg ${
          isLow(whiteTime) ? 'text-red-400 animate-pulse' : 'text-white'
        }`}>
          {formatTime(whiteTime)}
        </span>
      </div>
      <div className={`flex items-center justify-between p-2 rounded-lg transition-all ${
        currentPlayer === 'black' && isRunning ? 'bg-yellow-400/20 border border-yellow-400/40' : 'bg-white/5'
      }`}>
        <span className="text-sm text-white">⬛ Чёрные</span>
        <span className={`font-mono font-bold text-lg ${
          isLow(blackTime) ? 'text-red-400 animate-pulse' : 'text-white'
        }`}>
          {formatTime(blackTime)}
        </span>
      </div>
    </div>
  );
}
