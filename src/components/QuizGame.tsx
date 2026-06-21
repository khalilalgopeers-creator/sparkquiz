import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, CheckCircle2, XCircle, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Button } from './ui/Button';
import { Question } from '../services/geminiService';

interface QuizGameProps {
  questions: Question[];
  onFinish: (score: number, maxScore: number, correctCount: number) => void;
}

const TIME_PER_QUESTION = 15; // seconds

export function QuizGame({ questions, onFinish }: QuizGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isRevealing, setIsRevealing] = useState(false);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (isRevealing || selectedAnswer !== null) return;

    if (timeLeft <= 0) {
      handleTimeOut();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isRevealing, selectedAnswer]);

  const handleTimeOut = () => {
    setIsRevealing(true);
    // User ran out of time, so selectedAnswer remains null.
  };

  const handleSelectAnswer = (index: number) => {
    if (isRevealing) return;
    
    setSelectedAnswer(index);
    setIsRevealing(true);

    if (index === currentQuestion.correctAnswerIndex) {
      setScore(s => s + 100 + (timeLeft * 10)); // Base points + time bonus
      setCorrectCount(c => c + 1);
      triggerCorrectEffect();
    } else {
      triggerIncorrectEffect();
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedAnswer(null);
      setIsRevealing(false);
      setTimeLeft(TIME_PER_QUESTION);
    } else {
      onFinish(score, questions.length * 250, correctCount); // Theoretical max score
    }
  };

  const triggerCorrectEffect = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#22C55E', '#4F46E5', '#3B82F6']
    });
  };

  const triggerIncorrectEffect = () => {
    // A small red shake could be added via framer motion state
  };

  if (!currentQuestion) return null;

  return (
    <motion.div 
      key={`question-${currentIndex}`}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      {/* Header Info */}
      <div className="md:col-span-3 dense-card flex-row items-center justify-between py-4 px-6 border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--accent)] rounded-lg flex items-center justify-center text-white font-bold text-xl">
            Σ
          </div>
          <div>
            <h1 className="m-0 text-lg font-extrabold tracking-tight">QUIZ QUEST PRO</h1>
            <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Level {currentIndex + 1} / {questions.length}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="text-right">
            <div className="text-slate-500 font-medium text-xs tracking-wider">CURRENT SCORE</div>
            <div className="text-2xl font-black text-[var(--accent)] leading-none">{score}</div>
          </div>
          <div className="timer-ring">
            {timeLeft}
          </div>
        </div>
      </div>

      {/* Main Content (Question & Options) */}
      <div className="md:col-span-2 dense-card justify-start min-h-[300px]">
        <div className="mb-6">
          <span className="text-[var(--accent)] font-bold text-xs uppercase tracking-wider">
            Active Question
          </span>
          <h3 className="text-2xl my-2 leading-tight font-semibold text-[#1E293B]">
            {currentQuestion.question}
          </h3>
          <div className="progress-bar">
             <motion.div 
               className="progress-fill" 
               initial={{ width: '100%' }}
               animate={{ width: `${(timeLeft / TIME_PER_QUESTION) * 100}%` }}
               transition={{ ease: "linear", duration: 1 }}
             />
          </div>
        </div>

        <div className="flex flex-col">
          {currentQuestion.options.map((option, idx) => {
            let stateClass = 'option-btn';
            
            if (isRevealing) {
              if (idx === currentQuestion.correctAnswerIndex) {
                stateClass += ' correct';
              } else if (idx === selectedAnswer) {
                stateClass += ' incorrect';
              } else {
                stateClass += ' opacity-50 cursor-not-allowed';
              }
            } else if (selectedAnswer === idx) {
              stateClass += ' selected';
            }

            return (
              <button
                key={idx}
                disabled={isRevealing}
                onClick={() => handleSelectAnswer(idx)}
                className={`${stateClass} flex items-center justify-between`}
              >
                <span>{option}</span>
                {isRevealing && idx === currentQuestion.correctAnswerIndex && (
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                )}
                {isRevealing && idx === selectedAnswer && idx !== currentQuestion.correctAnswerIndex && (
                  <XCircle className="w-5 h-5 flex-shrink-0" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="md:col-span-1 flex flex-col gap-4">
        {/* Right Sidebar - Dynamic AI Insight */}
        {isRevealing ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="dense-card ai-glow flex-1 !p-6"
          >
            <h2 className="text-sm font-bold mt-0 text-violet-700 tracking-wider">AI INSIGHTS</h2>
            <p className="text-sm leading-relaxed text-slate-700 mt-3 font-medium">
              "{currentQuestion.funFact}"
            </p>
            <div className="mt-auto bg-violet-50 rounded-xl p-4">
              <Button className="w-full text-sm font-bold uppercase tracking-wider" variant="primary" onClick={handleNext}>
                {currentIndex < questions.length - 1 ? 'NEXT QUESTION' : 'SEE RESULTS'}
              </Button>
            </div>
          </motion.div>
        ) : (
          <div className="dense-card flex-1 items-center justify-center text-center bg-slate-50 opacity-60">
            <h2 className="text-xs font-bold text-slate-400 tracking-wider mb-2">AWAITING SYSTEM</h2>
            <p className="text-xs text-slate-500 px-4">
              Submit your answer to unlock AI analysis and the next objective.
            </p>
          </div>
        )}
      </div>

    </motion.div>
  );
}


