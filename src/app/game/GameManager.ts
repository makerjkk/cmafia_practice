import RenderEngine from './RenderEngine';
import InputManager from './InputManager';
import ObjectManager from './ObjectManager';
import CollisionDetector from './CollisionDetector';
import UIManager from './UIManager';

// 게임 상태 정의
export enum GameState {
  MENU = 'menu',
  PLAYING = 'playing',
  LEVEL_COMPLETE = 'level_complete',
  GAME_OVER = 'game_over',
  GAME_CLEAR = 'game_clear'
}

// 레벨별 설정
export interface LevelConfig {
  level: number;
  duration: number; // 초 단위
  akainuSpawnRate: number; // 밀리초 단위
  akainuSpeed: number; // 픽셀/프레임
  bulletsPerLevel: number;
}

/**
 * 게임의 전반적인 상태와 흐름을 관리하는 중앙 제어 클래스
 * 다른 모든 모듈들을 통합하고 메인 게임 루프를 실행합니다
 */
export default class GameManager {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  
  // 게임 모듈들
  private renderEngine: RenderEngine;
  private inputManager: InputManager;
  private objectManager: ObjectManager;
  private collisionDetector: CollisionDetector;
  private uiManager: UIManager;
  
  // 게임 상태
  private gameState: GameState = GameState.MENU;
  private currentLevel: number = 1;
  private score: number = 0;
  private remainingTime: number = 0;
  private remainingBullets: number = 10;
  
  // 타이머 관련
  private gameLoopId: number | null = null;
  private lastFrameTime: number = 0;
  private levelStartTime: number = 0;
  private lastAkainuSpawn: number = 0;
  
