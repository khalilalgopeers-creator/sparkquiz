import React, { useState, useEffect } from 'react';
import { MainMenu } from './components/MainMenu';
import { QuizGame } from './components/QuizGame';
import { ResultScreen } from './components/ResultScreen';
import { Leaderboard } from './components/Leaderboard';
import { SubmitQuestion } from './components/SubmitQuestion';
import { generateQuestions, Question } from './services/geminiService';

export default function App() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'results' | 'leaderboard' | 'submit'>('menu');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTopic, setCurrentTopic] = useState('');
  
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(0);

  // Initialize local stats
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('sparkQuizStats');
    return saved ? JSON.parse(saved) : { highScore: 0, totalQuizzes: 0, totalCorrect: 0, perfectFestivals: 0 };
  });

  useEffect(() => {
    localStorage.setItem('sparkQuizStats', JSON.stringify(stats));
  }, [stats]);

  const handleStartQuiz = async (topic: string, difficulty: string) => {
    setIsGenerating(true);
    setCurrentTopic(topic);
    try {
      // Pull in user submitted questions if they match the topic (basic simulation)
      const cached = JSON.parse(localStorage.getItem('sparkQuizCustomQuestions') || '[]') as Question[];
      let generated = await generateQuestions(topic, difficulty, Math.max(1, 5 - cached.length));
      
      const mixedQuestions = [...cached, ...generated].slice(0, 5); // Take max 5
      
      setQuestions(mixedQuestions);
      setGameState('playing');
    } catch (e) {
      console.error(e);
      alert("Oops! Something went wrong while generating the quiz. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFinishQuiz = (finalScore: number, finalMaxScore: number, correctCount: number) => {
    setScore(finalScore);
    setMaxScore(finalMaxScore);
    
    // Update local stats and achievements
    const isPerfect = finalScore > 0 && correctCount === questions.length;
    const isFestival = currentTopic.toLowerCase().includes('festival');

    setStats(prev => ({
      ...prev,
      highScore: Math.max(prev.highScore, finalScore),
      totalQuizzes: prev.totalQuizzes + 1,
      totalCorrect: prev.totalCorrect + correctCount,
      perfectFestivals: prev.perfectFestivals + (isPerfect && isFestival ? 1 : 0)
    }));

    setGameState('results');
  };

  const handlePlayAgain = () => {
    setGameState('menu');
    setQuestions([]);
    setScore(0);
    setMaxScore(0);
    setCurrentTopic('');
  };

  return (
    <div className="min-h-screen py-12 px-4 flex items-center justify-center">
      {gameState === 'menu' && (
        <MainMenu 
          onStartQuiz={handleStartQuiz} 
          isGenerating={isGenerating} 
          onOpenLeaderboard={() => setGameState('leaderboard')}
          onOpenSubmit={() => setGameState('submit')}
        />
      )}
      
      {gameState === 'playing' && questions.length > 0 && (
        <QuizGame questions={questions} onFinish={handleFinishQuiz} />
      )}

      {gameState === 'results' && (
        <ResultScreen score={score} maxScore={maxScore} onPlayAgain={handlePlayAgain} />
      )}

      {gameState === 'leaderboard' && (
        <Leaderboard stats={stats} onBack={() => setGameState('menu')} />
      )}

      {gameState === 'submit' && (
        <SubmitQuestion onBack={() => setGameState('menu')} />
      )}
    </div>
  );
}


