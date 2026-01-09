'use client';

import { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { TransformControls } from '@react-three/drei';
import { useEditorStore } from '@/stores/editor-store';
import { getFurnitureById } from '@/data/furniture-catalog';

interface TransformGizmoProps {
  furnitureRefs: Map<string, THREE.Object3D>;
}

export function TransformGizmo({ furnitureRefs }: TransformGizmoProps) {
  const { selection, scene, tool, moveFurniture, rotateFurniture, updateFurniture } = useEditorStore();
  const controlsRef = useRef<any>(null);
  
  const selectedFurnitureId = selection.type === 'furniture' && selection.ids.length === 1 
    ? selection.ids[0] 
    : null;
  
  const selectedObject = selectedFurnitureId ? furnitureRefs.get(selectedFurnitureId) : null;
  const selectedItem = selectedFurnitureId 
    ? scene.furniture.find(f => f.id === selectedFurnitureId)
    : null;

  const getTransformMode = (): 'translate' | 'rotate' | 'scale' => {
    if (tool === 'move') return 'translate';
    if (tool === 'rotate') return 'rotate';
    return 'translate';
  };

  const handleObjectChange = useCallback(() => {
    if (!controlsRef.current || !selectedFurnitureId || !selectedObject) return;
    
    const position = selectedObject.position;
    const rotation = selectedObject.rotation;
    
    moveFurniture(selectedFurnitureId, {
      x: position.x,
      y: position.y,
      z: position.z,
    });
    
    rotateFurniture(selectedFurnitureId, {
      x: rotation.x,
      y: rotation.y,
      z: rotation.z,
    });
  }, [selectedFurnitureId, selectedObject, moveFurniture, rotateFurniture]);

  useEffect(() => {
    if (!controlsRef.current) return;
    
    const controls = controlsRef.current;
    controls.addEventListener('objectChange', handleObjectChange);
    
    return () => {
      controls.removeEventListener('objectChange', handleObjectChange);
    };
  }, [handleObjectChange]);

  if (!selectedObject || !selectedItem || selectedItem.locked) {
    return null;
  }

  const mode = getTransformMode();
  const gridSize = scene.settings.gridSize;
  const snapEnabled = scene.settings.snapToGrid;

  return (
    <TransformControls
      ref={controlsRef}
      object={selectedObject}
      mode={mode}
      translationSnap={snapEnabled ? gridSize : undefined}
      rotationSnap={Math.PI / 12}
      showX={mode !== 'rotate' || true}
      showY={mode === 'rotate'}
      showZ={mode !== 'rotate' || true}
      size={0.8}
    />
  );
}