  // 레벨 설정
  private levelConfigs: LevelConfig[] = [
    { level: 1, duration: 30, akainuSpawnRate: 2000, akainuSpeed: 2, bulletsPerLevel: 10 },
    { level: 2, duration: 30, akainuSpawnRate: 1500, akainuSpeed: 3, bulletsPerLevel: 10 },
    { level: 3, duration: 30, akainuSpawnRate: 1000, akainuSpeed: 4, bulletsPerLevel: 10 }
  ];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context를 가져올 수 없습니다');
    }
    this.ctx = ctx;

    // 모듈 초기화
    this.renderEngine = new RenderEngine(canvas, ctx);
    this.inputManager = new InputManager(canvas);
    this.objectManager = new ObjectManager(canvas.width, canvas.height);
    this.collisionDetector = new CollisionDetector();
    this.uiManager = new UIManager(ctx);
  }

  /**
   * 게임 초기화 및 시작
   */
  public initialize(): void {
    console.log('게임 초기화 중...');
    
    // 입력 매니저 이벤트 리스너 설정
    this.setupInputHandlers();
    
    // 첫 번째 레벨 시작
    this.startLevel(1);
  }

  /**
   * 입력 핸들러 설정
   */
  private setupInputHandlers(): void {
    this.inputManager.onMoveLeft = () => {
      if (this.gameState === GameState.PLAYING) {
        this.objectManager.movePlayer(-1);
      }
    };

    this.inputManager.onMoveRight = () => {
      if (this.gameState === GameState.PLAYING) {
        this.objectManager.movePlayer(1);
      }
    };

    this.inputManager.onShoot = () => {
      if (this.gameState === GameState.PLAYING && this.remainingBullets > 0) {
        const playerPos = this.objectManager.getPlayerPosition();
        this.objectManager.addBullet(playerPos.x, playerPos.y);
        this.remainingBullets--;
      }
    };
  }

  /**
   * 레벨 시작
   */
  private startLevel(level: number): void {
    console.log(`레벨 ${level} 시작`);
    
    this.currentLevel = level;
    this.gameState = GameState.PLAYING;
    this.levelStartTime = performance.now();
    this.lastAkainuSpawn = this.levelStartTime;
    
    const config = this.levelConfigs[level - 1];
    this.remainingTime = config.duration;
    this.remainingBullets = config.bulletsPerLevel;
    
    // 게임 객체 초기화
    this.objectManager.reset();
    this.objectManager.createPlayer();
    
    // 게임 루프 시작
    this.startGameLoop();
  }

  /**
   * 메인 게임 루프 시작
   */
  private startGameLoop(): void {
    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
    }
    
    this.lastFrameTime = performance.now();
    this.gameLoop();
  }

  /**
   * 메인 게임 루프
   */
  private gameLoop = (): void => {
    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastFrameTime;
    this.lastFrameTime = currentTime;

    // 게임 상태별 처리
    if (this.gameState === GameState.PLAYING) {
      this.updateGame(currentTime, deltaTime);
    }

    // 렌더링
    this.render();

    // 다음 프레임 예약
    if (this.gameState !== GameState.GAME_OVER && this.gameState !== GameState.GAME_CLEAR) {
      this.gameLoopId = requestAnimationFrame(this.gameLoop);
    }
  };

  /**
   * 게임 상태 업데이트
   */
  private updateGame(currentTime: number, _deltaTime: number): void {
    const config = this.levelConfigs[this.currentLevel - 1];
    
    // 시간 업데이트
    const elapsedTime = (currentTime - this.levelStartTime) / 1000;
    this.remainingTime = Math.max(0, config.duration - elapsedTime);
    
    // 점수 업데이트 (30초 기준 100점, 즉 초당 약 3.33점)
    const baseScore = Math.floor(elapsedTime * (100 / 30));
    // 레벨별 보너스 점수 (이전 레벨 완료 점수 누적)
    const levelBonus = (this.currentLevel - 1) * 100;
    this.score = baseScore + levelBonus;
    
    // Akainu 생성
    if (currentTime - this.lastAkainuSpawn > config.akainuSpawnRate) {
      this.objectManager.addAkainu(config.akainuSpeed);
      this.lastAkainuSpawn = currentTime;
    }
    
    // 게임 객체 업데이트
    this.objectManager.update();
    
    // 충돌 검사
    this.checkCollisions();
    
    // 레벨 완료 체크
    if (this.remainingTime <= 0) {
      this.completeLevel();
    }
  }

  /**
   * 충돌 검사
   */
  private checkCollisions(): void {
    const player = this.objectManager.getPlayer();
    const akainus = this.objectManager.getAkainus();
    const bullets = this.objectManager.getBullets();

    if (!player) return;

    // 플레이어와 Akainu 충돌 검사
    for (const akainu of akainus) {
      if (this.collisionDetector.checkCollision(player, akainu)) {
        this.gameOver();
        return;
      }
    }

    // 총알과 Akainu 충돌 검사
    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i];
      for (let j = akainus.length - 1; j >= 0; j--) {
        const akainu = akainus[j];
        if (this.collisionDetector.checkCollision(bullet, akainu)) {
          // 충돌한 총알과 Akainu 제거
          this.objectManager.removeBullet(i);
          this.objectManager.removeAkainu(j);
          break;
        }
      }
    }
  }

  /**
   * 레벨 완료 처리
   */
  private completeLevel(): void {
    console.log(`레벨 ${this.currentLevel} 완료! 현재 점수: ${this.score}`);
    
    // 레벨 완료 보너스 점수 추가 (100점)
    this.score += 100;
    
    if (this.currentLevel >= 3) {
      // 게임 클리어 (모든 레벨 완료)
      console.log(`게임 클리어! 최종 점수: ${this.score}`);
      this.gameState = GameState.GAME_CLEAR;
      this.stopGameLoop();
    } else {
      // 다음 레벨로 진행
      this.gameState = GameState.LEVEL_COMPLETE;
      console.log(`다음 레벨 ${this.currentLevel + 1}로 진행합니다...`);
      
      // 게임 루프 일시 정지
      this.stopGameLoop();
      
      // 2초 후 다음 레벨 시작
      setTimeout(() => {
        this.startLevel(this.currentLevel + 1);
      }, 2000);
    }
  }

  /**
   * 게임 오버 처리
   */
  private gameOver(): void {
    console.log('게임 오버!');
    this.gameState = GameState.GAME_OVER;
    this.stopGameLoop();
  }

  /**
   * 게임 루프 중지
   */
  private stopGameLoop(): void {
    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }
  }

  /**
   * 렌더링
   */
  private render(): void {
    // 화면 지우기
    this.renderEngine.clear();
    
    // 이미지 로딩 중인 경우 로딩 화면 표시
    if (!this.renderEngine.areImagesLoaded()) {
      this.renderEngine.renderLoadingStatus();
      return;
    }
    
    // 게임 객체 렌더링
    if (this.gameState === GameState.PLAYING || 
        this.gameState === GameState.LEVEL_COMPLETE || 
        this.gameState === GameState.GAME_OVER || 
        this.gameState === GameState.GAME_CLEAR) {
      
      const player = this.objectManager.getPlayer();
      const akainus = this.objectManager.getAkainus();
      const bullets = this.objectManager.getBullets();
      
      // 게임 객체들 렌더링
      this.renderEngine.renderObjects(player, akainus, bullets);
    }
    
    // UI 렌더링
    this.uiManager.render(this.gameState, {
      level: this.currentLevel,
      score: this.score,
      remainingTime: this.remainingTime,
      remainingBullets: this.remainingBullets,
      maxBullets: this.levelConfigs[this.currentLevel - 1]?.bulletsPerLevel || 10
    });
  }

  /**
   * 게임 정리
   */
  public cleanup(): void {
    console.log('게임 정리 중...');
    this.stopGameLoop();
    this.inputManager.cleanup();
  }
}
