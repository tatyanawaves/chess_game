'use client';

import { Player } from '@/lib/gameLogic';
import { Difficulty } from '@/lib/ai';

interface GameInfoProps {
  currentPlayer: Player;
  capturedBlack: number;
  capturedWhite: number;
  winner: Player | null;
  gameMode: 'pvp' | 'ai';
  difficulty?: Difficulty;
  onRestart: () => void;
  onBack: () => void;
  moveCount: number;
}

export default function GameInfo({
  currentPlayer,
  capturedBlack,
  capturedWhite,
  winner,
  gameMode,
  difficulty,
  onRestart,
  onBack,
  moveCount,
}: GameInfoProps) {
  return (
    <div className="flex flex-col gap-4 w-full max-w-xs">
      {/* Players */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
        <div className={`flex items-center gap-3 p-2 rounded-lg ${currentPlayer === 'white' && !winner ? 'bg-yellow-400/20 border border-yellow-400/40' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-100 to-amber-300 border-2 border-amber-400 shadow" />
          <div>
            <p className="font-semibold text-white">Белые</p>
            <p className="text-xs text-gray-300">{gameMode === 'ai' ? 'Вы' : 'Игрок 1'}</p>
          </div>
          <span className="ml-auto text-sm text-gray-300">-{capturedBlack}</span>
        </div>

        <div className={`flex items-center gap-3 p-2 rounded-lg mt-2 ${currentPlayer === 'black' && !winner ? 'bg-yellow-400/20 border border-yellow-400/40' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border-2 border-gray-600 shadow" />
          <div>
            <p className="font-semibold text-white">Чёрные</p>
            <p className="text-xs text-gray-300">
              {gameMode === 'ai' ? `ИИ (${difficulty})` : 'Игрок 2'}
            </p>
          </div>
          <span className="ml-auto text-sm text-gray-300">-{capturedWhite}</span>
        </div>
      </div>

      {/* Status */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center">
        {winner ? (
          <div>
            <p className="text-xl font-bold text-yellow-400">🏆 Победа!</p>
            <p className="text-gray-200 mt-1">
              {winner === 'white' ? 'Белые' : 'Чёрные'} выиграли
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-300">Ход {Math.ceil(moveCount / 2 + 1)}</p>
            <p className="text-lg font-semibold text-white">
              Ходят {currentPlayer === 'white' ? 'белые' : 'чёрные'}
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <button
          onClick={onRestart}
          className="w-full py-2 px-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-semibold rounded-lg shadow-lg transition-all"
        >
          Новая игра
        </button>
        <button
          onClick={onBack}
          className="w-full py-2 px-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-lg border border-white/20 transition-all"
        >
          В меню
        </button>
      </div>
    </div>
  );
}
