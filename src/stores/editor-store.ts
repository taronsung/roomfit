import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { 
  Scene, 
  Room, 
  FurnitureItem, 
  EditorMode, 
  EditorTool, 
  SelectionState,
  SceneSettings,
  Vector3D,
  CameraPreset,
  Action,
  Transform
} from '@/types';
import { generateId, snapPosition, checkBoxCollision } from '@/lib/utils';
import { getFurnitureById } from '@/data/furniture-catalog';

interface EditorState {
  scene: Scene;
  mode: EditorMode;
  tool: EditorTool;
  selection: SelectionState;
  isLoading: boolean;
  
  history: Action[];
  historyIndex: number;
  
  hoveredId: string | null;
  isDragging: boolean;
  draggedItemId: string | null;
  
  cameraPosition: Vector3D;
  cameraTarget: Vector3D;
  
  showGrid: boolean;
  showMeasurements: boolean;
  isWalkthroughMode: boolean;
}

interface EditorActions {
  setMode: (mode: EditorMode) => void;
  setTool: (tool: EditorTool) => void;
  
  addFurniture: (catalogId: string, name: string, dimensions: { width: number; height: number; depth: number }, position?: Vector3D) => string;
  removeFurniture: (id: string) => void;
  updateFurniture: (id: string, updates: Partial<FurnitureItem>) => void;
  moveFurniture: (id: string, position: Vector3D) => void;
  rotateFurniture: (id: string, rotation: Vector3D) => void;
  duplicateFurniture: (id: string) => void;
  
  addRoom: (room: Omit<Room, 'id'>) => string;
  removeRoom: (id: string) => void;
  updateRoom: (id: string, updates: Partial<Room>) => void;
  updateRoomCeilingHeight: (id: string, height: number) => void;
  
  setSelection: (selection: SelectionState) => void;
  clearSelection: () => void;
  
  setHoveredId: (id: string | null) => void;
  setIsDragging: (isDragging: boolean) => void;
  setDraggedItemId: (id: string | null) => void;
  
  setCameraPosition: (position: Vector3D) => void;
  setCameraTarget: (target: Vector3D) => void;
  saveCameraPreset: (name: string) => void;
  loadCameraPreset: (id: string) => void;
  
  setShowGrid: (show: boolean) => void;
  setShowMeasurements: (show: boolean) => void;
  setWalkthroughMode: (enabled: boolean) => void;
  
  updateSettings: (settings: Partial<SceneSettings>) => void;
  
  undo: () => void;
  redo: () => void;
  
  loadScene: (scene: Scene) => void;
  resetScene: () => void;
  exportScene: () => Scene;
}

const defaultSettings: SceneSettings = {
  unitSystem: 'm',
  gridSize: 0.5,
  snapToGrid: true,
  snapToWall: true,
  showMeasurements: true,
  ambientLightIntensity: 0.6,
  sunLightIntensity: 1.0,
};

const createDefaultScene = (): Scene => ({
  version: 1,
  rooms: [],
  furniture: [],
  materials: [],
  cameraPresets: [
    {
      id: 'default-top',
      name: 'Top View',
      position: { x: 0, y: 10, z: 0 },
      target: { x: 0, y: 0, z: 0 },
      fov: 50,
    },
    {
      id: 'default-perspective',
      name: 'Perspective',
      position: { x: 8, y: 6, z: 8 },
      target: { x: 0, y: 0, z: 0 },
      fov: 50,
    },
  ],
  settings: defaultSettings,
});

const initialState: EditorState = {
  scene: createDefaultScene(),
  mode: '3d',
  tool: 'select',
  selection: { type: 'none', ids: [] },
  isLoading: false,
  history: [],
  historyIndex: -1,
  hoveredId: null,
  isDragging: false,
  draggedItemId: null,
  cameraPosition: { x: 8, y: 6, z: 8 },
  cameraTarget: { x: 0, y: 0, z: 0 },
  showGrid: true,
  showMeasurements: true,
  isWalkthroughMode: false,
};

