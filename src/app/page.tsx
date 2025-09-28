'use client';

import { useEffect, useRef } from 'react';
import GameManager from './game/GameManager';

export default function AkainuGamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameManagerRef = useRef<GameManager | null>(null);

  useEffect(() => {
    if (canvasRef.current && !gameManagerRef.current) {
      // 게임 매니저 초기화
      gameManagerRef.current = new GameManager(canvasRef.current);
      gameManagerRef.current.initialize();
    }

    // 컴포넌트 언마운트 시 게임 정리
    return () => {
      if (gameManagerRef.current) {
        gameManagerRef.current.cleanup();
      }
    };
  }, []);

  return (
    <div className="min-h-screen retro-container flex flex-col items-center justify-center p-4 game-container retro-scanlines">
      {/* 레트로 게임 제목 */}
      <div className="text-center mb-8">
        <div className="mb-4">
          <div className="retro-title text-2xl md:text-4xl mb-2">
            ╔══════════════════════════════════════╗
          </div>
          <div className="retro-title text-3xl md:text-5xl font-bold mb-2">
            ║    🚀 GALAGA STYLE GAME 🚀    ║
          </div>
          <div className="retro-title text-2xl md:text-4xl mb-4">
            ╚══════════════════════════════════════╝
          </div>
        </div>
        <h1 className="retro-title text-2xl md:text-3xl font-bold mb-3">
          AKAINU DODGER
        </h1>
        <p className="retro-subtitle text-sm md:text-lg">
          {'>>> PILOT LUFFY - DESTROY AKAINU <<<'}
        </p>
        <div className="retro-text text-xs md:text-sm mt-2">
          [ SURVIVE 3 LEVELS - BECOME PIRATE KING ]
        </div>
      </div>

      {/* 레트로 게임 캔버스 */}
      <div className="relative mb-6">
        {/* 스크린 베젤 */}
        <div className="retro-ui-panel p-3 rounded-lg">
          <canvas
            ref={canvasRef}
            className="retro-canvas rounded"
            width={800}
            height={600}
            style={{
              maxWidth: '90vw',
              maxHeight: '55vh',
              width: 'auto',
              height: 'auto',
              imageRendering: 'pixelated'
            }}
          />
        </div>
        
        {/* 레트로 모바일 컨트롤 */}
        <div className="md:hidden absolute -bottom-24 left-0 right-0 flex justify-between px-2">
          <div className="flex gap-2">
            <button
              id="mobile-left"
              className="retro-button py-3 px-4 text-lg font-bold touch-button"
            >
              ◄
            </button>
            <button
              id="mobile-right"
              className="retro-button py-3 px-4 text-lg font-bold touch-button"
            >
              ►
            </button>
          </div>
          <button
            id="mobile-shoot"
            className="retro-button py-3 px-6 text-sm font-bold touch-button"
            style={{
              background: 'linear-gradient(45deg, #800000, #FF0000)',
              borderColor: '#FF0000',
              boxShadow: '0 0 5px #FF0000, inset 0 0 5px rgba(255, 0, 0, 0.2)'
            }}
          >
            ● FIRE ●
          </button>
        </div>
      </div>

      {/* 레트로 조작 안내 */}
      <div className="mt-4 text-center">
        <div className="retro-ui-panel p-4 rounded-lg max-w-md mx-auto">
          <div className="retro-text text-xs mb-2">
            ┌─────────── CONTROLS ───────────┐
          </div>
          <div className="hidden md:block">
            <div className="retro-text text-xs space-y-1">
              <div>│ ◄► ARROW KEYS : MOVE SHIP  │</div>
              <div>│ [SPACE] : FIRE LASER       │</div>
            </div>
          </div>
          <div className="md:hidden">
            <div className="retro-text text-xs space-y-1">
              <div>│ ◄► BUTTONS : MOVE SHIP     │</div>
              <div>│ FIRE BUTTON : SHOOT        │</div>
            </div>
          </div>
          <div className="retro-text text-xs mt-2">
            └────────────────────────────────┘
          </div>
          
          {/* 레트로 스코어 보드 */}
          <div className="mt-4 retro-text text-xs">
            <div className="flex justify-between">
              <span>HIGH SCORE</span>
              <span className="retro-score">999999</span>
            </div>
            <div className="flex justify-between mt-1">
              <span>CREDITS</span>
              <span className="retro-score">∞</span>
            </div>
          </div>
          
          {/* 깜빡이는 시작 메시지 */}
          <div className="retro-warning text-xs mt-4 animate-pulse">
            {'>>> PRESS SPACE TO START <<<'}
          </div>
        </div>
      </div>
    </div>
  );
}