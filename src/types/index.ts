// Core Types for RoomFit 3D Interior Design Platform

import { Vector3, Euler } from 'three';

// ============================================
// Basic Types
// ============================================

export interface Vector2D {
  x: number;
  y: number;
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Transform {
  position: Vector3D;
  rotation: Vector3D; // Euler angles in radians
  scale: Vector3D;
}

export interface BoundingBox {
  min: Vector3D;
  max: Vector3D;
}

export interface Dimensions {
  width: number;  // X axis
  height: number; // Y axis
  depth: number;  // Z axis
}

// ============================================
// Room & Wall Types
// ============================================

export interface WallOpening {
  id: string;
  type: 'door' | 'window';
  position: number; // Position along wall (0-1)
  width: number;
  height: number;
  sillHeight: number; // Height from floor (for windows)
}

export interface Wall {
  id: string;
  start: Vector2D;
  end: Vector2D;
  height: number;
  thickness: number;
  openings: WallOpening[];
  materialId: string;
}

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  polygon: Vector2D[]; // 2D boundary points
  walls: Wall[];
  ceilingHeight: number; // 층고
  floorMaterialId: string;
  ceilingMaterialId: string;
}

export type RoomType = 
  | 'living_room'
  | 'bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'balcony'
  | 'entrance'
  | 'storage'
  | 'other';

// ============================================
// Furniture Types
// ============================================

export interface FurnitureItem {
  id: string;
  catalogId: string;
  name: string;
  transform: Transform;
  materialVariants?: Record<string, string>;
  groupId?: string;
  locked: boolean;
  modelUrl?: string;
}

export interface FurnitureCatalogItem {
  id: string;
  name: string;
  nameKo: string;
  category: FurnitureCategory;
  subcategory: string;
  dimensions: Dimensions;
  modelUrl?: string; // GLB file URL
  thumbnailUrl: string;
  defaultMaterials: Record<string, string>;
  price?: {
    min: number;
    max: number;
    currency: string;
  };
  brand?: string;
  tags: string[];
}

export type FurnitureCategory = 
  | 'seating'
  | 'tables'
  | 'storage'
  | 'beds'
  | 'lighting'
  | 'decor'
  | 'appliances'
  | 'bathroom'
  | 'outdoor';

// ============================================
// Material Types
// ============================================

export interface Material {
  id: string;
  name: string;
  nameKo: string;
  type: MaterialType;
  color?: string;
  textureUrl?: string;
  normalMapUrl?: string;
  roughness: number;
  metalness: number;
  category: MaterialCategory;
}

export type MaterialType = 'color' | 'texture' | 'procedural';

export type MaterialCategory = 
  | 'wall_paint'
  | 'wallpaper'
  | 'wood_floor'
  | 'tile'
  | 'carpet'
  | 'concrete'
  | 'fabric'
  | 'metal'
  | 'glass';

// ============================================
// Project & Scene Types
// ============================================

export interface Project {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  scene: Scene;
  thumbnail?: string;
}

export interface Scene {
  version: number;
  rooms: Room[];
  furniture: FurnitureItem[];
  materials: Material[];
  cameraPresets: CameraPreset[];
  settings: SceneSettings;
}

export interface SceneSettings {
  unitSystem: 'mm' | 'cm' | 'm' | 'pyeong';
  gridSize: number;
  snapToGrid: boolean;
  snapToWall: boolean;
  showMeasurements: boolean;
  ambientLightIntensity: number;
  sunLightIntensity: number;
}

export interface CameraPreset {
  id: string;
  name: string;
  position: Vector3D;
  target: Vector3D;
  fov: number;
}

// ============================================
// UI State Types
// ============================================

export type EditorMode = '2d' | '3d';
export type EditorTool = 
  | 'select'
  | 'move'
  | 'rotate'
  | 'scale'
  | 'draw_wall'
  | 'draw_room'
  | 'place_door'
  | 'place_window'
  | 'place_furniture'
  | 'measure'
  | 'walkthrough';

export interface SelectionState {
  type: 'none' | 'furniture' | 'wall' | 'room' | 'opening';
  ids: string[];
}

// ============================================
// Action Types (for undo/redo)
// ============================================

export type ActionType = 
  | 'ADD_FURNITURE'
  | 'REMOVE_FURNITURE'
  | 'MOVE_FURNITURE'
  | 'ROTATE_FURNITURE'
  | 'SCALE_FURNITURE'
  | 'ADD_ROOM'
  | 'REMOVE_ROOM'
  | 'MODIFY_ROOM'
  | 'ADD_WALL'
  | 'REMOVE_WALL'
  | 'MODIFY_WALL'
  | 'CHANGE_MATERIAL'
  | 'GROUP_ITEMS'
  | 'UNGROUP_ITEMS';

export interface Action {
  type: ActionType;
  payload: unknown;
  timestamp: number;
}

// ============================================
// Template Types
// ============================================

export interface ApartmentTemplate {
  id: string;
  name: string;
  nameKo: string;
  pyeong: number;
  thumbnail: string;
  description: string;
  rooms: Room[];
  defaultFurniture?: FurnitureItem[];
}
