'use client';

import { motion } from 'framer-motion';
import { Piece as PieceType } from '@/lib/gameLogic';

interface PieceProps {
  piece: PieceType;
  isSelected: boolean;
  onClick: () => void;
}

export default function Piece({ piece, isSelected, onClick }: PieceProps) {
  const isWhite = piece.player === 'white';
  const isKing = piece.type === 'king';

  return (
    <motion.div
      layout
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        w-[80%] h-[80%] rounded-full cursor-pointer relative
        flex items-center justify-center
        shadow-lg transition-all duration-200
        ${isWhite
          ? 'bg-gradient-to-br from-amber-100 to-amber-300 border-2 border-amber-400'
          : 'bg-gradient-to-br from-gray-700 to-gray-900 border-2 border-gray-600'
        }
        ${isSelected ? 'ring-4 ring-yellow-400 ring-opacity-80 shadow-yellow-400/50 shadow-xl' : ''}
      `}
    >
      {isKing && (
        <span className="text-lg md:text-2xl select-none">
          {isWhite ? '♛' : '♕'}
        </span>
      )}
      <div className={`absolute inset-2 rounded-full border ${isWhite ? 'border-amber-200/50' : 'border-gray-500/50'}`} />
    </motion.div>
  );
}
