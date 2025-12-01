import React from 'react';
import { GameState } from '../types';

interface UIOverlayProps {
  gameState: GameState;
  score: number;
  highScore: number;
  onStart: () => void;
  onRestart: () => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ gameState, score, highScore, onStart, onRestart }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      {/* HUD */}
      <div className="flex justify-between items-start">
        <div className="text-white drop-shadow-md">
          <h2 className="text-3xl font-bold italic tracking-wider text-yellow-400">SCORE</h2>
          <p className="text-5xl font-black">{score}</p>
        </div>
        <div className="text-right text-white drop-shadow-md opacity-80">
          <h3 className="text-xl font-bold">BEST</h3>
          <p className="text-3xl font-bold">{highScore}</p>
        </div>
      </div>

      {/* Menus */}
      {gameState === GameState.MENU && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 pointer-events-auto backdrop-blur-sm">
          <div className="text-center animate-bounce-slow">
            <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-green-400 to-blue-600 drop-shadow-[0_5px_5px_rgba(0,0,0,0.5)] mb-8 transform -rotate-3">
              NINJA SLICER
            </h1>
            <button
              onClick={onStart}
              className="px-12 py-6 bg-gradient-to-r from-red-500 to-orange-500 rounded-full text-white text-3xl font-bold shadow-lg hover:scale-105 active:scale-95 transition-transform border-4 border-white ring-4 ring-orange-500/30"
            >
              PLAY GAME
            </button>
            <p className="mt-8 text-gray-300 text-lg">Swipe to slice fruits. Avoid bombs!</p>
          </div>
        </div>
      )}

      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-900/80 pointer-events-auto backdrop-blur-md">
          <div className="text-center">
            <h2 className="text-6xl font-black text-white mb-2 drop-shadow-lg">GAME OVER</h2>
            <div className="text-2xl text-red-200 mb-8 font-mono">
                FINAL SCORE: <span className="text-white font-bold">{score}</span>
            </div>
            <button
              onClick={onRestart}
              className="px-10 py-4 bg-white text-red-600 rounded-full text-2xl font-bold shadow-xl hover:bg-gray-100 transition-colors"
            >
              TRY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UIOverlay;