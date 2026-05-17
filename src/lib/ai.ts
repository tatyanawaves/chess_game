import { Board, Move, Player, getAllMovesForPlayer, applyMove, countPieces } from './gameLogic';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

const DEPTH_MAP: Record<Difficulty, number> = {
  easy: 2,
  medium: 4,
  hard: 6,
  expert: 8,
};

function evaluateBoard(board: Board, aiPlayer: Player): number {
  let score = 0;
  const opponent: Player = aiPlayer === 'white' ? 'black' : 'white';

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece) continue;

      const isAI = piece.player === aiPlayer;
      const multiplier = isAI ? 1 : -1;

      let value = piece.type === 'king' ? 5 : 3;

      if (piece.type === 'man') {
        const progress = piece.player === 'white' ? (7 - row) : row;
        value += progress * 0.1;
      }

      if (col === 0 || col === 7) value += 0.5;
      if (row === 0 || row === 7) value += 0.3;

      if (piece.type === 'man') {
        const center = Math.abs(3.5 - col);
        value += (3.5 - center) * 0.1;
      }

      score += value * multiplier;
    }
  }

  const aiMoves = getAllMovesForPlayer(board, aiPlayer);
  const oppMoves = getAllMovesForPlayer(board, opponent);

  if (oppMoves.length === 0) return 1000;
  if (aiMoves.length === 0) return -1000;

  score += (aiMoves.length - oppMoves.length) * 0.1;

  return score;
}

function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  currentPlayer: Player
): number {
  if (depth === 0) {
    return evaluateBoard(board, aiPlayer);
  }

  const moves = getAllMovesForPlayer(board, currentPlayer);
  if (moves.length === 0) {
    return currentPlayer === aiPlayer ? -1000 : 1000;
  }

  const nextPlayer: Player = currentPlayer === 'white' ? 'black' : 'white';

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const { moves: pieceMoves } of moves) {
      for (const move of pieceMoves) {
        const newBoard = applyMove(board, move);
        const eval_ = minimax(newBoard, depth - 1, alpha, beta, false, aiPlayer, nextPlayer);
        maxEval = Math.max(maxEval, eval_);
        alpha = Math.max(alpha, eval_);
        if (beta <= alpha) break;
      }
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const { moves: pieceMoves } of moves) {
      for (const move of pieceMoves) {
        const newBoard = applyMove(board, move);
        const eval_ = minimax(newBoard, depth - 1, alpha, beta, true, aiPlayer, nextPlayer);
        minEval = Math.min(minEval, eval_);
        beta = Math.min(beta, eval_);
        if (beta <= alpha) break;
      }
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function getAIMove(board: Board, aiPlayer: Player, difficulty: Difficulty): { from: { row: number; col: number }; move: Move } | null {
  const allMoves = getAllMovesForPlayer(board, aiPlayer);
  if (allMoves.length === 0) return null;

  const depth = DEPTH_MAP[difficulty];

  if (difficulty === 'easy' && Math.random() < 0.3) {
    const randomPiece = allMoves[Math.floor(Math.random() * allMoves.length)];
    const randomMove = randomPiece.moves[Math.floor(Math.random() * randomPiece.moves.length)];
    return { from: randomPiece.pos, move: randomMove };
  }

  let bestMove: { from: { row: number; col: number }; move: Move } | null = null;
  let bestScore = -Infinity;
  const nextPlayer: Player = aiPlayer === 'white' ? 'black' : 'white';

  for (const { pos, moves } of allMoves) {
    for (const move of moves) {
      const newBoard = applyMove(board, move);
      const score = minimax(newBoard, depth - 1, -Infinity, Infinity, false, aiPlayer, nextPlayer);
      if (score > bestScore) {
        bestScore = score;
        bestMove = { from: pos, move };
      }
    }
  }

  return bestMove;
}

export interface MoveAnalysis {
  move: Move;
  evaluation: number;
  bestAlternative?: Move;
  bestAlternativeEval?: number;
  comment: string;
}

export function analyzeGame(moveHistory: { board: Board; move: Move; player: Player }[]): MoveAnalysis[] {
  const analyses: MoveAnalysis[] = [];

  for (const { board, move, player } of moveHistory) {
    const allMoves = getAllMovesForPlayer(board, player);
    const nextPlayer: Player = player === 'white' ? 'black' : 'white';

    const moveBoard = applyMove(board, move);
    const moveEval = minimax(moveBoard, 4, -Infinity, Infinity, false, player, nextPlayer);

    let bestMove: Move | null = null;
    let bestEval = -Infinity;

    for (const { moves } of allMoves) {
      for (const m of moves) {
        const newBoard = applyMove(board, m);
        const eval_ = minimax(newBoard, 4, -Infinity, Infinity, false, player, nextPlayer);
        if (eval_ > bestEval) {
          bestEval = eval_;
          bestMove = m;
        }
      }
    }

    let comment = '';
    const diff = bestEval - moveEval;

    if (diff < 0.5) {
      comment = 'Отличный ход!';
    } else if (diff < 2) {
      comment = 'Хороший ход, но был вариант чуть лучше.';
    } else if (diff < 5) {
      comment = 'Неточность. Был значительно лучший ход.';
    } else {
      comment = 'Ошибка! Этот ход сильно ухудшил позицию.';
    }

    if (move.captured && move.captured.length > 0) {
      if (bestMove && bestMove.captured && bestMove.captured.length > move.captured.length) {
        comment = `Можно было взять ${bestMove.captured.length} шашек вместо ${move.captured.length}!`;
      }
    }

    analyses.push({
      move,
      evaluation: moveEval,
      bestAlternative: diff > 0.5 && bestMove ? bestMove : undefined,
      bestAlternativeEval: diff > 0.5 ? bestEval : undefined,
      comment,
    });
  }

  return analyses;
}
