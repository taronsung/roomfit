'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  Grid, 
  Environment, 
  ContactShadows,
  PerspectiveCamera,
  Sky,
  Bounds,
  useBounds
} from '@react-three/drei';
import { Suspense, useRef, useEffect, useCallback, useState, useMemo } from 'react';
import * as THREE from 'three';
import { useEditorStore } from '@/stores/editor-store';
import { RoomMesh } from './RoomMesh';
import { FurnitureMesh } from './FurnitureMesh';
import { FloorPlane } from './FloorPlane';
import { Sunlight, Ground, OutdoorEnvironment, RoomAmbience } from './Environment3D';
import { getFurnitureById } from '@/data/furniture-catalog';
import { TransformGizmo } from './TransformGizmo';
import { DragPreview } from './DragPreview';

function LoadingFallback() {
  return (
    <mesh position={[0, 1, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#cccccc" />
    </mesh>
  );
}

function SelectionFocusManager({ 
  controlsRef, 
  focusTrigger 
}: { 
  controlsRef: React.RefObject<any>;
  focusTrigger: number;
}) {
  const bounds = useBounds();
  const { selection, scene } = useEditorStore();
  
  useEffect(() => {
    if (focusTrigger === 0) return;
    
    const PADDING = 2;
    
    if (selection.type === 'furniture' && selection.ids.length > 0) {
      const selectedItem = scene.furniture.find(f => selection.ids.includes(f.id));
      if (selectedItem) {
        const catalogItem = getFurnitureById(selectedItem.catalogId);
        const dims = catalogItem?.dimensions || { width: 1, height: 1, depth: 1 };
        const pos = selectedItem.transform.position;
        
        const box = new THREE.Box3(
          new THREE.Vector3(
            pos.x - dims.width / 2 - PADDING,
            0,
            pos.z - dims.depth / 2 - PADDING
          ),
          new THREE.Vector3(
            pos.x + dims.width / 2 + PADDING,
            dims.height + PADDING,
            pos.z + dims.depth / 2 + PADDING
          )
        );
        
        bounds.refresh(box).fit();
      }
    } else if (selection.type === 'room' && selection.ids.length > 0) {
      const selectedRoom = scene.rooms.find(r => selection.ids.includes(r.id));
      if (selectedRoom && selectedRoom.polygon.length > 0) {
        const xs = selectedRoom.polygon.map(p => p.x);
        const ys = selectedRoom.polygon.map(p => p.y);
        
        const box = new THREE.Box3(
          new THREE.Vector3(Math.min(...xs) - PADDING, 0, Math.min(...ys) - PADDING),
          new THREE.Vector3(Math.max(...xs) + PADDING, selectedRoom.ceilingHeight + PADDING, Math.max(...ys) + PADDING)
        );
        
        bounds.refresh(box).fit();
      }
    }
  }, [focusTrigger, selection, scene, bounds]);
  
  return null;
}

function SelectionTargetUpdater({ 
  controlsRef 
}: { 
  controlsRef: React.RefObject<any>;
}) {
  const { selection, scene } = useEditorStore();
  
  useEffect(() => {
    if (!controlsRef.current) return;
    
    let targetX = 3, targetZ = 3;
    
    if (selection.type === 'furniture' && selection.ids.length > 0) {
      const selectedItem = scene.furniture.find(f => selection.ids.includes(f.id));
      if (selectedItem) {
        targetX = selectedItem.transform.position.x;
        targetZ = selectedItem.transform.position.z;
      }
    } else if (selection.type === 'room' && selection.ids.length > 0) {
      const selectedRoom = scene.rooms.find(r => selection.ids.includes(r.id));
      if (selectedRoom && selectedRoom.polygon.length > 0) {
        const xs = selectedRoom.polygon.map(p => p.x);
        const ys = selectedRoom.polygon.map(p => p.y);
        targetX = (Math.min(...xs) + Math.max(...xs)) / 2;
        targetZ = (Math.min(...ys) + Math.max(...ys)) / 2;
      }
    } else if (scene.rooms.length > 0) {
      const firstRoom = scene.rooms[0];
      if (firstRoom.polygon.length > 0) {
        const xs = firstRoom.polygon.map(p => p.x);
        const ys = firstRoom.polygon.map(p => p.y);
        targetX = (Math.min(...xs) + Math.max(...xs)) / 2;
        targetZ = (Math.min(...ys) + Math.max(...ys)) / 2;
      }
    }
    
    controlsRef.current.target.set(targetX, 0, targetZ);
    controlsRef.current.update();
  }, [selection, scene, controlsRef]);
  
  return null;
}

function SceneContent({ focusTrigger }: { focusTrigger: number }) {
  const { scene, showGrid, selection, clearSelection } = useEditorStore();
  const controlsRef = useRef<any>(null);
  const [furnitureRefs] = useState(() => new Map<string, THREE.Object3D>());
  
  const handleFurnitureRefReady = useCallback((id: string, ref: THREE.Group) => {
    furnitureRefs.set(id, ref);
  }, [furnitureRefs]);
  
  const handleFurnitureRefDispose = useCallback((id: string) => {
    furnitureRefs.delete(id);
  }, [furnitureRefs]);

  return (
    <>
      <PerspectiveCamera makeDefault position={[12, 8, 12]} fov={45} />
      
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={60}
        maxPolarAngle={Math.PI / 2 - 0.05}
        enablePan={true}
        panSpeed={0.8}
        rotateSpeed={0.5}
      />
      
      <SelectionTargetUpdater controlsRef={controlsRef} />
      
      <Bounds fit clip observe margin={1.5}>
        <SelectionFocusManager controlsRef={controlsRef} focusTrigger={focusTrigger} />
      </Bounds>

      <Sunlight intensity={1.2} position={[20, 25, 15]} />
      <RoomAmbience />

      <Sky
        distance={450000}
        sunPosition={[100, 40, 100]}
        inclination={0.55}
        azimuth={0.25}
      />

      {showGrid && (
        <Grid
          args={[100, 100]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#d4d4d4"
          sectionSize={5}
          sectionThickness={1.5}
          sectionColor="#a3a3a3"
          fadeDistance={40}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid={true}
          position={[0, 0.002, 0]}
        />
      )}

      <Ground size={80} />
      <OutdoorEnvironment />

      <FloorPlane onPointerMissed={clearSelection} />

      {scene.rooms.map((room) => (
        <RoomMesh key={room.id} room={room} />
      ))}

      {scene.furniture.map((item) => (
        <FurnitureMesh 
          key={item.id} 
          item={item}
          isSelected={selection.type === 'furniture' && selection.ids.includes(item.id)}
          onRefReady={handleFurnitureRefReady}
          onRefDispose={handleFurnitureRefDispose}
        />
      ))}
      
      <TransformGizmo furnitureRefs={furnitureRefs} />
      
      <DragPreview />

      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.5}
        scale={40}
        blur={2.5}
        far={6}
        color="#3d3d3d"
      />

      <Environment preset="apartment" background={false} />
      
      <fog attach="fog" args={['#e8e4de', 40, 100]} />
    </>
  );
}

interface Scene3DProps {
  focusTrigger?: number;
}

export function Scene3D({ focusTrigger = 0 }: Scene3DProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows="soft"
        gl={{ 
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        onPointerMissed={() => {
          useEditorStore.getState().clearSelection();
        }}
      >
        <color attach="background" args={['#e0ddd5']} />
        
        <Suspense fallback={<LoadingFallback />}>
          <SceneContent focusTrigger={focusTrigger} />
        </Suspense>
      </Canvas>
    </div>
  );
}
