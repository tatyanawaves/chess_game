'use client';

import { motion } from 'framer-motion';
import { Board as BoardType, Position, Move } from '@/lib/gameLogic';
import Piece from './Piece';

interface BoardProps {
  board: BoardType;
  selectedPiece: Position | null;
  validMoves: Move[];
  highlightedSquares?: Position[];
  onSquareClick: (row: number, col: number) => void;
  flipped?: boolean;
}

export default function Board({ board, selectedPiece, validMoves, highlightedSquares = [], onSquareClick, flipped = false }: BoardProps) {
  const isValidMoveTarget = (row: number, col: number): boolean => {
    return validMoves.some(m => m.to.row === row && m.to.col === col);
  };

  const isHighlighted = (row: number, col: number): boolean => {
    return highlightedSquares.some(p => p.row === row && p.col === col);
  };

  const rows = flipped ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="relative">
      <div className="grid grid-cols-8 grid-rows-8 w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] md:w-[480px] md:h-[480px] lg:w-[560px] lg:h-[560px] rounded-lg overflow-hidden shadow-2xl border-4 border-amber-900/80">
        {rows.map(row =>
          cols.map(col => {
            const isDark = (row + col) % 2 === 1;
            const piece = board[row][col];
            const isSelected = selectedPiece?.row === row && selectedPiece?.col === col;
            const isTarget = isValidMoveTarget(row, col);
            const isHl = isHighlighted(row, col);

            return (
              <div
                key={`${row}-${col}`}
                onClick={() => onSquareClick(row, col)}
                className={`
                  relative flex items-center justify-center
                  ${isDark
                    ? 'bg-emerald-800 hover:bg-emerald-700'
                    : 'bg-amber-100'
                  }
                  ${isHl ? 'bg-blue-400/40' : ''}
                  transition-colors duration-150
                `}
              >
                {isTarget && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`absolute w-[30%] h-[30%] rounded-full ${
                      piece ? 'ring-4 ring-yellow-400/70 bg-transparent w-[80%] h-[80%]' : 'bg-yellow-400/60'
                    }`}
                  />
                )}
                {piece && (
                  <Piece
                    piece={piece}
                    isSelected={isSelected}
                    onClick={() => onSquareClick(row, col)}
                  />
                )}
              </div>
            );
          })
        )}
      </div>
      {/* Coordinates */}
      <div className="absolute -left-6 top-0 h-full flex flex-col justify-around text-xs text-gray-400 font-mono">
        {rows.map(row => <span key={row}>{8 - row}</span>)}
      </div>
      <div className="absolute -bottom-5 left-0 w-full flex justify-around text-xs text-gray-400 font-mono">
        {cols.map(col => <span key={col}>{String.fromCharCode(97 + col)}</span>)}
      </div>
    </div>
  );
}
