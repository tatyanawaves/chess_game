'use client';

import { motion } from 'framer-motion';

interface PlayerStatsProps {
  name: string;
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  winStreak: number;
  bestWinStreak: number;
  rating: number;
  onChangeName: () => void;
  onViewHistory: () => void;
}

export default function PlayerStats({
  name,
  gamesPlayed,
  gamesWon,
  gamesLost,
  winStreak,
  bestWinStreak,
  rating,
  onChangeName,
  onViewHistory,
}: PlayerStatsProps) {
  const winRate = gamesPlayed > 0 ? Math.round((gamesWon / gamesPlayed) * 100) : 0;

  const getRankTitle = (r: number) => {
    if (r >= 1800) return { title: 'Гроссмейстер', color: 'text-yellow-400' };
    if (r >= 1500) return { title: 'Мастер', color: 'text-purple-400' };
    if (r >= 1200) return { title: 'Эксперт', color: 'text-blue-400' };
    if (r >= 900) return { title: 'Любитель', color: 'text-green-400' };
    return { title: 'Новичок', color: 'text-gray-400' };
  };

  const rank = getRankTitle(rating);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-md rounded-xl p-5 border border-white/20 w-full max-w-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-bold text-lg">{name || 'Игрок'}</h3>
          <p className={`text-sm font-medium ${rank.color}`}>{rank.title} • {rating} ELO</p>
        </div>
        <button
          onClick={onChangeName}
          className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1 rounded border border-white/10 hover:border-white/30"
        >
          ✏️
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-white">{gamesPlayed}</p>
          <p className="text-xs text-gray-400">Игр</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-400">{gamesWon}</p>
          <p className="text-xs text-gray-400">Побед</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-red-400">{gamesLost}</p>
          <p className="text-xs text-gray-400">Поражений</p>
        </div>
      </div>

      {gamesPlayed > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Винрейт</span>
            <span>{winRate}%</span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${winRate}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
            />
          </div>
        </div>
      )}

      <div className="flex justify-between text-xs text-gray-400 mb-3">
        <span>🔥 Серия побед: {winStreak}</span>
        <span>🏅 Лучшая: {bestWinStreak}</span>
      </div>

      <button
        onClick={onViewHistory}
        className="w-full py-2 text-sm bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg border border-white/10 transition-all"
      >
        📋 История партий
      </button>
    </motion.div>
  );
}
