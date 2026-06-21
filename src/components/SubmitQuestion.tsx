import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/Button';
import { reviewUserQuestion } from '../services/geminiService';
import { Clock, Send, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface SubmitQuestionProps {
  onBack: () => void;
}

export function SubmitQuestion({ onBack }: SubmitQuestionProps) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctIdx, setCorrectIdx] = useState(0);
  const [category, setCategory] = useState('Local Culture');
  const [funFact, setFunFact] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ approved: boolean; feedback: string } | null>(null);

  const isValid = question.trim() && options.every(o => o.trim()) && funFact.trim();

  const handleOptionChange = (idx: number, val: string) => {
    const newOptions = [...options];
    newOptions[idx] = val;
    setOptions(newOptions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setIsSubmitting(true);
    setResult(null);

    const review = await reviewUserQuestion(question, options, correctIdx, category, funFact);
    setResult(review);

    // If approved, we could save it to local storage to weave into future quizzes
    if (review.approved) {
      const stored = JSON.parse(localStorage.getItem('sparkQuizCustomQuestions') || '[]');
      stored.push({ question, options, correctAnswerIndex: correctIdx, funFact, category });
      localStorage.setItem('sparkQuizCustomQuestions', JSON.stringify(stored));
    }

    setIsSubmitting(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl w-full mx-auto dense-card"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-6">
        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">
          Σ
        </div>
        <div>
          <h1 className="m-0 text-xl font-extrabold tracking-tight">COMMUNITY POOL</h1>
          <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
            AI Moderated
          </span>
        </div>
        <Button size="sm" variant="outline" className="ml-auto" onClick={onBack}>BACK TO MENU</Button>
      </div>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.form 
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit} 
            className="space-y-6"
          >
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Category</label>
              <select 
                value={category} 
                onChange={e => setCategory(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
              >
                <option>Local Culture</option>
                <option>Festivals</option>
                <option>STEM</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">The Question</label>
              <input 
                value={question} 
                onChange={e => setQuestion(e.target.value)}
                placeholder="What is the traditional Japanese art of folding paper?"
                className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Options (Select Correct Answer)</label>
              <div className="space-y-3">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex gap-3 items-center">
                    <input 
                      type="radio" 
                      name="correct" 
                      className="w-5 h-5 accent-indigo-600"
                      checked={correctIdx === idx} 
                      onChange={() => setCorrectIdx(idx)}
                    />
                    <input 
                      value={opt} 
                      onChange={e => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      className="flex-1 px-4 py-2 bg-white border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Fun Fact</label>
              <input 
                value={funFact} 
                onChange={e => setFunFact(e.target.value)}
                placeholder="Origami comes from ori meaning 'folding', and kami meaning 'paper'."
                className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full mt-4" 
              disabled={!isValid || isSubmitting} 
              isLoading={isSubmitting}
            >
              {isSubmitting ? 'AI Is Reviewing...' : 'Submit to AI Vanguard'}
            </Button>
          </motion.form>
        ) : (
          <motion.div 
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center p-8 text-center space-y-6"
          >
            {result.approved ? (
              <>
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 border-none">Approved!</h2>
                  <p className="text-slate-600 mt-2">Your question passed AI moderation and has been added to the local pool.</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center">
                  <ShieldAlert className="w-10 h-10" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 border-none">Rejected</h2>
                  <p className="text-slate-600 mt-2 max-w-md mx-auto">{result.feedback}</p>
                </div>
              </>
            )}
            
            <div className="flex gap-4 w-full mt-8">
              <Button variant="outline" className="flex-1" onClick={() => setResult(null)}>Submit Another</Button>
              <Button variant="primary" className="flex-1" onClick={onBack}>Return to Menu</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
