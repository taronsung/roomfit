'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeEvent } from '@react-three/fiber';
import { Room } from '@/types';
import { getMaterialById } from '@/data/materials';
import { useEditorStore } from '@/stores/editor-store';
import { Door, Window, SlidingDoor } from './DoorWindow';

interface RoomMeshProps {
  room: Room;
}

export function RoomMesh({ room }: RoomMeshProps) {
  const { selection, setSelection } = useEditorStore();
  const isSelected = selection.type === 'room' && selection.ids.includes(room.id);

  const floorMaterial = getMaterialById(room.floorMaterialId);
  const wallMaterial = getMaterialById(room.walls[0]?.materialId || 'default-wall');

  const floorShape = useMemo(() => {
    const shape = new THREE.Shape();
    if (room.polygon.length < 3) return shape;

    shape.moveTo(room.polygon[0].x, room.polygon[0].y);
    for (let i = 1; i < room.polygon.length; i++) {
      shape.lineTo(room.polygon[i].x, room.polygon[i].y);
    }
    shape.closePath();
    return shape;
  }, [room.polygon]);

  const floorGeometry = useMemo(() => {
    return new THREE.ShapeGeometry(floorShape);
  }, [floorShape]);

  const wallData = useMemo(() => {
    const walls: { 
      position: THREE.Vector3; 
      rotation: number; 
      length: number;
      hasDoor: boolean;
      hasWindow: boolean;
      isExterior: boolean;
    }[] = [];
    
    for (let i = 0; i < room.polygon.length; i++) {
      const start = room.polygon[i];
      const end = room.polygon[(i + 1) % room.polygon.length];
      
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      const midX = (start.x + end.x) / 2;
      const midZ = (start.y + end.y) / 2;

      const hasDoor = i === 0 && length > 1.5;
      const hasWindow = !hasDoor && length > 1.2 && (i === 1 || i === 2);
      const isExterior = i === room.polygon.length - 1 || start.x < 0.5 || start.y < 0.5;

      walls.push({
        position: new THREE.Vector3(midX, room.ceilingHeight / 2, midZ),
        rotation: -angle,
        length,
        hasDoor,
        hasWindow,
        isExterior,
      });
    }

    return walls;
  }, [room.polygon, room.ceilingHeight]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setSelection({ type: 'room', ids: [room.id] });
  };

  const floorColor = room.type === 'bathroom' ? '#e8e8e8' : 
                     room.type === 'kitchen' ? '#d4c4a8' : 
                     floorMaterial?.color || '#DEB887';
  
  const wallColor = isSelected ? '#c4d9f0' : (wallMaterial?.color || '#F5F5F5');

  return (
    <group>
      <mesh
        geometry={floorGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        receiveShadow
        onClick={handleClick}
      >
        <meshStandardMaterial
          color={floorColor}
          roughness={room.type === 'bathroom' ? 0.3 : 0.6}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {room.type !== 'bathroom' && (
        <mesh
          geometry={floorGeometry}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.025, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            color="#c9b896"
            roughness={0.7}
            metalness={0}
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {wallData.map((wall, index) => {
        const doorWidth = 0.9;
        const doorHeight = 2.1;
        const windowWidth = 1.2;
        const windowHeight = 1.4;
        const windowSillHeight = 0.9;

        if (wall.hasDoor) {
          const leftWidth = (wall.length - doorWidth) / 2 - 0.1;
          const rightWidth = (wall.length - doorWidth) / 2 - 0.1;
          
          return (
            <group key={`wall-${room.id}-${index}`}>
              {leftWidth > 0.1 && (
                <mesh
                  position={[
                    wall.position.x - Math.cos(-wall.rotation) * (wall.length/2 - leftWidth/2),
                    room.ceilingHeight / 2,
                    wall.position.z - Math.sin(-wall.rotation) * (wall.length/2 - leftWidth/2),
                  ]}
                  rotation={[0, wall.rotation, 0]}
                  castShadow
                  receiveShadow
                  onClick={handleClick}
                >
                  <boxGeometry args={[leftWidth, room.ceilingHeight, 0.15]} />
                  <meshStandardMaterial color={wallColor} roughness={0.9} side={THREE.DoubleSide} />
                </mesh>
              )}
              
              {rightWidth > 0.1 && (
                <mesh
                  position={[
                    wall.position.x + Math.cos(-wall.rotation) * (wall.length/2 - rightWidth/2),
                    room.ceilingHeight / 2,
                    wall.position.z + Math.sin(-wall.rotation) * (wall.length/2 - rightWidth/2),
                  ]}
                  rotation={[0, wall.rotation, 0]}
                  castShadow
                  receiveShadow
                  onClick={handleClick}
                >
                  <boxGeometry args={[rightWidth, room.ceilingHeight, 0.15]} />
                  <meshStandardMaterial color={wallColor} roughness={0.9} side={THREE.DoubleSide} />
                </mesh>
              )}
              
              <mesh
                position={[
                  wall.position.x,
                  room.ceilingHeight - (room.ceilingHeight - doorHeight) / 2,
                  wall.position.z,
                ]}
                rotation={[0, wall.rotation, 0]}
                castShadow
                receiveShadow
                onClick={handleClick}
              >
                <boxGeometry args={[doorWidth + 0.2, room.ceilingHeight - doorHeight, 0.15]} />
                <meshStandardMaterial color={wallColor} roughness={0.9} side={THREE.DoubleSide} />
              </mesh>

              <group
                position={[wall.position.x, 0, wall.position.z]}
                rotation={[0, wall.rotation, 0]}
              >
                <Door width={doorWidth} height={doorHeight} isOpen={false} />
              </group>
            </group>
          );
        }

        if (wall.hasWindow && wall.isExterior) {
          const sideWidth = (wall.length - windowWidth) / 2 - 0.05;
          
          return (
            <group key={`wall-${room.id}-${index}`}>
              {sideWidth > 0.1 && (
                <>
                  <mesh
                    position={[
                      wall.position.x - Math.cos(-wall.rotation) * (wall.length/2 - sideWidth/2),
                      room.ceilingHeight / 2,
                      wall.position.z - Math.sin(-wall.rotation) * (wall.length/2 - sideWidth/2),
                    ]}
                    rotation={[0, wall.rotation, 0]}
                    castShadow
                    receiveShadow
                    onClick={handleClick}
                  >
                    <boxGeometry args={[sideWidth, room.ceilingHeight, 0.15]} />
                    <meshStandardMaterial color={wallColor} roughness={0.9} side={THREE.DoubleSide} />
                  </mesh>
                  
                  <mesh
                    position={[
                      wall.position.x + Math.cos(-wall.rotation) * (wall.length/2 - sideWidth/2),
                      room.ceilingHeight / 2,
                      wall.position.z + Math.sin(-wall.rotation) * (wall.length/2 - sideWidth/2),
                    ]}
                    rotation={[0, wall.rotation, 0]}
                    castShadow
                    receiveShadow
                    onClick={handleClick}
                  >
                    <boxGeometry args={[sideWidth, room.ceilingHeight, 0.15]} />
                    <meshStandardMaterial color={wallColor} roughness={0.9} side={THREE.DoubleSide} />
                  </mesh>
                </>
              )}
              
              <mesh
                position={[
                  wall.position.x,
                  windowSillHeight / 2,
                  wall.position.z,
                ]}
                rotation={[0, wall.rotation, 0]}
                castShadow
                receiveShadow
                onClick={handleClick}
              >
                <boxGeometry args={[windowWidth + 0.1, windowSillHeight, 0.15]} />
                <meshStandardMaterial color={wallColor} roughness={0.9} side={THREE.DoubleSide} />
              </mesh>
              
              <mesh
                position={[
                  wall.position.x,
                  windowSillHeight + windowHeight + (room.ceilingHeight - windowSillHeight - windowHeight) / 2,
                  wall.position.z,
                ]}
                rotation={[0, wall.rotation, 0]}
                castShadow
                receiveShadow
                onClick={handleClick}
              >
                <boxGeometry args={[windowWidth + 0.1, room.ceilingHeight - windowSillHeight - windowHeight, 0.15]} />
                <meshStandardMaterial color={wallColor} roughness={0.9} side={THREE.DoubleSide} />
              </mesh>

              <group
                position={[wall.position.x, 0, wall.position.z]}
                rotation={[0, wall.rotation, 0]}
              >
                <Window width={windowWidth} height={windowHeight} sillHeight={windowSillHeight} panes={2} />
              </group>
            </group>
          );
        }

        return (
          <mesh
            key={`wall-${room.id}-${index}`}
            position={wall.position}
            rotation={[0, wall.rotation, 0]}
            castShadow
            receiveShadow
            onClick={handleClick}
          >
            <boxGeometry args={[wall.length, room.ceilingHeight, 0.15]} />
            <meshStandardMaterial
              color={wallColor}
              roughness={0.9}
              metalness={0}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}

      {wallData.map((wall, index) => (
        <mesh
          key={`baseboard-${room.id}-${index}`}
          position={[
            wall.position.x,
            0.04,
            wall.position.z,
          ]}
          rotation={[0, wall.rotation, 0]}
        >
          <boxGeometry args={[wall.length + 0.02, 0.08, 0.02]} />
          <meshStandardMaterial color="#e8e8e8" roughness={0.5} />
        </mesh>
      ))}

      {wallData.map((wall, index) => (
        <mesh
          key={`crown-${room.id}-${index}`}
          position={[
            wall.position.x,
            room.ceilingHeight - 0.03,
            wall.position.z,
          ]}
          rotation={[0, wall.rotation, 0]}
        >
          <boxGeometry args={[wall.length + 0.02, 0.06, 0.03]} />
          <meshStandardMaterial color="#f5f5f5" roughness={0.5} />
        </mesh>
      ))}

      {isSelected && (
        <lineSegments position={[0, 0.03, 0]}>
          <edgesGeometry args={[floorGeometry]} />
          <lineBasicMaterial color="#2196F3" linewidth={3} />
        </lineSegments>
      )}
    </group>
  );
}
