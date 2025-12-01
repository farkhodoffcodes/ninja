import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import UIOverlay from './components/UIOverlay';
import { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('ninja-high-score');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const handleSetHighScore = (newScore: number) => {
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('ninja-high-score', newScore.toString());
    }
  };

  useEffect(() => {
    if (gameState === GameState.GAME_OVER) {
      handleSetHighScore(score);
    }
  }, [gameState, score]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-900 select-none">
      <GameCanvas
        gameState={gameState}
        setGameState={setGameState}
        setScore={setScore}
        setHighScore={handleSetHighScore}
        highScore={highScore}
      />
      <UIOverlay
        gameState={gameState}
        score={score}
        highScore={highScore}
        onStart={() => setGameState(GameState.PLAYING)}
        onRestart={() => setGameState(GameState.PLAYING)}
      />
    </div>
  );
};

export default App;