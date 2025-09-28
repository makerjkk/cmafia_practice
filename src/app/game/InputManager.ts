/**
 * 사용자 입력(키보드, 터치)을 처리하고 게임 액션으로 변환하는 매니저
 * 데스크탑과 모바일 환경을 모두 지원합니다
 */
export default class InputManager {
  private canvas: HTMLCanvasElement;
  
  // 키 상태 추적
  private keys: { [key: string]: boolean } = {};
  
  // 연속 입력 방지를 위한 쿨다운
  private lastShootTime: number = 0;
  private shootCooldown: number = 200; // 밀리초
  
  // 콜백 함수들
  public onMoveLeft: (() => void) | null = null;
  public onMoveRight: (() => void) | null = null;
  public onShoot: (() => void) | null = null;
  
  // 모바일 터치 관련
  private isMobile: boolean = false;
  private mobileButtons: {
    left: HTMLElement | null;
    right: HTMLElement | null;
    shoot: HTMLElement | null;
  } = {
    left: null,
    right: null,
    shoot: null
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.detectMobile();
    this.setupEventListeners();
  }

  /**
   * 모바일 기기 감지
   */
  private detectMobile(): void {
    this.isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    console.log(`입력 모드: ${this.isMobile ? '모바일 터치' : '데스크탑 키보드'}`);
  }

  /**
   * 이벤트 리스너 설정
   */
  private setupEventListeners(): void {
    if (this.isMobile) {
      this.setupMobileControls();
    } else {
      this.setupKeyboardControls();
    }
  }

  /**
   * 키보드 컨트롤 설정 (데스크탑)
   */
  private setupKeyboardControls(): void {
    // 키 다운 이벤트
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
    
    // 키 업 이벤트
    document.addEventListener('keyup', this.handleKeyUp.bind(this));
    
    // 연속 입력 처리를 위한 게임 루프
    this.startInputLoop();
  }

  /**
   * 터치 컨트롤 설정 (모바일)
   */
  private setupMobileControls(): void {
    // DOM에서 모바일 버튼 요소들 찾기
    this.mobileButtons.left = document.getElementById('mobile-left');
    this.mobileButtons.right = document.getElementById('mobile-right');
    this.mobileButtons.shoot = document.getElementById('mobile-shoot');
    
    // 터치 이벤트 설정
    if (this.mobileButtons.left) {
      this.mobileButtons.left.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.keys['ArrowLeft'] = true;
      });
      this.mobileButtons.left.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.keys['ArrowLeft'] = false;
      });
    }
    
    if (this.mobileButtons.right) {
      this.mobileButtons.right.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.keys['ArrowRight'] = true;
      });
      this.mobileButtons.right.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.keys['ArrowRight'] = false;
      });
    }
    
    if (this.mobileButtons.shoot) {
      this.mobileButtons.shoot.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.handleShoot();
      });
    }
    
    // 터치 드래그로 인한 스크롤 방지
    document.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });
    
    // 연속 입력 처리를 위한 게임 루프
    this.startInputLoop();
  }

  /**
   * 키 다운 이벤트 처리
   */
  private handleKeyDown(event: KeyboardEvent): void {
    const key = event.code;
    
    // 이미 눌린 키는 무시 (연속 입력 방지)
    if (this.keys[key]) {
      return;
    }
    
    this.keys[key] = true;
    
    // 스페이스바는 즉시 처리 (연사 방지)
    if (key === 'Space') {
      event.preventDefault();
      this.handleShoot();
    }
  }

  /**
   * 키 업 이벤트 처리
   */
  private handleKeyUp(event: KeyboardEvent): void {
    const key = event.code;
    this.keys[key] = false;
  }

  /**
   * 총 발사 처리 (쿨다운 적용)
   */
  private handleShoot(): void {
    const currentTime = Date.now();
    
    if (currentTime - this.lastShootTime >= this.shootCooldown) {
      if (this.onShoot) {
        this.onShoot();
      }
      this.lastShootTime = currentTime;
    }
  }

  /**
   * 입력 루프 시작 (연속 입력 처리용)
   */
  private startInputLoop(): void {
    const inputLoop = () => {
      // 왼쪽 이동
      if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
        if (this.onMoveLeft) {
          this.onMoveLeft();
        }
      }
      
      // 오른쪽 이동
      if (this.keys['ArrowRight'] || this.keys['KeyD']) {
        if (this.onMoveRight) {
          this.onMoveRight();
        }
      }
      
      // 다음 프레임에서 다시 실행
      requestAnimationFrame(inputLoop);
    };
    
    inputLoop();
  }

  /**
   * 현재 눌린 키 상태 확인
   */
  public isKeyPressed(key: string): boolean {
    return !!this.keys[key];
  }

  /**
   * 모든 키 상태 초기화
   */
  public clearKeys(): void {
    this.keys = {};
  }

  /**
   * 특정 키 상태 설정
   */
  public setKey(key: string, pressed: boolean): void {
    this.keys[key] = pressed;
  }

  /**
   * 입력 민감도 설정
   */
  public setShootCooldown(cooldown: number): void {
    this.shootCooldown = cooldown;
  }

  /**
   * 현재 입력 모드 반환
   */
  public getInputMode(): 'desktop' | 'mobile' {
    return this.isMobile ? 'mobile' : 'desktop';
  }

  /**
   * 디버그 정보 출력
   */
  public getDebugInfo(): object {
    return {
      inputMode: this.getInputMode(),
      pressedKeys: Object.keys(this.keys).filter(key => this.keys[key]),
      lastShootTime: this.lastShootTime,
      shootCooldown: this.shootCooldown,
      mobileButtonsFound: {
        left: !!this.mobileButtons.left,
        right: !!this.mobileButtons.right,
        shoot: !!this.mobileButtons.shoot
      }
    };
  }

  /**
   * 이벤트 리스너 정리
   */
  public cleanup(): void {
    console.log('InputManager 정리 중...');
    
    // 키보드 이벤트 제거
    document.removeEventListener('keydown', this.handleKeyDown.bind(this));
    document.removeEventListener('keyup', this.handleKeyUp.bind(this));
    
    // 터치 이벤트 제거
    if (this.mobileButtons.left) {
      this.mobileButtons.left.removeEventListener('touchstart', () => {});
      this.mobileButtons.left.removeEventListener('touchend', () => {});
    }
    
    if (this.mobileButtons.right) {
      this.mobileButtons.right.removeEventListener('touchstart', () => {});
      this.mobileButtons.right.removeEventListener('touchend', () => {});
    }
    
    if (this.mobileButtons.shoot) {
      this.mobileButtons.shoot.removeEventListener('touchstart', () => {});
    }
    
    // 상태 초기화
    this.clearKeys();
    this.onMoveLeft = null;
    this.onMoveRight = null;
    this.onShoot = null;
  }
}
