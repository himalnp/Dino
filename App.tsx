
import React, { useState, useEffect, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import MathModal from './components/MathModal';
import { GameStatus } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.START);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGodMode, setIsGodMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('dino-high-score');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const handleGameOver = (finalScore: number) => {
    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('dino-high-score', finalScore.toString());
    }
    setStatus(GameStatus.REVIVING);
  };

  const onRevive = (isGGX: boolean = false) => {
    if (isGGX) setIsGodMode(true);
    setStatus(GameStatus.PLAYING);
  };

  const onStart = () => {
    setScore(0);
    setIsGodMode(false);
    setStatus(GameStatus.PLAYING);
  };

  const onFinalDeath = () => {
    setStatus(GameStatus.GAME_OVER);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-900 select-none">
      <GameCanvas 
        status={status} 
        onGameOver={handleGameOver} 
        isGodMode={isGodMode}
        currentScore={score}
        onScoreUpdate={setScore}
      />

      {status === GameStatus.START && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm transition-all">
          <h1 className="text-6xl font-black text-white mb-4 tracking-tighter drop-shadow-2xl">
            DINO <span className="text-purple-500">DIMENSION</span>
          </h1>
          <p className="text-slate-300 text-xl mb-8">Outrun the desert, outsmart the math.</p>
          <button 
            onClick={onStart}
            className="px-12 py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold text-2xl rounded-full transform transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(168,85,247,0.4)]"
          >
            START RUNNING
          </button>
          <div className="mt-12 text-slate-400 flex gap-8">
            <div className="text-center">
              <span className="block text-xs uppercase tracking-widest text-slate-500 mb-1">High Score</span>
              <span className="text-2xl font-mono text-yellow-400">{highScore.toString().padStart(5, '0')}</span>
            </div>
            <div className="text-center">
              <span className="block text-xs uppercase tracking-widest text-slate-500 mb-1">Controls</span>
              <span className="text-sm font-medium">Space: Jump | Down: Duck</span>
            </div>
          </div>
        </div>
      )}

      {status === GameStatus.REVIVING && (
        <MathModal 
          score={score} 
          onRevive={onRevive} 
          onFail={onFinalDeath} 
        />
      )}

      {status === GameStatus.GAME_OVER && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/80 backdrop-blur-md">
          <h2 className="text-7xl font-black text-white mb-2 tracking-tight">GAME OVER</h2>
          <p className="text-red-300 text-2xl mb-10">You've run out of calculations.</p>
          <div className="bg-black/40 p-8 rounded-2xl mb-10 border border-red-800/50">
             <div className="text-center mb-4">
              <span className="block text-xs uppercase tracking-widest text-red-500 mb-1">Your Score</span>
              <span className="text-5xl font-mono text-white">{score.toString().padStart(5, '0')}</span>
            </div>
          </div>
          <button 
            onClick={onStart}
            className="px-10 py-4 bg-white text-black font-bold text-xl rounded-full transform transition-all hover:scale-105 active:scale-95"
          >
            TRY AGAIN
          </button>
        </div>
      )}

      {/* HUD */}
      {(status === GameStatus.PLAYING || status === GameStatus.REVIVING) && (
        <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
          <div className="space-y-1">
             <div className="text-white font-mono text-4xl font-bold tracking-widest drop-shadow-md">
                {score.toString().padStart(5, '0')}
             </div>
             <div className="text-slate-400 text-xs font-mono">HIGH: {highScore.toString().padStart(5, '0')}</div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            {isGodMode && (
              <div className="bg-yellow-500 text-black px-3 py-1 rounded-md text-xs font-black god-mode-glow">
                GOD MODE ACTIVE
              </div>
            )}
            <div className="bg-slate-800/80 rounded-full px-4 py-1 border border-white/10 flex items-center gap-3">
              <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-purple-500 transition-all duration-500" 
                  style={{ width: `${Math.min(100, (score / 15000) * 100)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Difficulty</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
