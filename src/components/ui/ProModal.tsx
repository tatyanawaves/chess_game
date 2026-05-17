'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProModal({ isOpen, onClose }: ProModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Overlay */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-md rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-8 shadow-2xl"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Title */}
            <h2 className="text-2xl font-bold text-white text-center mb-2">
              Шашки Pro ✨
            </h2>

            {/* Subtitle */}
            <p className="text-white/70 text-center mb-6">
              Разблокируй полный потенциал
            </p>

            {/* Features list */}
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-3 text-white/90">
                <span className="text-lg">🎨</span>
                <span>Эксклюзивные скины для шашек</span>
              </li>
              <li className="flex items-center gap-3 text-white/90">
                <span className="text-lg">📊</span>
                <span>Расширенная аналитика партий</span>
              </li>
              <li className="flex items-center gap-3 text-white/90">
                <span className="text-lg">🏆</span>
                <span>Доступ к турнирам</span>
              </li>
              <li className="flex items-center gap-3 text-white/90">
                <span className="text-lg">🤖</span>
                <span>ИИ уровня &ldquo;Гроссмейстер&rdquo;</span>
              </li>
              <li className="flex items-center gap-3 text-white/90">
                <span className="text-lg">💬</span>
                <span>Чат в мультиплеере</span>
              </li>
              <li className="flex items-center gap-3 text-white/90">
                <span className="text-lg">🎯</span>
                <span>Персональный тренировочный план</span>
              </li>
            </ul>

            {/* Price */}
            <div className="text-center mb-6">
              <span className="text-white/50 line-through text-sm mr-2">
                599 ₸/мес
              </span>
              <span className="text-white text-2xl font-bold">299 ₸/мес</span>
            </div>

            {/* CTA Button */}
            <button className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold text-lg shadow-lg hover:from-green-400 hover:to-emerald-500 transition-all duration-200 hover:shadow-green-500/25 hover:shadow-xl active:scale-95">
              Попробовать бесплатно — 7 дней
            </button>

            {/* Secondary text */}
            <p className="text-white/50 text-xs text-center mt-4">
              Отменить подписку можно в любое время
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
