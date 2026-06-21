import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/Button';
import { Trophy, Medal, Star, Target, CheckCircle } from 'lucide-react';

interface LeaderboardProps {
  onBack: () => void;
  stats: {
    highScore: number;
    totalQuizzes: number;
    totalCorrect: number;
    perfectFestivals: number;
  };
}

export function Leaderboard({ onBack, stats }: LeaderboardProps) {
  const [globalScores, setGlobalScores] = useState<{name: string; score: number;}[]>([]);

  useEffect(() => {
    // Generate some simulated stable global scores based on standard thresholds to make the user feel part of a global environment
    const fakeGlobals = [
      { name: 'Elena Rossi', score: 24200 },
      { name: 'Hiro Shi', score: 21500 },
      { name: 'Aisha N.', score: 18900 },
      { name: 'Marcus D.', score: 15400 },
      { name: 'Emma W.', score: 11200 },
      { name: 'Liam P.', score: 9500 },
      { name: 'Sofia M.', score: 8200 },
      { name: 'Raj K.', score: 5400 },
      { name: 'You', score: stats.highScore }, 
      { name: 'Sam J.', score: 3200 }
    ].sort((a, b) => b.score - a.score).slice(0, 10);
    
    setGlobalScores(fakeGlobals);
  }, [stats.highScore]);

  const achievements = [
    { title: "First Steps", desc: "First Quiz Completed", unlocked: stats.totalQuizzes >= 1, icon: Target },
    { title: "Knowledge Seeker", desc: "100 Correct Answers", unlocked: stats.totalCorrect >= 100, icon: Star },
    { title: "Festival Master", desc: "Perfect Score on a Festival Quiz", unlocked: stats.perfectFestivals >= 1, icon: Medal },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 gap-4"
    >
      <div className="md:col-span-2 flex items-center justify-between dense-card !py-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--accent)] rounded-lg flex items-center justify-center text-white font-bold text-xl">
            Σ
          </div>
          <h1 className="m-0 text-xl font-extrabold tracking-tight">GLOBAL STATS & PROGRESS</h1>
        </div>
        <Button size="sm" variant="outline" onClick={onBack}>BACK TO MENU</Button>
      </div>

      <div className="dense-card">
        <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest my-0">Global Top 10</h2>
        </div>
        
        <div className="space-y-1">
          {globalScores.map((g, idx) => (
            <div 
              key={`${g.name}-${idx}`} 
              className={`flex justify-between items-center p-3 rounded-lg text-sm transition-colors ${
                g.name === 'You' ? 'bg-[var(--accent)] text-white font-bold shadow-md' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`w-6 text-center font-bold ${g.name === 'You' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {idx + 1}.
                </span>
                <span>{g.name}</span>
              </div>
              <span className="font-black">{g.score.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="dense-card flex-1">
          <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
            <CheckCircle className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest my-0">Achievements</h2>
          </div>
          
          <div className="space-y-3">
            {achievements.map((ach) => {
              const Icon = ach.icon;
              return (
                <div key={ach.title} className={`flex items-start gap-4 p-4 rounded-xl border-2 ${ach.unlocked ? 'border-emerald-200 bg-emerald-50' : 'border-slate-100 bg-slate-50 opacity-60'}`}>
                  <div className={`p-2 rounded-lg ${ach.unlocked ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-400'}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-sm ${ach.unlocked ? 'text-emerald-900' : 'text-slate-500'}`}>{ach.title}</h3>
                    <p className={`text-xs mt-1 ${ach.unlocked ? 'text-emerald-700' : 'text-slate-400'}`}>{ach.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dense-card bg-indigo-900 text-white !border-indigo-800 text-center">
            <h3 className="text-indigo-300 font-bold text-xs uppercase tracking-widest mb-1">Personal Best</h3>
            <div className="text-4xl font-black">{stats.highScore.toLocaleString()}</div>
        </div>
      </div>

    </motion.div>
  );
}
