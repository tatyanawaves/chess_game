'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GameState,
  createInitialGameState,
  getValidMoves,
  getAllMovesForPlayer,
  applyMove,
  checkWinner,
  Position,
  Move,
  Board as BoardType,
  Player,
} from '@/lib/gameLogic';
import { Difficulty, getAIMove, analyzeGame, MoveAnalysis } from '@/lib/ai';
import { soundManager } from '@/lib/sounds';
import { addGameRecord, getProfile, saveProfile } from '@/lib/storage';
import Board from './Board';
import GameInfo from './GameInfo';
import MoveHistory from './MoveHistory';
import GameTimer from './GameTimer';

interface GameProps {
  mode: 'pvp' | 'ai';
  difficulty?: Difficulty;
  onBack: () => void;
  timeLimit?: number;
}

interface HistoryEntry {
  board: BoardType;
  move: Move;
  player: Player;
}

export default function Game({ mode, difficulty = 'medium', onBack, timeLimit = 0 }: GameProps) {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysis, setAnalysis] = useState<MoveAnalysis[]>([]);
  const [showHints, setShowHints] = useState(false);
  const [hintMoves, setHintMoves] = useState<Position[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [displayMoves, setDisplayMoves] = useState<{ move: Move; player: Player }[]>([]);
  const [gameStartTime] = useState(() => Date.now());
  const [gameSaved, setGameSaved] = useState(false);

  const handleSquareClick = useCallback((row: number, col: number) => {
    if (gameState.winner) return;
    if (mode === 'ai' && gameState.currentPlayer === 'black') return;
    if (isAIThinking) return;

    const { board, selectedPiece, currentPlayer } = gameState;
    const clickedPiece = board[row][col];

    if (selectedPiece) {
      const validMoves = getValidMoves(board, selectedPiece);
      const move = validMoves.find(m => m.to.row === row && m.to.col === col);

      if (move) {
        executeMove(move, selectedPiece);
        return;
      }

      if (clickedPiece && clickedPiece.player === currentPlayer) {
        const allPlayerMoves = getAllMovesForPlayer(board, currentPlayer);
        const hasCaptures = allPlayerMoves.some(m => m.moves.some(mv => mv.captured && mv.captured.length > 0));
        const pieceMoves = getValidMoves(board, { row, col });

        if (hasCaptures && !pieceMoves.some(m => m.captured && m.captured.length > 0)) {
          soundManager.error();
          return;
        }

        soundManager.select();
        setGameState(prev => ({
          ...prev,
          selectedPiece: { row, col },
          validMoves: pieceMoves,
        }));
        return;
      }

      setGameState(prev => ({ ...prev, selectedPiece: null, validMoves: [] }));
    } else {
      if (clickedPiece && clickedPiece.player === currentPlayer) {
        const allPlayerMoves = getAllMovesForPlayer(board, currentPlayer);
        const hasCaptures = allPlayerMoves.some(m => m.moves.some(mv => mv.captured && mv.captured.length > 0));
        const pieceMoves = getValidMoves(board, { row, col });

        if (hasCaptures && !pieceMoves.some(m => m.captured && m.captured.length > 0)) {
          soundManager.error();
          return;
        }

        if (pieceMoves.length > 0) {
          soundManager.select();
          setGameState(prev => ({
            ...prev,
            selectedPiece: { row, col },
            validMoves: pieceMoves,
          }));
        }
      }
    }
  }, [gameState, mode, isAIThinking]);

  const executeMove = useCallback((move: Move, from: Position) => {
    const fullMove = { ...move, from };

    setGameState(prev => {
      const newBoard = applyMove(prev.board, fullMove);
      const nextPlayer: Player = prev.currentPlayer === 'white' ? 'black' : 'white';
      const winner = checkWinner(newBoard, prev.currentPlayer);

      const capturedCount = move.captured?.length || 0;
      const newCapturedBlack = prev.capturedBlack + (prev.currentPlayer === 'white' ? capturedCount : 0);
      const newCapturedWhite = prev.capturedWhite + (prev.currentPlayer === 'black' ? capturedCount : 0);

      return {
        ...prev,
        board: newBoard,
        currentPlayer: winner ? prev.currentPlayer : nextPlayer,
        selectedPiece: null,
        validMoves: [],
        moveHistory: [...prev.moveHistory, fullMove],
        capturedBlack: newCapturedBlack,
        capturedWhite: newCapturedWhite,
        winner,
      };
    });

    setHistory(h => [...h, { board: gameState.board, move: fullMove, player: gameState.currentPlayer }]);
    setDisplayMoves(dm => [...dm, { move: fullMove, player: gameState.currentPlayer }]);

    const capturedCount = move.captured?.length || 0;
    if (capturedCount > 0) {
      soundManager.capture();
    } else if (move.promoted) {
      soundManager.promote();
    } else {
      soundManager.move();
    }

    setHintMoves([]);
  }, [gameState.board, gameState.currentPlayer]);

  const saveGameResult = useCallback((winner: Player) => {
    if (gameSaved) return;
    setGameSaved(true);

    const duration = Math.round((Date.now() - gameStartTime) / 1000);
    const isPlayerWin = winner === 'white';
    const opponent = mode === 'ai' ? `ИИ (${difficulty})` : 'Игрок 2';

    addGameRecord({
      opponent,
      result: isPlayerWin ? 'win' : 'loss',
      moves: displayMoves.length,
      duration,
      playerColor: 'white',
    });

    const profile = getProfile();
    profile.gamesPlayed++;
    if (isPlayerWin) {
      profile.gamesWon++;
      profile.winStreak++;
      if (profile.winStreak > profile.bestWinStreak) {
        profile.bestWinStreak = profile.winStreak;
      }
      profile.rating += mode === 'ai' ? (difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : difficulty === 'hard' ? 35 : 50) : 15;
    } else {
      profile.gamesLost++;
      profile.winStreak = 0;
      profile.rating = Math.max(100, profile.rating - 15);
    }
    saveProfile(profile);
  }, [gameSaved, gameStartTime, mode, difficulty, displayMoves.length]);

  useEffect(() => {
    if (gameState.winner) {
      soundManager.win();
      saveGameResult(gameState.winner);
    }
  }, [gameState.winner, saveGameResult]);

  useEffect(() => {
    if (mode === 'ai' && gameState.currentPlayer === 'black' && !gameState.winner) {
      setIsAIThinking(true);
      const timer = setTimeout(() => {
        const result = getAIMove(gameState.board, 'black', difficulty);
        if (result) {
          executeMove(result.move, result.from);
        }
        setIsAIThinking(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [gameState.currentPlayer, gameState.winner, mode, difficulty, gameState.board, executeMove]);

  const handleRestart = () => {
    setGameState(createInitialGameState());
    setHistory([]);
    setDisplayMoves([]);
    setShowAnalysis(false);
    setAnalysis([]);
    setHintMoves([]);
    setGameSaved(false);
  };

  const handleShowHints = () => {
    if (showHints) {
      setHintMoves([]);
      setShowHints(false);
      return;
    }
    const allMoves = getAllMovesForPlayer(gameState.board, gameState.currentPlayer);
    const positions = allMoves.map(m => m.pos);
    setHintMoves(positions);
    setShowHints(true);
  };

  const handleAnalyze = () => {
    if (history.length === 0) return;
    const result = analyzeGame(history);
    setAnalysis(result);
    setShowAnalysis(true);
  };

  const handleToggleSound = () => {
    const enabled = soundManager.toggle();
    setSoundEnabled(enabled);
  };

  const handleTimeout = useCallback((player: Player) => {
    const winner: Player = player === 'white' ? 'black' : 'white';
    setGameState(prev => ({ ...prev, winner }));
  }, []);

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-10 p-4 w-full">
      <div className="flex flex-col items-center gap-4">
        {isAIThinking && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 py-2 bg-blue-500/20 border border-blue-400/40 rounded-lg text-blue-300 text-sm"
          >
            🤔 ИИ думает...
          </motion.div>
        )}

        {timeLimit > 0 && (
          <div className="w-full max-w-[320px] sm:max-w-[400px] md:max-w-[480px] lg:max-w-[560px]">
            <GameTimer
              currentPlayer={gameState.currentPlayer}
              isRunning={!gameState.winner && displayMoves.length > 0}
              initialTime={timeLimit}
              onTimeout={handleTimeout}
            />
          </div>
        )}

        <Board
          board={gameState.board}
          selectedPiece={gameState.selectedPiece}
          validMoves={gameState.validMoves}
          highlightedSquares={hintMoves}
          onSquareClick={handleSquareClick}
        />

        <div className="flex gap-2 flex-wrap justify-center">
          <button
            onClick={handleToggleSound}
            className="px-3 py-1.5 text-sm bg-white/10 text-white hover:bg-white/20 border border-white/20 rounded-lg transition-all"
          >
            {soundEnabled ? '🔊' : '🔇'} Звук
          </button>
          {mode === 'ai' && !gameState.winner && (
            <button
              onClick={handleShowHints}
              className={`px-3 py-1.5 text-sm rounded-lg transition-all ${
                showHints
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              }`}
            >
              💡 Подсказки
            </button>
          )}
          {gameState.winner && history.length > 0 && (
            <button
              onClick={handleAnalyze}
              className="px-3 py-1.5 text-sm bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg border border-purple-400/40 transition-all"
            >
              🧠 Анализ партии
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <GameInfo
          currentPlayer={gameState.currentPlayer}
          capturedBlack={gameState.capturedBlack}
          capturedWhite={gameState.capturedWhite}
          winner={gameState.winner}
          gameMode={mode}
          difficulty={difficulty}
          onRestart={handleRestart}
          onBack={onBack}
          moveCount={gameState.moveHistory.length}
        />

        <MoveHistory moves={displayMoves} />

        <AnimatePresence>
          {showAnalysis && analysis.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 max-h-60 overflow-y-auto"
            >
              <h3 className="text-white font-bold mb-2">🧠 AI Coach</h3>
              {analysis.map((a, i) => (
                <div key={i} className={`text-xs p-2 mb-1 rounded ${
                  a.comment.includes('Отличн') ? 'bg-green-500/20 text-green-300' :
                  a.comment.includes('Хорош') ? 'bg-blue-500/20 text-blue-300' :
                  a.comment.includes('Неточ') ? 'bg-yellow-500/20 text-yellow-300' :
                  'bg-red-500/20 text-red-300'
                }`}>
                  <span className="font-mono">#{i + 1}</span> {a.comment}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
