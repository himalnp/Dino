
import React, { useState, useEffect } from 'react';
import { MATH_DATABASE } from '../constants';
import { MathQuestion } from '../types';

interface MathModalProps {
  score: number;
  onRevive: (isGGX: boolean) => void;
  onFail: () => void;
}

const MathModal: React.FC<MathModalProps> = ({ score, onRevive, onFail }) => {
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [userInput, setUserInput] = useState('');
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    let difficulty: 'easy' | 'medium' | 'hard' = 'easy';
    if (score >= 10000) difficulty = 'hard';
    else if (score >= 5000) difficulty = 'medium';

    const pool = MATH_DATABASE.filter(q => q.difficulty === difficulty);
    const selected = pool[Math.floor(Math.random() * pool.length)];
    setQuestion(selected);
  }, [score]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question) return;

    if (userInput.toUpperCase() === 'GGX') {
      onRevive(true);
      return;
    }

    if (userInput === question.answer) {
      onRevive(false);
    } else {
      setError(true);
      setAttempts(prev => prev + 1);
      setUserInput('');
      if (attempts >= 2) {
        // After 3 failed attempts, total game over
        onFail();
      }
    }
  };

  if (!question) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center z-50 p-4">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" />
      
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-800 to-slate-900 rounded-3xl p-8 border border-white/10 shadow-2xl overflow-hidden">
        {/* Animated Background Element */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        
        <div className="text-center mb-8">
          <div className="inline-block px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-bold uppercase tracking-widest mb-4">
            Revival Challenge
          </div>
          <h3 className="text-3xl font-black text-white mb-2 italic">CALCULATE TO SURVIVE</h3>
          <p className="text-slate-400 text-sm">Solve this to resume your journey.</p>
        </div>

        <div className="bg-black/40 rounded-2xl p-8 mb-6 border border-white/5 flex items-center justify-center">
          <span className="text-4xl font-mono font-bold text-white tracking-wider">
            {question.question} = ?
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            autoFocus
            type="text"
            value={userInput}
            onChange={(e) => {
              setUserInput(e.target.value);
              setError(false);
            }}
            placeholder="Type answer..."
            className={`w-full bg-slate-950 border-2 rounded-xl px-6 py-4 text-2xl font-mono text-center transition-all outline-none ${
              error ? 'border-red-500 text-red-400 animate-shake' : 'border-white/10 text-white focus:border-purple-500'
            }`}
          />
          
          <button 
            type="submit"
            className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white font-black text-xl rounded-xl shadow-lg transform transition-all active:scale-95"
          >
            CONFIRM CALCULATION
          </button>
        </form>

        <div className="mt-8 flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
           <span>Attempts: {attempts}/3</span>
           <button onClick={onFail} className="hover:text-red-400 transition-colors">Give Up</button>
        </div>

        {error && (
          <p className="absolute bottom-4 left-0 right-0 text-center text-red-400 text-xs font-bold animate-bounce">
            INCORRECT CALCULATION! TRY AGAIN.
          </p>
        )}
      </div>
    </div>
  );
};

export default MathModal;
