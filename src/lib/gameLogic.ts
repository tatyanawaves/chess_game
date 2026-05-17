export type Player = 'black' | 'white';
export type PieceType = 'man' | 'king';

export interface Piece {
  player: Player;
  type: PieceType;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  captured?: Position[];
  promoted?: boolean;
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  currentPlayer: Player;
  selectedPiece: Position | null;
  validMoves: Move[];
  moveHistory: Move[];
  capturedBlack: number;
  capturedWhite: number;
  winner: Player | null;
  isDraw: boolean;
}

export function createInitialBoard(): Board {
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { player: 'black', type: 'man' };
      }
    }
  }

  for (let row = 5; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { player: 'white', type: 'man' };
      }
    }
  }

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentPlayer: 'white',
    selectedPiece: null,
    validMoves: [],
    moveHistory: [],
    capturedBlack: 0,
    capturedWhite: 0,
    winner: null,
    isDraw: false,
  };
}

function isValidPosition(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function getSimpleMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const directions = getDirections(piece);

  for (const [dr, dc] of directions) {
    if (piece.type === 'king') {
      let r = pos.row + dr;
      let c = pos.col + dc;
      while (isValidPosition(r, c) && !board[r][c]) {
        moves.push({ from: pos, to: { row: r, col: c } });
        r += dr;
        c += dc;
      }
    } else {
      const newRow = pos.row + dr;
      const newCol = pos.col + dc;
      if (isValidPosition(newRow, newCol) && !board[newRow][newCol]) {
        const promoted = shouldPromote({ row: newRow, col: newCol }, piece.player);
        moves.push({ from: pos, to: { row: newRow, col: newCol }, promoted });
      }
    }
  }

  return moves;
}

function getDirections(piece: Piece): number[][] {
  if (piece.type === 'king') {
    return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  }
  if (piece.player === 'white') {
    return [[-1, -1], [-1, 1]];
  }
  return [[1, -1], [1, 1]];
}

function shouldPromote(pos: Position, player: Player): boolean {
  return (player === 'white' && pos.row === 0) || (player === 'black' && pos.row === 7);
}

function getCaptureMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const allCaptures: Move[] = [];
  findCaptureSequences(board, pos, piece, [], pos, allCaptures);
  return allCaptures;
}

function findCaptureSequences(
  board: Board,
  pos: Position,
  piece: Piece,
  captured: Position[],
  origin: Position,
  results: Move[]
): void {
  const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  let foundCapture = false;

  for (const [dr, dc] of directions) {
    if (piece.type === 'king') {
      let r = pos.row + dr;
      let c = pos.col + dc;
      while (isValidPosition(r, c) && !board[r][c]) {
        r += dr;
        c += dc;
      }
      if (isValidPosition(r, c) && board[r][c] && board[r][c]!.player !== piece.player) {
        const capturedPos = { row: r, col: c };
        if (captured.some(cp => cp.row === r && cp.col === c)) continue;
        let landR = r + dr;
        let landC = c + dc;
        while (isValidPosition(landR, landC) && !board[landR][landC]) {
          foundCapture = true;
          const newCaptured = [...captured, capturedPos];
          const newBoard = cloneBoard(board);
          newBoard[pos.row][pos.col] = null;
          newBoard[r][c] = null;
          newBoard[landR][landC] = piece;
          findCaptureSequences(
            newBoard,
            { row: landR, col: landC },
            piece,
            newCaptured,
            origin,
            results
          );
          landR += dr;
          landC += dc;
        }
      }
    } else {
      const midRow = pos.row + dr;
      const midCol = pos.col + dc;
      const landRow = pos.row + 2 * dr;
      const landCol = pos.col + 2 * dc;

      if (!isValidPosition(landRow, landCol)) continue;
      if (!board[midRow][midCol]) continue;
      if (board[midRow][midCol]!.player === piece.player) continue;
      if (board[landRow][landCol]) continue;

      const capturedPos = { row: midRow, col: midCol };
      if (captured.some(cp => cp.row === midRow && cp.col === midCol)) continue;

      foundCapture = true;
      const newCaptured = [...captured, capturedPos];
      const newBoard = cloneBoard(board);
      newBoard[pos.row][pos.col] = null;
      newBoard[midRow][midCol] = null;

      const promoted = shouldPromote({ row: landRow, col: landCol }, piece.player);
      const newPiece = promoted ? { ...piece, type: 'king' as PieceType } : piece;
      newBoard[landRow][landCol] = newPiece;

      findCaptureSequences(
        newBoard,
        { row: landRow, col: landCol },
        newPiece,
        newCaptured,
        origin,
        results
      );
    }
  }

  if (!foundCapture && captured.length > 0) {
    const promoted = shouldPromote(pos, piece.player);
    results.push({
      from: origin,
      to: pos,
      captured,
      promoted,
    });
  }
}

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

export function getValidMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];

  const captures = getCaptureMoves(board, pos, piece);
  if (captures.length > 0) {
    const maxCaptures = Math.max(...captures.map(m => m.captured?.length || 0));
    return captures.filter(m => (m.captured?.length || 0) === maxCaptures);
  }

  return getSimpleMoves(board, pos, piece);
}

export function getAllMovesForPlayer(board: Board, player: Player): { pos: Position; moves: Move[] }[] {
  const allMoves: { pos: Position; moves: Move[] }[] = [];
  let hasCaptures = false;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.player === player) {
        const captures = getCaptureMoves(board, { row, col }, piece);
        if (captures.length > 0) {
          hasCaptures = true;
          allMoves.push({ pos: { row, col }, moves: captures });
        }
      }
    }
  }

  if (hasCaptures) {
    const maxLen = Math.max(...allMoves.flatMap(m => m.moves.map(mv => mv.captured?.length || 0)));
    return allMoves
      .map(m => ({ pos: m.pos, moves: m.moves.filter(mv => (mv.captured?.length || 0) === maxLen) }))
      .filter(m => m.moves.length > 0);
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.player === player) {
        const moves = getSimpleMoves(board, { row, col }, piece);
        if (moves.length > 0) {
          allMoves.push({ pos: { row, col }, moves });
        }
      }
    }
  }

  return allMoves;
}

export function applyMove(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);
  const piece = newBoard[move.from.row][move.from.col];
  if (!piece) return newBoard;

  newBoard[move.from.row][move.from.col] = null;

  if (move.captured) {
    for (const cap of move.captured) {
      newBoard[cap.row][cap.col] = null;
    }
  }

  if (move.promoted || shouldPromote(move.to, piece.player)) {
    newBoard[move.to.row][move.to.col] = { player: piece.player, type: 'king' };
  } else {
    newBoard[move.to.row][move.to.col] = piece;
  }

  return newBoard;
}

export function checkWinner(board: Board, currentPlayer: Player): Player | null {
  const opponent: Player = currentPlayer === 'white' ? 'black' : 'white';
  const opponentMoves = getAllMovesForPlayer(board, opponent);
  if (opponentMoves.length === 0) {
    return currentPlayer;
  }
  return null;
}

export function countPieces(board: Board): { black: number; white: number } {
  let black = 0;
  let white = 0;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (board[row][col]?.player === 'black') black++;
      if (board[row][col]?.player === 'white') white++;
    }
  }
  return { black, white };
}
