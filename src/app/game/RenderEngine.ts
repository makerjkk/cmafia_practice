import { GameObject } from './ObjectManager';

/**
 * 게임의 모든 시각적 요소를 렌더링하는 엔진
 * HTML5 Canvas를 사용하여 게임 객체들을 화면에 그립니다
 */
export default class RenderEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  
  // 이미지 리소스
  private luffyImage: HTMLImageElement | null = null;
  private akainuImage: HTMLImageElement | null = null;
  private imagesLoaded: boolean = false;

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.loadImages();
  }

  /**
   * 게임 이미지들을 로드합니다
   */
  private loadImages(): void {
    console.log('게임 이미지 로딩 중...');
    
    // Luffy 이미지 로드
    this.luffyImage = new Image();
    this.luffyImage.onload = () => {
      console.log('Luffy 이미지 로드 완료');
      this.checkAllImagesLoaded();
    };
    this.luffyImage.onerror = () => {
      console.error('Luffy 이미지 로드 실패: /luffy.png');
    };
    this.luffyImage.src = '/luffy.png';
    
    // Akainu 이미지 로드
    this.akainuImage = new Image();
    this.akainuImage.onload = () => {
      console.log('Akainu 이미지 로드 완료');
      this.checkAllImagesLoaded();
    };
    this.akainuImage.onerror = () => {
      console.error('Akainu 이미지 로드 실패: /akainu.png');
    };
    this.akainuImage.src = '/akainu.png';
  }

  /**
   * 모든 이미지가 로드되었는지 확인합니다
   */
  private checkAllImagesLoaded(): void {
    if (this.luffyImage?.complete && this.akainuImage?.complete) {
      this.imagesLoaded = true;
      console.log('모든 게임 이미지 로드 완료!');
    }
  }

  /**
   * 캔버스 전체를 지웁니다 (80년대 갤러그 스타일)
   */
  public clear(): void {
    // 레트로 스페이스 배경 그라데이션
    const gradient = this.ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 0,
      this.canvas.width / 2, this.canvas.height / 2, this.canvas.width / 2
    );
    gradient.addColorStop(0, '#001122'); // 진한 파란색 중심
    gradient.addColorStop(0.5, '#000011'); // 더 어두운 파란색
    gradient.addColorStop(1, '#000000'); // 검은색 가장자리
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // 레트로 스타 필드 효과
    this.renderStarField();
  }

  /**
   * 80년대 스타일 별 필드 렌더링
   */
  private renderStarField(): void {
    const starCount = 50;
    const time = Date.now() * 0.001; // 시간 기반 애니메이션
    
    for (let i = 0; i < starCount; i++) {
      const x = (i * 123.456) % this.canvas.width;
      const y = ((i * 234.567 + time * 20) % this.canvas.height);
      const size = (i % 3) + 1;
      const brightness = Math.sin(time + i) * 0.5 + 0.5;
      
      this.ctx.fillStyle = `rgba(0, 255, 255, ${brightness * 0.8})`;
      this.ctx.fillRect(x, y, size, size);
    }
  }

  /**
   * 게임 객체들을 렌더링합니다
   */
  public renderObjects(
    player: GameObject | null,
    akainus: GameObject[],
    bullets: GameObject[]
  ): void {
    // 플레이어 렌더링
    if (player) {
      this.renderPlayer(player);
    }

    // Akainu들 렌더링
    akainus.forEach(akainu => {
      this.renderAkainu(akainu);
    });

    // 총알들 렌더링
    bullets.forEach(bullet => {
      this.renderBullet(bullet);
    });
  }

  /**
   * 플레이어(Luffy) 캐릭터를 렌더링합니다
   */
  private renderPlayer(player: GameObject): void {
    const { x, y, width, height } = player;
    
    if (this.imagesLoaded && this.luffyImage) {
      // 이미지가 로드된 경우 실제 이미지 사용
      this.ctx.drawImage(this.luffyImage, x, y, width, height);
    } else {
      // 이미지가 로드되지 않은 경우 기본 그래픽 사용
      this.ctx.fillStyle = '#FF6B6B'; // 빨간색 (루피의 셔츠)
      this.ctx.beginPath();
      this.ctx.arc(x + width / 2, y + height / 2, Math.min(width, height) / 3, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 플레이어 머리 (원형)
      this.ctx.fillStyle = '#FFDBAA'; // 살색
      this.ctx.beginPath();
      this.ctx.arc(x + width / 2, y + height / 4, Math.min(width, height) / 4, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 모자 (검은색 테두리)
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(x + width / 2, y + height / 4, Math.min(width, height) / 4, Math.PI, 0);
      this.ctx.stroke();
      
      // 눈
      this.ctx.fillStyle = '#000000';
      this.ctx.beginPath();
      this.ctx.arc(x + width / 2 - 5, y + height / 4, 2, 0, Math.PI * 2);
      this.ctx.arc(x + width / 2 + 5, y + height / 4, 2, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 플레이어 이름 표시
      this.ctx.fillStyle = '#000000';
      this.ctx.font = '12px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('Luffy', x + width / 2, y - 5);
    }
  }

  /**
   * Akainu를 렌더링합니다
   */
  private renderAkainu(akainu: GameObject): void {
    const { x, y, width, height } = akainu;
    
    if (this.imagesLoaded && this.akainuImage) {
      // 이미지가 로드된 경우 실제 이미지 사용
      this.ctx.drawImage(this.akainuImage, x, y, width, height);
    } else {
      // 이미지가 로드되지 않은 경우 기본 그래픽 사용
      this.ctx.fillStyle = '#8B0000'; // 진한 빨간색 (마그마)
      this.ctx.fillRect(x, y, width, height);
      
      // 테두리
      this.ctx.strokeStyle = '#FF4500'; // 주황빨간색
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(x, y, width, height);
      
      // 얼굴 (원형)
      this.ctx.fillStyle = '#FFDBAA'; // 살색
      this.ctx.beginPath();
      this.ctx.arc(x + width / 2, y + height / 3, Math.min(width, height) / 4, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 눈 (화난 표정)
      this.ctx.fillStyle = '#000000';
      this.ctx.beginPath();
      this.ctx.arc(x + width / 2 - 4, y + height / 3 - 2, 1.5, 0, Math.PI * 2);
      this.ctx.arc(x + width / 2 + 4, y + height / 3 - 2, 1.5, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 화난 표정의 눈썹
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(x + width / 2 - 8, y + height / 3 - 6);
      this.ctx.lineTo(x + width / 2 - 2, y + height / 3 - 4);
      this.ctx.moveTo(x + width / 2 + 2, y + height / 3 - 4);
      this.ctx.lineTo(x + width / 2 + 8, y + height / 3 - 6);
      this.ctx.stroke();
      
      // 마그마 효과 (작은 원들)
      this.ctx.fillStyle = '#FF6500';
      for (let i = 0; i < 3; i++) {
        const offsetX = Math.sin(Date.now() / 200 + i) * 3;
        const offsetY = Math.cos(Date.now() / 150 + i) * 2;
        this.ctx.beginPath();
        this.ctx.arc(x + width / 4 + i * width / 4 + offsetX, y + height * 0.8 + offsetY, 2, 0, Math.PI * 2);
        this.ctx.fill();
      }
      
      // Akainu 이름 표시
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.font = '10px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('Akainu', x + width / 2, y - 3);
    }
  }

  /**
   * 총알을 렌더링합니다 (갤러그 스타일 레이저)
   */
  private renderBullet(bullet: GameObject): void {
    const { x, y, width, height } = bullet;
    
    // 레이저 빔 효과 (세로 직선)
    this.ctx.strokeStyle = '#00FFFF'; // 시안색
    this.ctx.lineWidth = 3;
    this.ctx.shadowColor = '#00FFFF';
    this.ctx.shadowBlur = 10;
    
    // 메인 레이저 빔
    this.ctx.beginPath();
    this.ctx.moveTo(x + width / 2, y);
    this.ctx.lineTo(x + width / 2, y + height);
    this.ctx.stroke();
    
    // 내부 밝은 코어
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 1;
    this.ctx.shadowBlur = 5;
    this.ctx.beginPath();
    this.ctx.moveTo(x + width / 2, y);
    this.ctx.lineTo(x + width / 2, y + height);
    this.ctx.stroke();
    
    // 레이저 끝부분 글로우 효과
    this.ctx.fillStyle = '#00FFFF';
    this.ctx.shadowBlur = 15;
    this.ctx.beginPath();
    this.ctx.arc(x + width / 2, y, 2, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 그림자 효과 리셋
    this.ctx.shadowColor = 'transparent';
    this.ctx.shadowBlur = 0;
  }

  /**
   * 파티클 효과를 렌더링합니다 (폭발 등)
   */
  public renderExplosion(x: number, y: number): void {
    // 폭발 효과
    const particles = 8;
    const radius = 20;
    
    for (let i = 0; i < particles; i++) {
      const angle = (i / particles) * Math.PI * 2;
      const particleX = x + Math.cos(angle) * radius;
      const particleY = y + Math.sin(angle) * radius;
      
      this.ctx.fillStyle = `hsl(${Math.random() * 60}, 100%, 50%)`; // 랜덤한 따뜻한 색상
      this.ctx.beginPath();
      this.ctx.arc(particleX, particleY, 3, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  /**
   * 디버그 정보를 렌더링합니다 (개발용)
   */
  public renderDebugInfo(objects: GameObject[]): void {
    this.ctx.strokeStyle = '#00FF00'; // 초록색
    this.ctx.lineWidth = 1;
    
    objects.forEach(obj => {
      // 충돌 박스 표시
      this.ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
      
      // 중심점 표시
      this.ctx.fillStyle = '#FF0000';
      this.ctx.beginPath();
      this.ctx.arc(obj.x + obj.width / 2, obj.y + obj.height / 2, 2, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  /**
   * 이미지 로드 완료 여부 확인
   */
  public areImagesLoaded(): boolean {
    return this.imagesLoaded;
  }

  /**
   * 이미지 로딩 상태 표시
   */
  public renderLoadingStatus(): void {
    if (!this.imagesLoaded) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.font = 'bold 24px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(
        '게임 이미지 로딩 중...', 
        this.canvas.width / 2, 
        this.canvas.height / 2
      );
      
      this.ctx.font = '16px Arial';
      this.ctx.fillText(
        '잠시만 기다려주세요', 
        this.canvas.width / 2, 
        this.canvas.height / 2 + 30
      );
    }
  }
}
