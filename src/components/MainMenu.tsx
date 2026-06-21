import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Map, Calendar, FlaskConical, Play } from 'lucide-react';
import { Button } from './ui/Button';

interface MainMenuProps {
  onStartQuiz: (topic: string, difficulty: string) => void;
  isGenerating: boolean;
  onOpenLeaderboard: () => void;
  onOpenSubmit: () => void;
}

const TOPICS = [
  { id: 'local-culture', label: 'Local Culture', icon: Map },
  { id: 'festivals', label: 'Festivals', icon: Calendar },
  { id: 'stem', label: 'STEM', icon: FlaskConical },
];

export function MainMenu({ onStartQuiz, isGenerating, onOpenLeaderboard, onOpenSubmit }: MainMenuProps) {
  const [customTopic, setCustomTopic] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('local-culture');
  const [difficulty, setDifficulty] = useState<string>('Medium');

  const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

  const handleStart = () => {
    const topicToPlay = selectedTopic === 'custom' ? customTopic : TOPICS.find(t => t.id === selectedTopic)?.label || 'Local Culture';
    if (topicToPlay.trim()) {
      onStartQuiz(topicToPlay, difficulty);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-xl w-full mx-auto dense-card"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-6">
        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">
          Σ
        </div>
        <div>
          <h1 className="m-0 text-xl font-extrabold tracking-tight">SPARK QUIZ PRO</h1>
          <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
            AI POWERED
          </span>
        </div>
      </div>

      <div className="space-y-4 mb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Select Topic</h2>
          <div className="flex bg-slate-100 rounded-lg p-1.5">
            {DIFFICULTIES.map(diff => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`px-3 py-1 text-xs font-bold rounded-md uppercase tracking-wider transition-colors ${
                  difficulty === diff 
                    ? 'bg-white shadow-sm text-indigo-700' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {TOPICS.map((topic) => {
            const isSelected = selectedTopic === topic.id;
            const Icon = topic.icon;
            return (
              <button
                key={topic.id}
                onClick={() => setSelectedTopic(topic.id)}
                className={`flex flex-row items-center justify-start p-4 border-2 rounded-xl transition-all ${isSelected ? 'border-indigo-600 bg-indigo-50 text-indigo-900' : 'border-slate-200 hover:border-indigo-300'}`}
              >
                <Icon className="w-5 h-5 mr-3 opacity-70" />
                <span className="font-semibold">{topic.label}</span>
              </button>
            )
          })}
        </div>

        <div className="pt-2">
          <div 
            onClick={() => setSelectedTopic('custom')}
            className={`border-2 rounded-xl p-4 transition-all cursor-pointer ${selectedTopic === 'custom' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`}
          >
            <label className="block text-xs font-bold text-slate-500 mb-2 cursor-pointer uppercase">
              Custom Topic
            </label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => {
                setCustomTopic(e.target.value);
                setSelectedTopic('custom');
              }}
              placeholder="e.g. Space Exploration"
              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-3">
        <Button 
          size="lg" 
          onClick={handleStart} 
          isLoading={isGenerating}
          disabled={selectedTopic === 'custom' && !customTopic.trim()}
          className="w-full uppercase tracking-wider bg-[var(--accent)] text-white hover:bg-indigo-700"
        >
          {isGenerating ? 'Generating...' : 'Start Adventure'}
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="text-xs uppercase tracking-wider" onClick={onOpenLeaderboard}>
            Global Leaderboard
          </Button>
          <Button variant="outline" className="text-xs uppercase tracking-wider" onClick={onOpenSubmit}>
            Submit Question
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
