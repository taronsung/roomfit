'use client';

import { useRef, useState, useCallback, useEffect, Suspense } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { FurnitureItem } from '@/types';
import { useEditorStore } from '@/stores/editor-store';
import { getFurnitureById } from '@/data/furniture-catalog';
import { getMaterialById } from '@/data/materials';

const DRAG_THRESHOLD_PX = 5;

function GltfModel({ 
  url, 
  dimensions 
}: { 
  url: string; 
  dimensions: { width: number; height: number; depth: number };
}) {
  const { scene } = useGLTF(url);
  const clonedScene = scene.clone();
  
  const box = new THREE.Box3().setFromObject(clonedScene);
  const modelSize = box.getSize(new THREE.Vector3());
  
  const scaleX = dimensions.width / modelSize.x;
  const scaleY = dimensions.height / modelSize.y;
  const scaleZ = dimensions.depth / modelSize.z;
  const uniformScale = Math.min(scaleX, scaleY, scaleZ);
  
  clonedScene.scale.setScalar(uniformScale);
  
  const scaledBox = new THREE.Box3().setFromObject(clonedScene);
  const yOffset = -scaledBox.min.y;
  clonedScene.position.y = yOffset;
  
  return <primitive object={clonedScene} />;
}

import { 
  Sofa, 
  DiningChair, 
  DiningTable, 
  CoffeeTable,
  Bed,
  FloorLamp,
  TableLamp,
  Plant,
  Rug,
  TV,
  Bookshelf
} from '@/components/furniture/FurnitureModels';

interface FurnitureMeshProps {
  item: FurnitureItem;
  isSelected: boolean;
  onRefReady?: (id: string, ref: THREE.Group) => void;
  onRefDispose?: (id: string) => void;
}

function getFurnitureComponent(catalogId: string, dimensions: { width: number; height: number; depth: number }, color: string) {
  if (catalogId.includes('sofa-3seat')) {
    return <Sofa width={dimensions.width} height={dimensions.height} depth={dimensions.depth} color={color} seats={3} />;
  }
  if (catalogId.includes('sofa-2seat')) {
    return <Sofa width={dimensions.width} height={dimensions.height} depth={dimensions.depth} color={color} seats={2} />;
  }
  if (catalogId.includes('armchair')) {
    return <Sofa width={dimensions.width} height={dimensions.height} depth={dimensions.depth} color={color} seats={1} />;
  }
  if (catalogId.includes('dining-chair') || catalogId.includes('office-chair')) {
    return <DiningChair width={dimensions.width} height={dimensions.height} depth={dimensions.depth} color={color} />;
  }
  if (catalogId.includes('dining-table')) {
    return <DiningTable width={dimensions.width} height={dimensions.height} depth={dimensions.depth} topColor={color} />;
  }
  if (catalogId.includes('coffee-table')) {
    return <CoffeeTable width={dimensions.width} height={dimensions.height} depth={dimensions.depth} topColor={color} />;
  }
  if (catalogId.includes('side-table') || catalogId.includes('nightstand')) {
    return <CoffeeTable width={dimensions.width} height={dimensions.height} depth={dimensions.depth} topColor={color} />;
  }
  if (catalogId.includes('desk')) {
    return <DiningTable width={dimensions.width} height={dimensions.height} depth={dimensions.depth} topColor={color} />;
  }
  if (catalogId.includes('bed-queen') || catalogId.includes('bed-king')) {
    return <Bed width={dimensions.width} height={dimensions.height} depth={dimensions.depth} frameColor="#C4A35A" beddingColor="#E8E4DE" />;
  }
  if (catalogId.includes('bed-single')) {
    return <Bed width={dimensions.width} height={dimensions.height} depth={dimensions.depth} frameColor="#FFFFFF" beddingColor="#B8C5D6" />;
  }
  if (catalogId.includes('floor-lamp')) {
    return <FloorLamp height={dimensions.height} shadeColor="#FFF8DC" />;
  }
  if (catalogId.includes('table-lamp')) {
    return <TableLamp height={dimensions.height} shadeColor="#FFFFFF" />;
  }
  if (catalogId.includes('plant-large')) {
    return <Plant height={dimensions.height} potColor="#E8E4DE" />;
  }
  if (catalogId.includes('plant-small')) {
    return <Plant height={dimensions.height} potColor="#E2725B" />;
  }
  if (catalogId.includes('rug')) {
    return <Rug width={dimensions.width} depth={dimensions.depth} color={color} />;
  }
  if (catalogId.includes('tv-')) {
    return <TV width={dimensions.width} height={dimensions.height} />;
  }
  if (catalogId.includes('bookshelf')) {
    return <Bookshelf width={dimensions.width} height={dimensions.height} depth={dimensions.depth} color={color} />;
  }
  if (catalogId.includes('tv-stand')) {
    return <DiningTable width={dimensions.width} height={dimensions.height} depth={dimensions.depth} topColor="#5C4033" />;
  }
  if (catalogId.includes('wardrobe') || catalogId.includes('dresser') || catalogId.includes('shoe-cabinet')) {
    return <Bookshelf width={dimensions.width} height={dimensions.height} depth={dimensions.depth} color="#FAFAFA" />;
  }
  
  return null;
}

