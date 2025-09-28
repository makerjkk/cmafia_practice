import { GameObject } from './ObjectManager';

/**
 * 충돌 정보를 담는 인터페이스
 */
export interface CollisionInfo {
  hasCollision: boolean;
  overlapX: number;
  overlapY: number;
  collisionPoint: { x: number; y: number };
}

/**
 * 게임 객체들 간의 충돌을 감지하는 클래스
 * AABB(Axis-Aligned Bounding Box) 충돌 감지를 사용합니다
 */
export default class CollisionDetector {
  
  /**
   * 두 게임 객체 간의 충돌을 감지합니다 (기본 AABB 충돌)
   */
  public checkCollision(obj1: GameObject, obj2: GameObject): boolean {
    return this.checkAABBCollision(obj1, obj2);
  }

  /**
   * AABB (Axis-Aligned Bounding Box) 충돌 감지
   * 가장 기본적이고 효율적인 2D 충돌 감지 방법입니다
   */
  public checkAABBCollision(obj1: GameObject, obj2: GameObject): boolean {
    return (
      obj1.x < obj2.x + obj2.width &&
      obj1.x + obj1.width > obj2.x &&
      obj1.y < obj2.y + obj2.height &&
      obj1.y + obj1.height > obj2.y
    );
  }

  /**
   * 원형 충돌 감지 (더 정확한 충돌 감지가 필요한 경우)
   */
  public checkCircleCollision(obj1: GameObject, obj2: GameObject): boolean {
    const centerX1 = obj1.x + obj1.width / 2;
    const centerY1 = obj1.y + obj1.height / 2;
    const centerX2 = obj2.x + obj2.width / 2;
    const centerY2 = obj2.y + obj2.height / 2;
    
    const radius1 = Math.min(obj1.width, obj1.height) / 2;
    const radius2 = Math.min(obj2.width, obj2.height) / 2;
    
    const distance = Math.sqrt(
      Math.pow(centerX2 - centerX1, 2) + Math.pow(centerY2 - centerY1, 2)
    );
    
    return distance < radius1 + radius2;
  }

  /**
   * 상세한 충돌 정보를 반환하는 충돌 감지
   */
  public getCollisionInfo(obj1: GameObject, obj2: GameObject): CollisionInfo {
    const hasCollision = this.checkAABBCollision(obj1, obj2);
    
    if (!hasCollision) {
      return {
        hasCollision: false,
        overlapX: 0,
        overlapY: 0,
        collisionPoint: { x: 0, y: 0 }
      };
    }
    
    // 겹친 영역 계산
    const overlapLeft = Math.max(obj1.x, obj2.x);
    const overlapRight = Math.min(obj1.x + obj1.width, obj2.x + obj2.width);
    const overlapTop = Math.max(obj1.y, obj2.y);
    const overlapBottom = Math.min(obj1.y + obj1.height, obj2.y + obj2.height);
    
    const overlapX = overlapRight - overlapLeft;
    const overlapY = overlapBottom - overlapTop;
    
    // 충돌 지점 (겹친 영역의 중심)
    const collisionPoint = {
      x: overlapLeft + overlapX / 2,
      y: overlapTop + overlapY / 2
    };
    
    return {
      hasCollision: true,
      overlapX,
      overlapY,
      collisionPoint
    };
  }

  /**
   * 점과 사각형의 충돌 감지
   */
  public checkPointRectCollision(pointX: number, pointY: number, rect: GameObject): boolean {
    return (
      pointX >= rect.x &&
      pointX <= rect.x + rect.width &&
      pointY >= rect.y &&
      pointY <= rect.y + rect.height
    );
  }

  /**
   * 여러 객체와의 충돌을 한 번에 검사
   */
  public checkMultipleCollisions(target: GameObject, objects: GameObject[]): number[] {
    const collisionIndices: number[] = [];
    
    objects.forEach((obj, index) => {
      if (this.checkCollision(target, obj)) {
        collisionIndices.push(index);
      }
    });
    
    return collisionIndices;
  }

  /**
   * 첫 번째로 충돌하는 객체의 인덱스 반환
   */
  public findFirstCollision(target: GameObject, objects: GameObject[]): number {
    for (let i = 0; i < objects.length; i++) {
      if (this.checkCollision(target, objects[i])) {
        return i;
      }
    }
    return -1; // 충돌하는 객체가 없음
  }

