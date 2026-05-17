'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Game from '@/components/game/Game';
import { Difficulty } from '@/lib/ai';
import { useTheme } from '@/lib/ThemeContext';
import { getProfile, saveProfile, getGameHistory, clearHistory, PlayerProfile } from '@/lib/storage';
import PlayerStats from '@/components/ui/PlayerStats';
import GameHistoryModal from '@/components/ui/GameHistoryModal';
import ProModal from '@/components/ui/ProModal';

type Screen = 'menu' | 'game' | 'difficulty';
type GameMode = 'pvp' | 'ai';

export default function Home() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [gameMode, setGameMode] = useState<GameMode>('ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [timeLimit, setTimeLimit] = useState<number>(0);
  const { theme, toggleTheme } = useTheme();

  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showPro, setShowPro] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [nameInput, setNameInput] = useState('');

  useEffect(() => {
    setProfile(getProfile());
  }, []);

  const handlePlayAI = () => {
    setGameMode('ai');
    setTimeLimit(0);
    setScreen('difficulty');
  };

  const handlePlayPVP = () => {
    setGameMode('pvp');
    setTimeLimit(0);
    setScreen('game');
  };

  const handleBlitz = () => {
    setGameMode('pvp');
    setTimeLimit(180);
    setScreen('game');
  };

  const handleSelectDifficulty = (d: Difficulty) => {
    setDifficulty(d);
    setScreen('game');
  };

  const handleBack = () => {
    setProfile(getProfile());
    setScreen('menu');
  };

  const handleSaveName = () => {
    if (profile && nameInput.trim()) {
      const updated = { ...profile, name: nameInput.trim() };
      saveProfile(updated);
      setProfile(updated);
    }
    setShowNameInput(false);
  };

  const handleClearHistory = () => {
    clearHistory();
    setShowHistory(false);
  };

  const isDark = theme === 'dark';

  return (
    <main className={`min-h-screen flex items-center justify-center overflow-hidden transition-colors duration-300 ${
      isDark
        ? 'bg-gradient-to-br from-gray-900 via-emerald-950 to-gray-900'
        : 'bg-gradient-to-br from-amber-50 via-emerald-50 to-amber-50'
    }`}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-1/4 -left-20 w-96 h-96 rounded-full blur-3xl ${isDark ? 'bg-emerald-500/10' : 'bg-emerald-300/20'}`} />
        <div className={`absolute bottom-1/4 -right-20 w-96 h-96 rounded-full blur-3xl ${isDark ? 'bg-amber-500/10' : 'bg-amber-300/20'}`} />
      </div>

      {/* Top bar */}
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        <button
          onClick={() => setShowPro(true)}
          className="px-3 py-1.5 bg-gradient-to-r from-yellow-500 to-amber-500 text-white text-sm font-bold rounded-full shadow-lg hover:shadow-amber-400/40 transition-all hover:scale-105"
        >
          ✨ Pro
        </button>
        <button
          onClick={toggleTheme}
          className={`p-2.5 rounded-full transition-all shadow-lg ${
            isDark
              ? 'bg-white/10 hover:bg-white/20 text-yellow-300 border border-white/20'
              : 'bg-gray-800/10 hover:bg-gray-800/20 text-gray-700 border border-gray-300'
          }`}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {screen === 'menu' && (
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center gap-6 z-10 px-4 w-full max-w-lg"
          >
            <div className="text-center">
              <motion.h1
                className={`text-5xl md:text-7xl font-bold bg-clip-text text-transparent ${
                  isDark
                    ? 'bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200'
                    : 'bg-gradient-to-r from-emerald-700 via-emerald-500 to-emerald-700'
                }`}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', bounce: 0.4 }}
              >
                Шашки
              </motion.h1>
              <p className={`mt-1 text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Стратегическая настольная игра</p>
            </div>

            <motion.div
              className="grid grid-cols-4 w-28 h-28 rounded-lg overflow-hidden shadow-2xl border-2 border-amber-900/60 opacity-60"
              initial={{ rotate: -5 }}
              animate={{ rotate: 5 }}
              transition={{ repeat: Infinity, repeatType: 'reverse', duration: 3 }}
            >
              {Array(16).fill(null).map((_, i) => (
                <div key={i} className={`${(Math.floor(i / 4) + i % 4) % 2 === 1 ? 'bg-emerald-800' : 'bg-amber-100'}`}>
                  {(Math.floor(i / 4) + i % 4) % 2 === 1 && i < 6 && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-[60%] h-[60%] rounded-full bg-gray-800 border border-gray-600" />
                    </div>
                  )}
                  {(Math.floor(i / 4) + i % 4) % 2 === 1 && i > 9 && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-[60%] h-[60%] rounded-full bg-amber-200 border border-amber-400" />
                    </div>
                  )}
                </div>
              ))}
            </motion.div>

            <div className="flex flex-col gap-3 w-72">
              <button
                onClick={handlePlayAI}
                className="w-full py-4 px-6 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-emerald-500/30 transition-all hover:shadow-emerald-400/40 hover:scale-[1.02] active:scale-[0.98]"
              >
                🤖 Играть против ИИ
              </button>
              <button
                onClick={handlePlayPVP}
                className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-blue-500/30 transition-all hover:shadow-blue-400/40 hover:scale-[1.02] active:scale-[0.98]"
              >
                👥 Игра вдвоём
              </button>
              <button
                onClick={handleBlitz}
                className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-bold text-lg rounded-xl shadow-lg shadow-orange-500/30 transition-all hover:shadow-orange-400/40 hover:scale-[1.02] active:scale-[0.98]"
              >
                ⚡ Блиц-дуэль (3 мин)
              </button>
              <button
                disabled
                className="w-full py-3 px-6 bg-white/5 text-gray-500 font-bold rounded-xl border border-white/10 cursor-not-allowed"
              >
                🌐 Мультиплеер (скоро)
              </button>
            </div>

            {/* Player Stats */}
            {profile && (
              <PlayerStats
                name={profile.name}
                gamesPlayed={profile.gamesPlayed}
                gamesWon={profile.gamesWon}
                gamesLost={profile.gamesLost}
                winStreak={profile.winStreak}
                bestWinStreak={profile.bestWinStreak}
                rating={profile.rating}
                onChangeName={() => {
                  setNameInput(profile.name);
                  setShowNameInput(true);
                }}
                onViewHistory={() => setShowHistory(true)}
              />
            )}

            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>v1.0 • Шашки Pro</p>
          </motion.div>
        )}

        {screen === 'difficulty' && (
          <motion.div
            key="difficulty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center gap-6 z-10 px-4"
          >
            <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Уровень сложности</h2>
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Выберите силу ИИ-противника</p>

            <div className="flex flex-col gap-3 w-72">
              {([
                { key: 'easy', label: 'Новичок', emoji: '🌱', desc: 'Для обучения' },
                { key: 'medium', label: 'Любитель', emoji: '♟️', desc: 'Средний уровень' },
                { key: 'hard', label: 'Эксперт', emoji: '🧠', desc: 'Сильный противник' },
                { key: 'expert', label: 'Мастер', emoji: '👑', desc: 'Максимальная сложность' },
              ] as const).map(({ key, label, emoji, desc }) => (
                <motion.button
                  key={key}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectDifficulty(key)}
                  className={`w-full py-3 px-5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                      : 'bg-white/80 hover:bg-white text-gray-800 border-gray-200 shadow-sm'
                  }`}
                >
                  <span className="text-2xl">{emoji}</span>
                  <div>
                    <p className="font-semibold">{label}</p>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{desc}</p>
                  </div>
                </motion.button>
              ))}
            </div>

            <button
              onClick={handleBack}
              className={`transition-colors mt-2 ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}
            >
              ← Назад
            </button>
          </motion.div>
        )}

        {screen === 'game' && (
          <motion.div
            key="game"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="z-10 w-full flex justify-center"
          >
            <Game mode={gameMode} difficulty={difficulty} onBack={handleBack} timeLimit={timeLimit} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Name input modal */}
      <AnimatePresence>
        {showNameInput && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowNameInput(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()}
              className="bg-gray-900/95 backdrop-blur-md rounded-2xl p-6 border border-white/20 w-full max-w-xs"
            >
              <h3 className="text-white font-bold mb-3">Ваше имя</h3>
              <input
                type="text"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 outline-none focus:border-emerald-400 transition-colors"
                placeholder="Введите имя..."
                autoFocus
                maxLength={20}
              />
              <button
                onClick={handleSaveName}
                className="w-full mt-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-lg transition-all"
              >
                Сохранить
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <GameHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        games={getGameHistory()}
        onClear={handleClearHistory}
      />

      <ProModal isOpen={showPro} onClose={() => setShowPro(false)} />
    </main>
  );
}
