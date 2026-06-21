import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw } from 'lucide-react';
import { Button } from './ui/Button';

interface ResultScreenProps {
  score: number;
  maxScore: number;
  onPlayAgain: () => void;
}

export function ResultScreen({ score, maxScore, onPlayAgain }: ResultScreenProps) {
  
  useEffect(() => {
    // Huge confetti blast on finish
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#22C55E', '#4F46E5', '#3B82F6']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#22C55E', '#4F46E5', '#3B82F6']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  const percentage = Math.round((score / maxScore) * 100) || 0;
  
  let message = "Good effort!";
  let emoji = "💡";
  
  if (percentage >= 80) {
    message = "Spectacular!";
    emoji = "🏆";
  } else if (percentage >= 50) {
    message = "Great Job!";
    emoji = "🔥";
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md w-full mx-auto dense-card text-center !p-10 border-2"
    >
      <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
        {emoji}
      </div>

      <h1 className="text-3xl font-extrabold text-[#1E293B] mb-2">{message}</h1>
      <p className="text-sm text-slate-500 mb-8 font-medium">Session Complete</p>

      <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 mb-8 text-left">
        <div className="flex justify-between items-center mb-4">
          <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">Final Score</span>
          <span className="text-[var(--accent)] font-black text-2xl">{score}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">Accuracy</span>
          <span className="text-slate-800 font-bold text-lg">{percentage}%</span>
        </div>
      </div>

      <Button size="lg" onClick={onPlayAgain} className="w-full uppercase tracking-wider font-bold">
        <RotateCcw className="w-5 h-5 mr-3" />
        New Session
      </Button>
    </motion.div>
  );
}

