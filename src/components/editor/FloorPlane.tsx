'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent } from '@react-three/fiber';
import { useEditorStore } from '@/stores/editor-store';

interface FloorPlaneProps {
  onPointerMissed?: () => void;
}

export function FloorPlane({ onPointerMissed }: FloorPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { setDraggedItemId, isDragging, draggedItemId, moveFurniture, scene } = useEditorStore();

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (isDragging && draggedItemId) {
      event.stopPropagation();
      const point = event.point;
      
      const item = scene.furniture.find(f => f.id === draggedItemId);
      if (item) {
        moveFurniture(draggedItemId, {
          x: point.x,
          y: item.transform.position.y,
          z: point.z,
        });
      }
    }
  };

  const handlePointerUp = () => {
    if (isDragging) {
      useEditorStore.getState().setIsDragging(false);
      useEditorStore.getState().setDraggedItemId(null);
    }
  };

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial 
        color="#e8e4de"
        roughness={0.8}
        metalness={0}
        transparent
        opacity={0.5}
      />
    </mesh>
  );
}