export const useEditorStore = create<EditorState & EditorActions>()(
  immer((set, get) => ({
    ...initialState,

    setMode: (mode) => set({ mode }),
    setTool: (tool) => set({ tool }),

    addFurniture: (catalogId, name, dimensions, position) => {
      const id = generateId();
      const settings = get().scene.settings;
      
      let finalPosition = position || { x: 0, y: 0, z: 0 };
      if (settings.snapToGrid) {
        finalPosition = snapPosition(finalPosition, settings.gridSize);
      }
      finalPosition.y = dimensions.height / 2;
      
      const newItem: FurnitureItem = {
        id,
        catalogId,
        name,
        transform: {
          position: finalPosition,
          rotation: { x: 0, y: 0, z: 0 },
          scale: { x: 1, y: 1, z: 1 },
        },
        locked: false,
      };

      set((state) => {
        state.scene.furniture.push(newItem);
        state.selection = { type: 'furniture', ids: [id] };
      });

      return id;
    },

    removeFurniture: (id) => {
      set((state) => {
        state.scene.furniture = state.scene.furniture.filter((f) => f.id !== id);
        if (state.selection.ids.includes(id)) {
          state.selection = { type: 'none', ids: [] };
        }
      });
    },

    updateFurniture: (id, updates) => {
      set((state) => {
        const item = state.scene.furniture.find((f) => f.id === id);
        if (item) {
          Object.assign(item, updates);
        }
      });
    },

    moveFurniture: (id, position) => {
      const state = get();
      const settings = state.scene.settings;
      const item = state.scene.furniture.find((f) => f.id === id);
      if (!item) return;

      let finalPosition = { ...position };
      
      if (settings.snapToGrid) {
        finalPosition = snapPosition(finalPosition, settings.gridSize);
      }

      finalPosition.y = item.transform.position.y;

      const catalogItem = getFurnitureById(item.catalogId);
      const dims = catalogItem?.dimensions || { width: 1, height: 1, depth: 1 };
      
      const movingBox = {
        position: finalPosition,
        dimensions: dims,
      };

      const hasCollision = state.scene.furniture.some((other) => {
        if (other.id === id) return false;
        
        const otherCatalog = getFurnitureById(other.catalogId);
        const otherDims = otherCatalog?.dimensions || { width: 1, height: 1, depth: 1 };
        
        return checkBoxCollision(movingBox, {
          position: other.transform.position,
          dimensions: otherDims,
        });
      });

      if (hasCollision) return;

      set((s) => {
        const furniture = s.scene.furniture.find((f) => f.id === id);
        if (furniture) {
          furniture.transform.position = finalPosition;
        }
      });
    },

    rotateFurniture: (id, rotation) => {
      set((state) => {
        const item = state.scene.furniture.find((f) => f.id === id);
        if (item) {
          item.transform.rotation = rotation;
        }
      });
    },

    duplicateFurniture: (id) => {
      const state = get();
      const item = state.scene.furniture.find((f) => f.id === id);
      if (!item) return;

      const newId = generateId();
      const newItem: FurnitureItem = {
        ...JSON.parse(JSON.stringify(item)),
        id: newId,
        transform: {
          ...item.transform,
          position: {
            x: item.transform.position.x + 0.5,
            y: item.transform.position.y,
            z: item.transform.position.z + 0.5,
          },
        },
      };

      set((state) => {
        state.scene.furniture.push(newItem);
        state.selection = { type: 'furniture', ids: [newId] };
      });
    },

    addRoom: (roomData) => {
      const id = generateId();
      const newRoom: Room = { ...roomData, id };

      set((state) => {
        state.scene.rooms.push(newRoom);
      });

      return id;
    },

    removeRoom: (id) => {
      set((state) => {
        state.scene.rooms = state.scene.rooms.filter((r) => r.id !== id);
        if (state.selection.ids.includes(id)) {
          state.selection = { type: 'none', ids: [] };
        }
      });
    },

    updateRoom: (id, updates) => {
      set((state) => {
        const room = state.scene.rooms.find((r) => r.id === id);
        if (room) {
          Object.assign(room, updates);
        }
      });
    },

    updateRoomCeilingHeight: (id, height) => {
      set((state) => {
        const room = state.scene.rooms.find((r) => r.id === id);
        if (room) {
          room.ceilingHeight = height;
        }
      });
    },

    setSelection: (selection) => set({ selection }),
    clearSelection: () => set({ selection: { type: 'none', ids: [] } }),

    setHoveredId: (id) => set({ hoveredId: id }),
    setIsDragging: (isDragging) => set({ isDragging }),
    setDraggedItemId: (id) => set({ draggedItemId: id }),

    setCameraPosition: (position) => set({ cameraPosition: position }),
    setCameraTarget: (target) => set({ cameraTarget: target }),

    saveCameraPreset: (name) => {
      const { cameraPosition, cameraTarget } = get();
      const preset: CameraPreset = {
        id: generateId(),
        name,
        position: cameraPosition,
        target: cameraTarget,
        fov: 50,
      };

      set((state) => {
        state.scene.cameraPresets.push(preset);
      });
    },

    loadCameraPreset: (id) => {
      const preset = get().scene.cameraPresets.find((p) => p.id === id);
      if (preset) {
        set({
          cameraPosition: preset.position,
          cameraTarget: preset.target,
        });
      }
    },

    setShowGrid: (show) => set({ showGrid: show }),
    setShowMeasurements: (show) => set({ showMeasurements: show }),
    setWalkthroughMode: (enabled) => set({ isWalkthroughMode: enabled }),

    updateSettings: (settings) => {
      set((state) => {
        Object.assign(state.scene.settings, settings);
      });
    },

    undo: () => {
      const { historyIndex, history } = get();
      if (historyIndex < 0) return;
      set({ historyIndex: historyIndex - 1 });
    },

    redo: () => {
      const { historyIndex, history } = get();
      if (historyIndex >= history.length - 1) return;
      set({ historyIndex: historyIndex + 1 });
    },

    loadScene: (scene) => {
      set((state) => {
        state.scene = scene;
        state.selection = { type: 'none', ids: [] };
      });
    },

    resetScene: () => {
      set((state) => {
        state.scene = createDefaultScene();
        state.selection = { type: 'none', ids: [] };
      });
    },

    exportScene: () => {
      return JSON.parse(JSON.stringify(get().scene));
    },
  }))
);

export const getSelectedFurniture = () => {
  const state = useEditorStore.getState();
  if (state.selection.type !== 'furniture') return [];
  return state.scene.furniture.filter((f) => state.selection.ids.includes(f.id));
};

export const getSelectedRoom = () => {
  const state = useEditorStore.getState();
  if (state.selection.type !== 'room') return null;
  return state.scene.rooms.find((r) => state.selection.ids.includes(r.id)) || null;
};
