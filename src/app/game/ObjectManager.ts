/**
 * 게임 객체의 기본 인터페이스
 */
export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX?: number;
  velocityY?: number;
  type: 'player' | 'akainu' | 'bullet';
}

/**
 * 플레이어 객체 인터페이스
 */
export interface Player extends GameObject {
  type: 'player';
  speed: number;
  health: number;
}

/**
 * Akainu 객체 인터페이스
 */
export interface Akainu extends GameObject {
  type: 'akainu';
  speed: number;
}

/**
 * 총알 객체 인터페이스
 */
export interface Bullet extends GameObject {
  type: 'bullet';
  speed: number;
}

/**
 * 게임에 등장하는 모든 객체(플레이어, 적, 총알)를 관리하는 클래스
 * 객체 생성, 소멸, 위치 업데이트 등을 담당합니다
 */
export default class ObjectManager {
  private canvasWidth: number;
  private canvasHeight: number;
  
  // 게임 객체들
  private player: Player | null = null;
  private akainus: Akainu[] = [];
  private bullets: Bullet[] = [];
  
  // 객체 설정값
  private readonly PLAYER_SIZE = 40;
  private readonly PLAYER_SPEED = 5;
  private readonly AKAINU_SIZE = 35;
  private readonly BULLET_SIZE = 8;
  private readonly BULLET_SPEED = 7;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
  }

  /**
   * 모든 객체 초기화
   */
  public reset(): void {
    console.log('게임 객체 초기화');
    this.player = null;
    this.akainus = [];
    this.bullets = [];
  }

  /**
   * 플레이어 생성
   */
  public createPlayer(): void {
    const startX = (this.canvasWidth - this.PLAYER_SIZE) / 2;
    const startY = this.canvasHeight - this.PLAYER_SIZE - 20;
    
    this.player = {
      x: startX,
      y: startY,
      width: this.PLAYER_SIZE,
      height: this.PLAYER_SIZE,
      velocityX: 0,
      velocityY: 0,
      type: 'player',
      speed: this.PLAYER_SPEED,
      health: 1
    };
    
    console.log(`플레이어 생성: (${startX}, ${startY})`);
  }

  /**
   * 플레이어 이동
   */
  public movePlayer(direction: -1 | 1): void {
    if (!this.player) return;
    
    const newX = this.player.x + (direction * this.player.speed);
    
    // 화면 경계 체크
    if (newX >= 0 && newX <= this.canvasWidth - this.player.width) {
      this.player.x = newX;
    }
  }

  /**
   * Akainu 추가
   */
  public addAkainu(speed: number): void {
    const randomX = Math.random() * (this.canvasWidth - this.AKAINU_SIZE);
    
    const akainu: Akainu = {
      x: randomX,
      y: -this.AKAINU_SIZE,
      width: this.AKAINU_SIZE,
      height: this.AKAINU_SIZE,
      velocityX: 0,
      velocityY: speed,
      type: 'akainu',
      speed: speed
    };
    
    this.akainus.push(akainu);
  }

  /**
   * 총알 추가
   */
  public addBullet(playerX: number, playerY: number): void {
    const bullet: Bullet = {
      x: playerX + this.PLAYER_SIZE / 2 - this.BULLET_SIZE / 2,
      y: playerY,
      width: this.BULLET_SIZE,
      height: this.BULLET_SIZE,
      velocityX: 0,
      velocityY: -this.BULLET_SPEED,
      type: 'bullet',
      speed: this.BULLET_SPEED
    };
    
    this.bullets.push(bullet);
  }

  /**
   * 모든 게임 객체 업데이트
   */
  public update(): void {
    this.updateAkainus();
    this.updateBullets();
  }

  /**
   * Akainu들 업데이트
   */
  private updateAkainus(): void {
    for (let i = this.akainus.length - 1; i >= 0; i--) {
      const akainu = this.akainus[i];
      
      // 위치 업데이트
      akainu.y += akainu.velocityY || akainu.speed;
      
      // 화면 아래로 벗어난 Akainu 제거
      if (akainu.y > this.canvasHeight) {
        this.akainus.splice(i, 1);
      }
    }
  }

  /**
   * 총알들 업데이트
   */
  private updateBullets(): void {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      
      // 위치 업데이트
      bullet.y += bullet.velocityY || -bullet.speed;
      
      // 화면 위로 벗어난 총알 제거
      if (bullet.y + bullet.height < 0) {
        this.bullets.splice(i, 1);
      }
    }
  }

  /**
   * 특정 인덱스의 Akainu 제거
   */
  public removeAkainu(index: number): void {
    if (index >= 0 && index < this.akainus.length) {
      this.akainus.splice(index, 1);
    }
  }

  /**
   * 특정 인덱스의 총알 제거
   */
  public removeBullet(index: number): void {
    if (index >= 0 && index < this.bullets.length) {
      this.bullets.splice(index, 1);
    }
  }

  /**
   * 플레이어 객체 반환
   */
  public getPlayer(): Player | null {
    return this.player;
  }

  /**
   * 플레이어 위치 반환
   */
  public getPlayerPosition(): { x: number; y: number } {
    if (!this.player) {
      return { x: 0, y: 0 };
    }
    return { x: this.player.x, y: this.player.y };
  }

  /**
   * Akainu 배열 반환
   */
  public getAkainus(): Akainu[] {
    return this.akainus;
  }

  /**
   * 총알 배열 반환
   */
  public getBullets(): Bullet[] {
    return this.bullets;
  }

  /**
   * 모든 게임 객체 반환 (디버그용)
   */
  public getAllObjects(): GameObject[] {
    const allObjects: GameObject[] = [];
    
    if (this.player) {
      allObjects.push(this.player);
    }
    
    allObjects.push(...this.akainus);
    allObjects.push(...this.bullets);
    
    return allObjects;
  }

  /**
   * 객체 개수 정보 반환
   */
  public getObjectCounts(): { akainus: number; bullets: number } {
    return {
      akainus: this.akainus.length,
      bullets: this.bullets.length
    };
  }

  /**
   * 화면 경계 내 객체들만 필터링
   */
  public getVisibleObjects(): {
    player: Player | null;
    akainus: Akainu[];
    bullets: Bullet[];
  } {
    const visibleAkainus = this.akainus.filter(akainu => 
      akainu.y + akainu.height >= 0 && akainu.y <= this.canvasHeight
    );
    
    const visibleBullets = this.bullets.filter(bullet => 
      bullet.y + bullet.height >= 0 && bullet.y <= this.canvasHeight
    );
    
    return {
      player: this.player,
      akainus: visibleAkainus,
      bullets: visibleBullets
    };
  }

  /**
   * 특정 타입의 객체들을 반환
   */
  public getObjectsByType(type: 'player' | 'akainu' | 'bullet'): GameObject[] {
    switch (type) {
      case 'player':
        return this.player ? [this.player] : [];
      case 'akainu':
        return this.akainus;
      case 'bullet':
        return this.bullets;
      default:
        return [];
    }
  }

  /**
   * 캔버스 크기 업데이트 (반응형 대응)
   */
  public updateCanvasSize(width: number, height: number): void {
    this.canvasWidth = width;
    this.canvasHeight = height;
    
    // 플레이어가 화면 밖으로 나가지 않도록 조정
    if (this.player) {
      this.player.x = Math.min(this.player.x, width - this.player.width);
      this.player.y = Math.min(this.player.y, height - this.player.height);
    }
  }

  /**
   * 디버그 정보 반환
   */
  public getDebugInfo(): object {
    return {
      canvasSize: { width: this.canvasWidth, height: this.canvasHeight },
      objectCounts: this.getObjectCounts(),
      playerPosition: this.getPlayerPosition(),
      totalObjects: this.getAllObjects().length,
      settings: {
        playerSize: this.PLAYER_SIZE,
        playerSpeed: this.PLAYER_SPEED,
        akainuSize: this.AKAINU_SIZE,
        bulletSize: this.BULLET_SIZE,
        bulletSpeed: this.BULLET_SPEED
      }
    };
  }
}
