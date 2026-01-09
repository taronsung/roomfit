import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Vector2D, Vector3D, Dimensions } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================
// Unit Conversion Utilities
// ============================================

export const PYEONG_TO_M2 = 3.30579; // 1 pyeong = 3.30579 m²
export const M2_TO_PYEONG = 1 / PYEONG_TO_M2;

export function pyeongToM2(pyeong: number): number {
  return pyeong * PYEONG_TO_M2;
}

export function m2ToPyeong(m2: number): number {
  return m2 * M2_TO_PYEONG;
}

export function mmToM(mm: number): number {
  return mm / 1000;
}

export function mToMm(m: number): number {
  return m * 1000;
}

export function formatDimension(value: number, unit: 'mm' | 'cm' | 'm' | 'pyeong'): string {
  switch (unit) {
    case 'mm':
      return `${Math.round(value * 1000)}mm`;
    case 'cm':
      return `${Math.round(value * 100)}cm`;
    case 'm':
      return `${value.toFixed(2)}m`;
    case 'pyeong':
      return `${m2ToPyeong(value).toFixed(1)}평`;
    default:
      return `${value.toFixed(2)}m`;
  }
}

// ============================================
// Geometry Utilities
// ============================================

export function distance2D(a: Vector2D, b: Vector2D): number {
  return Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2);
}

export function distance3D(a: Vector3D, b: Vector3D): number {
  return Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2 + (b.z - a.z) ** 2);
}

export function midpoint2D(a: Vector2D, b: Vector2D): Vector2D {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
}

export function midpoint3D(a: Vector3D, b: Vector3D): Vector3D {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: (a.z + b.z) / 2,
  };
}

export function normalizeAngle(angle: number): number {
  while (angle < 0) angle += Math.PI * 2;
  while (angle >= Math.PI * 2) angle -= Math.PI * 2;
  return angle;
}

export function snapToAngle(angle: number, snapAngle: number = Math.PI / 4): number {
  return Math.round(angle / snapAngle) * snapAngle;
}

export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

export function snapPosition(position: Vector3D, gridSize: number): Vector3D {
  return {
    x: snapToGrid(position.x, gridSize),
    y: position.y, // Don't snap Y (vertical)
    z: snapToGrid(position.z, gridSize),
  };
}

// ============================================
// Polygon Utilities
// ============================================

export function calculatePolygonArea(polygon: Vector2D[]): number {
  let area = 0;
  const n = polygon.length;
  
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += polygon[i].x * polygon[j].y;
    area -= polygon[j].x * polygon[i].y;
  }
  
  return Math.abs(area) / 2;
}

export function calculatePolygonCenter(polygon: Vector2D[]): Vector2D {
  const n = polygon.length;
  let cx = 0;
  let cy = 0;
  
  for (const point of polygon) {
    cx += point.x;
    cy += point.y;
  }
  
  return { x: cx / n, y: cy / n };
}

export function isPointInPolygon(point: Vector2D, polygon: Vector2D[]): boolean {
  let inside = false;
  const n = polygon.length;
  
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    
    if (((yi > point.y) !== (yj > point.y)) &&
        (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  
  return inside;
}

// ============================================
// Collision Detection
// ============================================

export function checkBoxCollision(
  box1: { position: Vector3D; dimensions: Dimensions },
  box2: { position: Vector3D; dimensions: Dimensions }
): boolean {
  const halfWidth1 = box1.dimensions.width / 2;
  const halfDepth1 = box1.dimensions.depth / 2;
  const halfWidth2 = box2.dimensions.width / 2;
  const halfDepth2 = box2.dimensions.depth / 2;
  
  const minX1 = box1.position.x - halfWidth1;
  const maxX1 = box1.position.x + halfWidth1;
  const minZ1 = box1.position.z - halfDepth1;
  const maxZ1 = box1.position.z + halfDepth1;
  
  const minX2 = box2.position.x - halfWidth2;
  const maxX2 = box2.position.x + halfWidth2;
  const minZ2 = box2.position.z - halfDepth2;
  const maxZ2 = box2.position.z + halfDepth2;
  
  return !(maxX1 < minX2 || minX1 > maxX2 || maxZ1 < minZ2 || minZ1 > maxZ2);
}

// ============================================
// ID Generation
// ============================================

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================
// Color Utilities
// ============================================

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

export function rgbToHex(r: number, g: number, b: number): string {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// ============================================
// Debounce & Throttle
// ============================================

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
