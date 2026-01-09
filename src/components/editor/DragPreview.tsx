'use client';

import * as THREE from 'three';
import { useEditorStore } from '@/stores/editor-store';
import { getFurnitureById } from '@/data/furniture-catalog';
import { snapPosition } from '@/lib/utils';

export function DragPreview() {
  const { isDragging, draggedItemId, scene } = useEditorStore();
  
  if (!isDragging || !draggedItemId) return null;
  
  const item = scene.furniture.find(f => f.id === draggedItemId);
  if (!item) return null;
  
  const catalogItem = getFurnitureById(item.catalogId);
  const dimensions = catalogItem?.dimensions || { width: 1, height: 1, depth: 1 };
  
  const snappedPosition = scene.settings.snapToGrid
    ? snapPosition(item.transform.position, scene.settings.gridSize)
    : item.transform.position;

  return (
    <group
      position={[snappedPosition.x, 0, snappedPosition.z]}
      rotation={[item.transform.rotation.x, item.transform.rotation.y, item.transform.rotation.z]}
    >
      <mesh position={[0, dimensions.height / 2, 0]}>
        <boxGeometry args={[dimensions.width + 0.02, dimensions.height + 0.02, dimensions.depth + 0.02]} />
        <meshBasicMaterial
          color="#22c55e"
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      
      <lineSegments position={[0, dimensions.height / 2, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(dimensions.width, dimensions.height, dimensions.depth)]} />
        <lineBasicMaterial color="#16a34a" linewidth={2} />
      </lineSegments>
      
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[dimensions.width + 0.1, dimensions.depth + 0.1]} />
        <meshBasicMaterial
          color="#22c55e"
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