export function FurnitureMesh({ item, isSelected, onRefReady, onRefDispose }: FurnitureMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const isDragPending = useRef(false);

  useEffect(() => {
    if (groupRef.current && onRefReady) {
      onRefReady(item.id, groupRef.current);
    }
    return () => {
      if (onRefDispose) {
        onRefDispose(item.id);
      }
    };
  }, [item.id, onRefReady, onRefDispose]);
  
  const { 
    setSelection, 
    setIsDragging, 
    setDraggedItemId,
    tool,
    setHoveredId 
  } = useEditorStore();

  const catalogItem = getFurnitureById(item.catalogId);
  const dimensions = catalogItem?.dimensions || { width: 1, height: 1, depth: 1 };

  const defaultMaterialId = catalogItem?.defaultMaterials?.fabric || 
                           catalogItem?.defaultMaterials?.all ||
                           catalogItem?.defaultMaterials?.top ||
                           Object.values(catalogItem?.defaultMaterials || {})[0];
  const material = getMaterialById(defaultMaterialId || 'gray-fabric');
  const color = material?.color || '#808080';

  const modelUrl = item.modelUrl || catalogItem?.modelUrl;
  const furnitureComponent = modelUrl ? null : getFurnitureComponent(item.catalogId, dimensions, color);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!item.locked) {
      setSelection({ type: 'furniture', ids: [item.id] });
    }
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!item.locked && (tool === 'select' || tool === 'move')) {
      setSelection({ type: 'furniture', ids: [item.id] });
      pointerDownPos.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
      isDragPending.current = true;
      document.body.style.cursor = 'grabbing';
    }
  };

  const handlePointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isDragPending.current || !pointerDownPos.current) return;
    
    const dx = e.nativeEvent.clientX - pointerDownPos.current.x;
    const dy = e.nativeEvent.clientY - pointerDownPos.current.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance >= DRAG_THRESHOLD_PX) {
      isDragPending.current = false;
      setIsDragging(true);
      setDraggedItemId(item.id);
    }
  }, [item.id, setIsDragging, setDraggedItemId]);

  const handlePointerUp = useCallback(() => {
    pointerDownPos.current = null;
    isDragPending.current = false;
    document.body.style.cursor = hovered ? 'grab' : 'auto';
  }, [hovered]);

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    setHoveredId(item.id);
    if (!isDragPending.current) {
      document.body.style.cursor = item.locked ? 'not-allowed' : 'grab';
    }
  };

  const handlePointerOut = () => {
    setHovered(false);
    setHoveredId(null);
    if (!isDragPending.current) {
      document.body.style.cursor = 'auto';
    }
  };

  const yOffset = item.catalogId.includes('rug') ? 0 : 0;

  return (
    <group
      ref={groupRef}
      position={[
        item.transform.position.x,
        yOffset,
        item.transform.position.z,
      ]}
      rotation={[
        item.transform.rotation.x,
        item.transform.rotation.y,
        item.transform.rotation.z,
      ]}
      scale={[
        item.transform.scale.x,
        item.transform.scale.y,
        item.transform.scale.z,
      ]}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {modelUrl ? (
        <Suspense fallback={
          <mesh castShadow receiveShadow position={[0, dimensions.height / 2, 0]}>
            <boxGeometry args={[dimensions.width, dimensions.height, dimensions.depth]} />
            <meshStandardMaterial color="#cccccc" transparent opacity={0.5} />
          </mesh>
        }>
          <GltfModel url={modelUrl} dimensions={dimensions} />
        </Suspense>
      ) : furnitureComponent || (
        <mesh castShadow receiveShadow position={[0, dimensions.height / 2, 0]}>
          <boxGeometry args={[dimensions.width, dimensions.height, dimensions.depth]} />
          <meshStandardMaterial
            color={isSelected ? '#4CAF50' : hovered ? '#64B5F6' : color}
            roughness={material?.roughness || 0.5}
            metalness={material?.metalness || 0}
          />
        </mesh>
      )}

      {(isSelected || hovered) && (
        <mesh position={[0, dimensions.height / 2, 0]}>
          <boxGeometry args={[dimensions.width + 0.05, dimensions.height + 0.05, dimensions.depth + 0.05]} />
          <meshBasicMaterial
            color={isSelected ? '#4CAF50' : '#2196F3'}
            transparent
            opacity={0.15}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {isSelected && (
        <group position={[0, dimensions.height + 0.1, 0]}>
          <mesh>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#4CAF50" />
          </mesh>
        </group>
      )}
    </group>
  );
}
