import { GameState } from './GameManager';

/**
 * 게임 UI 정보 인터페이스
 */
export interface GameUIInfo {
  level: number;
  score: number;
  remainingTime: number;
  remainingBullets: number;
  maxBullets: number;
}

/**
 * 게임의 UI 요소들(점수, 시간, 상태 메시지 등)을 관리하고 렌더링하는 클래스
 */
export default class UIManager {
  private ctx: CanvasRenderingContext2D;
  private canvasWidth: number;
  private canvasHeight: number;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.canvasWidth = ctx.canvas.width;
    this.canvasHeight = ctx.canvas.height;
  }

  /**
   * 게임 상태에 따른 UI를 렌더링합니다
   */
  public render(gameState: GameState, uiInfo: GameUIInfo): void {
    // 캔버스 크기 업데이트
    this.canvasWidth = this.ctx.canvas.width;
    this.canvasHeight = this.ctx.canvas.height;

    switch (gameState) {
      case GameState.PLAYING:
        this.renderGameUI(uiInfo);
        break;
      case GameState.LEVEL_COMPLETE:
        this.renderGameUI(uiInfo);
        this.renderLevelComplete(uiInfo.level);
        break;
      case GameState.GAME_OVER:
        this.renderGameUI(uiInfo);
        this.renderGameOver(uiInfo.score);
        break;
      case GameState.GAME_CLEAR:
        this.renderGameUI(uiInfo);
        this.renderGameClear(uiInfo.score);
        break;
      case GameState.MENU:
        this.renderMenu();
        break;
    }
  }

  /**
   * 게임 플레이 중 UI 렌더링 (80년대 갤러그 스타일)
   */
  private renderGameUI(uiInfo: GameUIInfo): void {
    // 레트로 UI 패널 배경
    this.ctx.fillStyle = 'rgba(0, 0, 50, 0.9)';
    this.ctx.fillRect(0, 0, this.canvasWidth, 80);
    
    // 상단 테두리
    this.ctx.strokeStyle = '#00FFFF';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(0, 0, this.canvasWidth, 80);

    // 레트로 폰트 스타일 설정
    this.ctx.font = 'bold 14px monospace';
    this.ctx.textAlign = 'left';

    const padding = 15;
    let yPosition = 25;

    // 레벨 표시 (갤러그 스타일)
    this.ctx.fillStyle = '#FFFF00';
    this.ctx.fillText(`STAGE ${uiInfo.level}`, padding, yPosition);

    // 점수 표시 (오른쪽 정렬)
    this.ctx.textAlign = 'right';
    this.ctx.fillStyle = '#00FF00';
    const scoreText = String(uiInfo.score).padStart(6, '0');
    this.ctx.fillText(`SCORE ${scoreText}`, this.canvasWidth - padding, yPosition);

    // 두 번째 줄
    yPosition = 50;
    this.ctx.textAlign = 'left';

    // 시간 표시
    this.ctx.fillStyle = '#FF00FF';
    const timeText = `TIME ${Math.ceil(uiInfo.remainingTime).toString().padStart(2, '0')}`;
    this.ctx.fillText(timeText, padding, yPosition);

    // 총알 잔량 표시 (중앙)
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#00FFFF';
    const bulletText = `AMMO ${uiInfo.remainingBullets}`;
    this.ctx.fillText(bulletText, this.canvasWidth / 2, yPosition);

    // 생명 표시 (오른쪽)
    this.ctx.textAlign = 'right';
    this.ctx.fillStyle = '#FF0000';
    this.ctx.fillText('LIFE ●', this.canvasWidth - padding, yPosition);

    // 하단 상태 바들
    this.renderRetroGauges(uiInfo);
  }

  /**
   * 레트로 스타일 게이지들 렌더링
   */
  private renderRetroGauges(uiInfo: GameUIInfo): void {
    const gaugeY = 65;
    const gaugeHeight = 8;
    
    // 시간 게이지 (전체 너비)
    const timeGaugeWidth = this.canvasWidth - 30;
    const timeRatio = uiInfo.remainingTime / 30;
    
    // 시간 게이지 배경
    this.ctx.fillStyle = '#333333';
    this.ctx.fillRect(15, gaugeY, timeGaugeWidth, gaugeHeight);
    
    // 시간 게이지 내용
    if (timeRatio > 0.5) {
      this.ctx.fillStyle = '#00FF00';
    } else if (timeRatio > 0.2) {
      this.ctx.fillStyle = '#FFFF00';
    } else {
      this.ctx.fillStyle = '#FF0000';
    }
    this.ctx.fillRect(15, gaugeY, timeGaugeWidth * timeRatio, gaugeHeight);
    
    // 시간 게이지 테두리
    this.ctx.strokeStyle = '#00FFFF';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(15, gaugeY, timeGaugeWidth, gaugeHeight);
  }

  /**
   * 총알 게이지 바 렌더링 (레거시 지원용)
   */
  private renderBulletGauge(_uiInfo: GameUIInfo, _x: number, _y: number): void {
    // 이 메서드는 레거시 지원용으로 유지하지만 사용하지 않음
  }

  /**
   * 시간 게이지 바 렌더링
   */
  private renderTimeGauge(uiInfo: GameUIInfo, x: number, y: number): void {
    const gaugeWidth = this.canvasWidth - 20;
    const gaugeHeight = 6;
    const timeRatio = uiInfo.remainingTime / 30; // 30초 기준

    // 게이지 배경
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    this.ctx.fillRect(x, y, gaugeWidth, gaugeHeight);

    // 게이지 내용 (시간에 따라 색상 변경)
    if (timeRatio > 0.5) {
      this.ctx.fillStyle = '#00FF00'; // 초록색
    } else if (timeRatio > 0.2) {
      this.ctx.fillStyle = '#FFFF00'; // 노란색
    } else {
      this.ctx.fillStyle = '#FF0000'; // 빨간색
    }
    
    this.ctx.fillRect(x, y, gaugeWidth * timeRatio, gaugeHeight);
  }

  /**
   * 레벨 완료 메시지 렌더링
   */
  private renderLevelComplete(level: number): void {
    this.renderOverlay('rgba(0, 100, 0, 0.8)');
    
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(
      `레벨 ${level} 완료!`, 
      this.canvasWidth / 2, 
      this.canvasHeight / 2 - 60
    );

    this.ctx.fillStyle = '#FFFF00';
    this.ctx.font = 'bold 32px Arial';
    this.ctx.fillText(
      '🎉 레벨 클리어 보너스 +100점! 🎉', 
      this.canvasWidth / 2, 
      this.canvasHeight / 2 - 10
    );

    if (level < 3) {
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.font = '24px Arial';
      this.ctx.fillText(
        `다음 레벨 ${level + 1}을 준비하세요...`, 
        this.canvasWidth / 2, 
        this.canvasHeight / 2 + 40
      );
    } else {
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.font = '24px Arial';
      this.ctx.fillText(
        '모든 레벨을 완료했습니다!', 
        this.canvasWidth / 2, 
        this.canvasHeight / 2 + 40
      );
    }
  }

  /**
   * 게임 오버 메시지 렌더링 (갤러그 스타일)
   */
  private renderGameOver(finalScore: number): void {
    this.renderOverlay('rgba(50, 0, 0, 0.9)');
    
    // 레트로 게임 오버 박스
    const boxWidth = 400;
    const boxHeight = 200;
    const boxX = (this.canvasWidth - boxWidth) / 2;
    const boxY = (this.canvasHeight - boxHeight) / 2;
    
    // 박스 배경
    this.ctx.fillStyle = '#000033';
    this.ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    
    // 박스 테두리
    this.ctx.strokeStyle = '#FF0000';
    this.ctx.lineWidth = 3;
    this.ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
    
    // 게임 오버 텍스트
    this.ctx.font = 'bold 36px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#FF0000';
    this.ctx.fillText('GAME OVER', this.canvasWidth / 2, boxY + 60);
    
    // 점수 표시
    this.ctx.font = 'bold 20px monospace';
    this.ctx.fillStyle = '#FFFF00';
    this.ctx.fillText(`FINAL SCORE: ${finalScore.toString().padStart(6, '0')}`, 
      this.canvasWidth / 2, boxY + 100);
    
    // 재시작 안내
    this.ctx.font = '16px monospace';
    this.ctx.fillStyle = '#00FFFF';
    this.ctx.fillText('PRESS F5 TO RESTART', this.canvasWidth / 2, boxY + 140);
    
    // 깜빡이는 효과
    const blink = Math.sin(Date.now() * 0.005) > 0;
    if (blink) {
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.fillText('>>> INSERT COIN <<<', this.canvasWidth / 2, boxY + 170);
    }
  }

  /**
   * 게임 클리어 메시지 렌더링 (갤러그 승리 스타일)
   */
  private renderGameClear(finalScore: number): void {
    this.renderOverlay('rgba(0, 50, 0, 0.9)');
    
    // 승리 박스
    const boxWidth = 500;
    const boxHeight = 300;
    const boxX = (this.canvasWidth - boxWidth) / 2;
    const boxY = (this.canvasHeight - boxHeight) / 2;
    
    // 박스 배경 (깜빡이는 효과)
    const glowIntensity = (Math.sin(Date.now() * 0.01) + 1) * 0.5;
    this.ctx.fillStyle = `rgba(0, 50, 0, ${0.8 + glowIntensity * 0.2})`;
    this.ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    
    // 박스 테두리
    this.ctx.strokeStyle = '#00FF00';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
    
    // 승리 텍스트
    this.ctx.font = 'bold 40px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#00FF00';
    this.ctx.fillText('MISSION COMPLETE!', this.canvasWidth / 2, boxY + 50);
    
    // 성과 표시
    this.ctx.font = 'bold 24px monospace';
    this.ctx.fillStyle = '#FFFF00';
    this.ctx.fillText('ALL STAGES CLEARED', this.canvasWidth / 2, boxY + 90);
    
    // 점수 표시
    this.ctx.font = 'bold 20px monospace';
    this.ctx.fillStyle = '#00FFFF';
    this.ctx.fillText(`FINAL SCORE: ${finalScore.toString().padStart(6, '0')}`, 
      this.canvasWidth / 2, boxY + 130);
    
    // 등급 평가
    let rating = '';
    let ratingColor = '';
    if (finalScore >= 500) {
      rating = 'RANK: ACE PILOT';
      ratingColor = '#FFD700';
    } else if (finalScore >= 400) {
      rating = 'RANK: COMMANDER';
      ratingColor = '#FFFF00';
    } else if (finalScore >= 300) {
      rating = 'RANK: LIEUTENANT';
      ratingColor = '#00FF00';
    } else {
      rating = 'RANK: CADET';
      ratingColor = '#00FFFF';
    }
    
    this.ctx.font = 'bold 18px monospace';
    this.ctx.fillStyle = ratingColor;
    this.ctx.fillText(rating, this.canvasWidth / 2, boxY + 170);
    
    // 재시작 안내
    this.ctx.font = '14px monospace';
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.fillText('PRESS F5 FOR NEW MISSION', this.canvasWidth / 2, boxY + 210);
    
    // 깜빡이는 보너스 메시지
    const blink = Math.sin(Date.now() * 0.008) > 0;
    if (blink) {
      this.ctx.font = 'bold 16px monospace';
      this.ctx.fillStyle = '#FF00FF';
      this.ctx.fillText('*** CONGRATULATIONS ***', this.canvasWidth / 2, boxY + 240);
    }
  }

  /**
   * 메뉴 화면 렌더링
   */
  private renderMenu(): void {
    this.renderOverlay('rgba(0, 0, 0, 0.8)');
    
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = 'bold 64px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(
      'Akainu 피하기', 
      this.canvasWidth / 2, 
      this.canvasHeight / 2 - 100
    );

    this.ctx.font = '24px Arial';
    this.ctx.fillText(
      'Luffy를 조종하여 Akainu를 피하고 격추하세요!', 
      this.canvasWidth / 2, 
      this.canvasHeight / 2 - 40
    );

    this.ctx.font = '20px Arial';
    this.ctx.fillText(
      '← → 키: 이동 | 스페이스바: 총알 발사', 
      this.canvasWidth / 2, 
      this.canvasHeight / 2 + 20
    );

    this.ctx.font = '18px Arial';
    this.ctx.fillText(
      '게임이 곧 시작됩니다...', 
      this.canvasWidth / 2, 
      this.canvasHeight / 2 + 80
    );
  }

  /**
   * 반투명 오버레이 렌더링
   */
  private renderOverlay(color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
  }

  /**
   * 디버그 정보 렌더링 (개발용)
   */
  public renderDebugInfo(debugData: {
    fps?: number;
    objectCount?: number;
    akainuCount?: number;
    bulletCount?: number;
    level?: number;
    gameState?: string;
  }): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(this.canvasWidth - 200, 0, 200, 150);

    this.ctx.fillStyle = '#00FF00';
    this.ctx.font = '12px monospace';
    this.ctx.textAlign = 'left';

    let yPos = 15;
    const lineHeight = 15;

    this.ctx.fillText(`FPS: ${debugData.fps || 0}`, this.canvasWidth - 190, yPos);
    yPos += lineHeight;

    this.ctx.fillText(`Objects: ${debugData.objectCount || 0}`, this.canvasWidth - 190, yPos);
    yPos += lineHeight;

    this.ctx.fillText(`Akainus: ${debugData.akainuCount || 0}`, this.canvasWidth - 190, yPos);
    yPos += lineHeight;

    this.ctx.fillText(`Bullets: ${debugData.bulletCount || 0}`, this.canvasWidth - 190, yPos);
    yPos += lineHeight;

    this.ctx.fillText(`Level: ${debugData.level || 1}`, this.canvasWidth - 190, yPos);
    yPos += lineHeight;

    this.ctx.fillText(`State: ${debugData.gameState || 'unknown'}`, this.canvasWidth - 190, yPos);
  }

  /**
   * 경고 메시지 렌더링 (총알 부족 등)
   */
  public renderWarning(message: string, duration: number = 2000): void {
    const startTime = Date.now();
    
    const renderWarningMessage = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed > duration) return;

      const alpha = Math.max(0, 1 - elapsed / duration);
      
      this.ctx.fillStyle = `rgba(255, 255, 0, ${alpha})`;
      this.ctx.font = 'bold 24px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(
        message, 
        this.canvasWidth / 2, 
        this.canvasHeight / 2 + 100
      );

      requestAnimationFrame(renderWarningMessage);
    };

    renderWarningMessage();
  }

  /**
   * 점수 증가 애니메이션
   */
  public renderScoreIncrease(x: number, y: number, points: number): void {
    const startTime = Date.now();
    const duration = 1000;
    
    const animateScore = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed > duration) return;

      const progress = elapsed / duration;
      const alpha = 1 - progress;
      const offsetY = progress * 30;

      this.ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
      this.ctx.font = 'bold 20px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(
        `+${points}`, 
        x, 
        y - offsetY
      );

      requestAnimationFrame(animateScore);
    };

    animateScore();
  }
}
