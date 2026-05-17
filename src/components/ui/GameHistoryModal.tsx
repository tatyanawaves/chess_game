'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface GameRecord {
  id: string;
  date: string;
  opponent: string;
  result: 'win' | 'loss' | 'draw';
  moves: number;
  duration: number;
  playerColor: 'white' | 'black';
}

interface GameHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  games: GameRecord[];
  onClear: () => void;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function GameHistoryModal({ isOpen, onClose, games, onClear }: GameHistoryModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={e => e.stopPropagation()}
            className="bg-gray-900/95 backdrop-blur-md rounded-2xl p-6 border border-white/20 w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">📋 История партий</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-white text-xl transition-colors">✕</button>
            </div>

            {games.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Ещё нет сыгранных партий</p>
            ) : (
              <>
                <div className="overflow-y-auto flex-1 space-y-2 pr-1">
                  {games.slice().reverse().map(game => (
                    <div
                      key={game.id}
                      className={`p-3 rounded-lg border ${
                        game.result === 'win'
                          ? 'bg-green-500/10 border-green-500/30'
                          : game.result === 'loss'
                          ? 'bg-red-500/10 border-red-500/30'
                          : 'bg-gray-500/10 border-gray-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">
                            {game.result === 'win' ? '🏆' : game.result === 'loss' ? '😔' : '🤝'}
                          </span>
                          <div>
                            <p className="text-white text-sm font-medium">
                              vs {game.opponent}
                            </p>
                            <p className="text-gray-400 text-xs">{formatDate(game.date)}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-bold ${
                            game.result === 'win' ? 'text-green-400' :
                            game.result === 'loss' ? 'text-red-400' : 'text-gray-400'
                          }`}>
                            {game.result === 'win' ? 'Победа' : game.result === 'loss' ? 'Поражение' : 'Ничья'}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {game.moves} ходов • {formatDuration(game.duration)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={onClear}
                  className="mt-4 w-full py-2 text-sm text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg border border-red-500/20 transition-all"
                >
                  Очистить историю
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
