/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Timer, RefreshCw, Info, Play, ChevronRight, AlertCircle } from 'lucide-react';

// --- Constants ---
const GRID_SIZE = 5;
const INITIAL_TIME = 30;
const INITIAL_DIFF = 15; // Initial HSL lightness difference
const MIN_DIFF = 1; // Minimum difference for extreme difficulty

type GameState = 'START' | 'PLAYING' | 'GAMEOVER';

interface ColorSet {
  base: string;
  target: string;
  targetIndex: number;
  diff: number;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [colorSet, setColorSet] = useState<ColorSet | null>(null);
  const [bestScore, setBestScore] = useState(0);
  const [lastDiff, setLastDiff] = useState(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // --- Helper: Generate Random Color Set ---
  const generateColorSet = useCallback((currentScore: number): ColorSet => {
    // Random Base Color (HSL)
    const h = Math.floor(Math.random() * 360);
    const s = Math.floor(Math.random() * 40) + 40; // 40-80% saturation
    const l = Math.floor(Math.random() * 40) + 30; // 30-70% lightness

    // Calculate difference based on score (difficulty curve)
    // Starts at INITIAL_DIFF and decreases as score increases
    const diff = Math.max(MIN_DIFF, INITIAL_DIFF - Math.floor(currentScore / 3));
    
    const targetIndex = Math.floor(Math.random() * (GRID_SIZE * GRID_SIZE));
    
    // Target lightness (either lighter or darker)
    const direction = l > 50 ? -1 : 1;
    const targetL = l + (direction * diff);

    return {
      base: `hsl(${h}, ${s}%, ${l}%)`,
      target: `hsl(${h}, ${s}%, ${targetL}%)`,
      targetIndex,
      diff
    };
  }, []);

  // --- Game Actions ---
  const startGame = () => {
    setScore(0);
    setTimeLeft(INITIAL_TIME);
    setGameState('PLAYING');
    setColorSet(generateColorSet(0));
  };

  const handleBlockClick = (index: number) => {
    if (gameState !== 'PLAYING' || !colorSet) return;

    if (index === colorSet.targetIndex) {
      // Correct!
      const nextScore = score + 1;
      setScore(nextScore);
      setLastDiff(colorSet.diff);
      setColorSet(generateColorSet(nextScore));
      // Bonus time for correct answer? Maybe 1s
      setTimeLeft(prev => Math.min(INITIAL_TIME, prev + 1.5));
    } else {
      // Wrong! Penalty
      setTimeLeft(prev => Math.max(0, prev - 3));
    }
  };

  const endGame = useCallback(() => {
    setGameState('GAMEOVER');
    if (score > bestScore) setBestScore(score);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [score, bestScore]);

  // --- Timer Effect ---
  useEffect(() => {
    if (gameState === 'PLAYING') {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 0) {
            endGame();
            return 0;
          }
          return prev - 0.1;
        });
      }, 100);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, endGame]);

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#F5F5F0]">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
        <div className="flex flex-col">
          <h1 className="text-xs font-mono uppercase tracking-[0.2em] opacity-50">Art Student Challenge</h1>
          <span className="font-serif italic text-xl">色彩敏感度挑战</span>
        </div>
        
        {gameState === 'PLAYING' && (
          <div className="flex gap-8 items-center">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono uppercase opacity-50">Score</span>
              <span className="text-2xl font-mono tabular-nums">{score}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono uppercase opacity-50">Time</span>
              <span className={`text-2xl font-mono tabular-nums ${timeLeft < 5 ? 'text-red-500 animate-pulse' : ''}`}>
                {timeLeft.toFixed(1)}s
              </span>
            </div>
          </div>
        )}
      </header>

      <main className="pt-32 pb-12 px-6 flex flex-col items-center justify-center min-h-screen">
        <AnimatePresence mode="wait">
          {gameState === 'START' && (
            <motion.div 
              key="start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-md w-full text-center space-y-8"
            >
              <div className="space-y-4">
                <div className="w-20 h-20 bg-[#141414] mx-auto rounded-full flex items-center justify-center text-[#F5F5F0]">
                  <Play size={32} fill="currentColor" />
                </div>
                <h2 className="text-3xl font-serif italic">准备好接受挑战了吗？</h2>
                <p className="text-sm opacity-70 leading-relaxed">
                  在 5x5 的色块网格中，找出那个颜色略有不同的方块。
                  随着得分增加，颜色差异会越来越小。
                  正确点击增加时间，错误点击扣除时间。
                </p>
              </div>

              <button 
                onClick={startGame}
                className="group relative w-full py-4 bg-[#141414] text-[#F5F5F0] rounded-full overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span className="relative z-10 font-mono uppercase tracking-widest flex items-center justify-center gap-2">
                  开始测试 <ChevronRight size={18} />
                </span>
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </button>

              <div className="pt-8 border-t border-[#141414]/10 flex justify-between text-[10px] font-mono uppercase tracking-widest opacity-50">
                <span>Best Score: {bestScore}</span>
                <span>Grid: 5x5</span>
              </div>
            </motion.div>
          )}

          {gameState === 'PLAYING' && colorSet && (
            <motion.div 
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-lg aspect-square"
            >
              <div 
                className="grid gap-2 w-full h-full"
                style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
              >
                {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 0.98 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBlockClick(i)}
                    className="w-full h-full rounded-sm shadow-sm transition-shadow hover:shadow-md"
                    style={{ 
                      backgroundColor: i === colorSet.targetIndex ? colorSet.target : colorSet.base 
                    }}
                  />
                ))}
              </div>
              
              <div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-widest opacity-40">
                <Info size={12} />
                <span>Level {Math.floor(score / 3) + 1} • Diff: {colorSet.diff}%</span>
              </div>
            </motion.div>
          )}

          {gameState === 'GAMEOVER' && (
            <motion.div 
              key="gameover"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md w-full text-center space-y-8"
            >
              <div className="space-y-2">
                <div className="flex justify-center mb-4">
                  <Trophy size={64} className="text-[#141414]" />
                </div>
                <h2 className="text-4xl font-serif italic">测试结束</h2>
                <div className="flex flex-col items-center py-6">
                  <span className="text-[10px] font-mono uppercase opacity-50">Final Score</span>
                  <span className="text-7xl font-mono">{score}</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4 text-left border border-[#141414]/5">
                <h3 className="text-xs font-mono uppercase tracking-widest flex items-center gap-2">
                  <AlertCircle size={14} /> 色彩敏感度分析
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="opacity-60">最高难度等级</span>
                    <span className="font-mono">Level {Math.floor(score / 3) + 1}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="opacity-60">最小辨识差异</span>
                    <span className="font-mono">{lastDiff}% Lightness</span>
                  </div>
                  <div className="pt-2">
                    <div className="h-1.5 w-full bg-[#F5F5F0] rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (score / 30) * 100)}%` }}
                        className="h-full bg-[#141414]"
                      />
                    </div>
                    <p className="text-[10px] mt-2 opacity-40 italic">
                      {score > 25 ? "卓越的色彩直觉，你是天生的艺术家。" : 
                       score > 15 ? "良好的色彩感，继续保持练习。" : 
                       "色彩敏感度尚有提升空间，多观察自然光影。"}
                    </p>
                  </div>
                </div>
              </div>

              <button 
                onClick={startGame}
                className="group relative w-full py-4 bg-[#141414] text-[#F5F5F0] rounded-full overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span className="relative z-10 font-mono uppercase tracking-widest flex items-center justify-center gap-2">
                  再试一次 <RefreshCw size={18} />
                </span>
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Decoration */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 flex justify-between items-end pointer-events-none">
        <div className="text-[10px] font-mono uppercase tracking-widest opacity-20 vertical-text">
          Precision • Perception • Artistry
        </div>
        <div className="text-[10px] font-mono uppercase tracking-widest opacity-20">
          © 2024 Color Lab
        </div>
      </footer>

      <style>{`
        .vertical-text {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
        }
      `}</style>
    </div>
  );
}