  /**
   * 화면 경계와의 충돌 감지
   */
  public checkBoundaryCollision(
    obj: GameObject, 
    canvasWidth: number, 
    canvasHeight: number
  ): {
    left: boolean;
    right: boolean;
    top: boolean;
    bottom: boolean;
  } {
    return {
      left: obj.x <= 0,
      right: obj.x + obj.width >= canvasWidth,
      top: obj.y <= 0,
      bottom: obj.y + obj.height >= canvasHeight
    };
  }

  /**
   * 객체가 화면 밖으로 완전히 벗어났는지 확인
   */
  public isOutOfBounds(obj: GameObject, canvasWidth: number, canvasHeight: number): boolean {
    return (
      obj.x + obj.width < 0 ||  // 왼쪽으로 완전히 벗어남
      obj.x > canvasWidth ||    // 오른쪽으로 완전히 벗어남
      obj.y + obj.height < 0 || // 위쪽으로 완전히 벗어남
      obj.y > canvasHeight      // 아래쪽으로 완전히 벗어남
    );
  }

  /**
   * 두 객체 사이의 거리 계산
   */
  public getDistance(obj1: GameObject, obj2: GameObject): number {
    const centerX1 = obj1.x + obj1.width / 2;
    const centerY1 = obj1.y + obj1.height / 2;
    const centerX2 = obj2.x + obj2.width / 2;
    const centerY2 = obj2.y + obj2.height / 2;
    
    return Math.sqrt(
      Math.pow(centerX2 - centerX1, 2) + Math.pow(centerY2 - centerY1, 2)
    );
  }

  /**
   * 근접한 객체들을 찾기 (특정 거리 이내)
   */
  public findNearbyObjects(
    target: GameObject, 
    objects: GameObject[], 
    maxDistance: number
  ): { object: GameObject; distance: number; index: number }[] {
    const nearbyObjects: { object: GameObject; distance: number; index: number }[] = [];
    
    objects.forEach((obj, index) => {
      const distance = this.getDistance(target, obj);
      if (distance <= maxDistance) {
        nearbyObjects.push({ object: obj, distance, index });
      }
    });
    
    // 거리순으로 정렬
    return nearbyObjects.sort((a, b) => a.distance - b.distance);
  }

  /**
   * 충돌 후 반발 벡터 계산 (물리 시뮬레이션용)
   */
  public calculateBounceVector(
    obj1: GameObject, 
    obj2: GameObject
  ): { x: number; y: number } {
    const centerX1 = obj1.x + obj1.width / 2;
    const centerY1 = obj1.y + obj1.height / 2;
    const centerX2 = obj2.x + obj2.width / 2;
    const centerY2 = obj2.y + obj2.height / 2;
    
    const deltaX = centerX1 - centerX2;
    const deltaY = centerY1 - centerY2;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    if (distance === 0) {
      return { x: 0, y: 0 };
    }
    
    return {
      x: deltaX / distance,
      y: deltaY / distance
    };
  }

  /**
   * 디버그용 충돌 정보 출력
   */
  public debugCollision(obj1: GameObject, obj2: GameObject): void {
    const collision = this.getCollisionInfo(obj1, obj2);
    
    console.log('충돌 디버그 정보:', {
      hasCollision: collision.hasCollision,
      obj1: { x: obj1.x, y: obj1.y, width: obj1.width, height: obj1.height, type: obj1.type },
      obj2: { x: obj2.x, y: obj2.y, width: obj2.width, height: obj2.height, type: obj2.type },
      overlapX: collision.overlapX,
      overlapY: collision.overlapY,
      collisionPoint: collision.collisionPoint,
      distance: this.getDistance(obj1, obj2)
    });
  }

  /**
   * 성능 최적화를 위한 광범위 충돌 감지 (Broad Phase)
   * 먼 거리의 객체들은 미리 제외하여 정밀 충돌 감지 횟수를 줄입니다
   */
  public broadPhaseCollision(
    target: GameObject, 
    objects: GameObject[], 
    margin: number = 50
  ): GameObject[] {
    return objects.filter(obj => {
      const distance = this.getDistance(target, obj);
      return distance <= margin;
    });
  }
}
