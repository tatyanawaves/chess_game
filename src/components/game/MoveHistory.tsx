'use client';

import { Move } from '@/lib/gameLogic';
import { useRef, useEffect } from 'react';

interface MoveHistoryProps {
  moves: { move: Move; player: 'white' | 'black' }[];
}

function posToNotation(row: number, col: number): string {
  return `${String.fromCharCode(97 + col)}${8 - row}`;
}

function moveToNotation(move: Move, captured?: boolean): string {
  const from = posToNotation(move.from.row, move.from.col);
  const to = posToNotation(move.to.row, move.to.col);
  const sep = captured ? 'x' : '-';
  return `${from}${sep}${to}`;
}

export default function MoveHistory({ moves }: MoveHistoryProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moves.length]);

  if (moves.length === 0) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
        <h3 className="text-white font-semibold text-sm mb-2">История ходов</h3>
        <p className="text-gray-400 text-xs">Пока нет ходов</p>
      </div>
    );
  }

  const pairs: { num: number; white?: string; black?: string }[] = [];
  for (let i = 0; i < moves.length; i++) {
    const entry = moves[i];
    const notation = moveToNotation(entry.move, !!(entry.move.captured && entry.move.captured.length > 0));
    if (entry.player === 'white') {
      pairs.push({ num: pairs.length + 1, white: notation });
    } else {
      if (pairs.length > 0 && !pairs[pairs.length - 1].black) {
        pairs[pairs.length - 1].black = notation;
      } else {
        pairs.push({ num: pairs.length + 1, black: notation });
      }
    }
  }

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
      <h3 className="text-white font-semibold text-sm mb-2">История ходов</h3>
      <div ref={scrollRef} className="max-h-32 overflow-y-auto space-y-0.5">
        {pairs.map((pair, i) => (
          <div key={i} className="flex text-xs font-mono">
            <span className="text-gray-500 w-6">{pair.num}.</span>
            <span className="text-amber-300 w-14">{pair.white || ''}</span>
            <span className="text-gray-300 w-14">{pair.black || ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
