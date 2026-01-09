'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { WallOpening } from '@/types';

interface DoorProps {
  width: number;
  height: number;
  depth?: number;
  isOpen?: boolean;
  openAngle?: number;
}

export function Door({ width = 0.9, height = 2.1, depth = 0.08, isOpen = false, openAngle = 90 }: DoorProps) {
  const frameColor = '#4a3728';
  const doorColor = '#8b7355';
  const handleColor = '#c0c0c0';

  const frameThickness = 0.05;
  const frameDepth = depth + 0.02;

  return (
    <group>
      <mesh position={[-width/2 + frameThickness/2, height/2, 0]}>
        <boxGeometry args={[frameThickness, height, frameDepth]} />
        <meshStandardMaterial color={frameColor} roughness={0.6} />
      </mesh>
      
      <mesh position={[width/2 - frameThickness/2, height/2, 0]}>
        <boxGeometry args={[frameThickness, height, frameDepth]} />
        <meshStandardMaterial color={frameColor} roughness={0.6} />
      </mesh>
      
      <mesh position={[0, height - frameThickness/2, 0]}>
        <boxGeometry args={[width, frameThickness, frameDepth]} />
        <meshStandardMaterial color={frameColor} roughness={0.6} />
      </mesh>

      <group 
        position={[-width/2 + frameThickness + 0.02, 0, 0]}
        rotation={[0, isOpen ? THREE.MathUtils.degToRad(openAngle) : 0, 0]}
      >
        <mesh position={[(width - frameThickness*2)/2, height/2, 0]}>
          <boxGeometry args={[width - frameThickness*2 - 0.02, height - frameThickness - 0.02, depth]} />
          <meshStandardMaterial color={doorColor} roughness={0.5} />
        </mesh>

        <group position={[width - frameThickness*2 - 0.1, height/2, depth/2 + 0.015]}>
          <mesh>
            <cylinderGeometry args={[0.015, 0.015, 0.08, 16]} />
            <meshStandardMaterial color={handleColor} metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.04]} rotation={[Math.PI/2, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.05, 16]} />
            <meshStandardMaterial color={handleColor} metalness={0.8} roughness={0.2} />
          </mesh>
        </group>

        <mesh position={[(width - frameThickness*2)/2, height/2, 0]}>
          <boxGeometry args={[width - frameThickness*2 - 0.1, 0.02, depth + 0.01]} />
          <meshStandardMaterial color={frameColor} roughness={0.6} />
        </mesh>
        <mesh position={[(width - frameThickness*2)/2, height/2 + 0.3, 0]}>
          <boxGeometry args={[width - frameThickness*2 - 0.1, 0.02, depth + 0.01]} />
          <meshStandardMaterial color={frameColor} roughness={0.6} />
        </mesh>
        <mesh position={[(width - frameThickness*2)/2, height/2 - 0.3, 0]}>
          <boxGeometry args={[width - frameThickness*2 - 0.1, 0.02, depth + 0.01]} />
          <meshStandardMaterial color={frameColor} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

interface WindowProps {
  width: number;
  height: number;
  sillHeight?: number;
  depth?: number;
  panes?: number;
}

export function Window({ width = 1.2, height = 1.4, sillHeight = 0.9, depth = 0.1, panes = 2 }: WindowProps) {
  const frameColor = '#e8e8e8';
  const glassColor = '#87CEEB';
  const sillColor = '#f0f0f0';

  const frameThickness = 0.04;
  const paneWidth = (width - frameThickness * (panes + 1)) / panes;

  return (
    <group position={[0, sillHeight, 0]}>
      <mesh position={[-width/2 + frameThickness/2, height/2, 0]}>
        <boxGeometry args={[frameThickness, height, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.3} />
      </mesh>
      <mesh position={[width/2 - frameThickness/2, height/2, 0]}>
        <boxGeometry args={[frameThickness, height, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.3} />
      </mesh>
      <mesh position={[0, height - frameThickness/2, 0]}>
        <boxGeometry args={[width, frameThickness, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.3} />
      </mesh>
      <mesh position={[0, frameThickness/2, 0]}>
        <boxGeometry args={[width, frameThickness, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.3} />
      </mesh>

      {Array.from({ length: panes }).map((_, i) => {
        const xPos = -width/2 + frameThickness + paneWidth/2 + i * (paneWidth + frameThickness);
        return (
          <group key={i} position={[xPos, height/2, 0]}>
            <mesh>
              <boxGeometry args={[paneWidth, height - frameThickness * 2, 0.01]} />
              <meshStandardMaterial 
                color={glassColor} 
                transparent 
                opacity={0.4}
                roughness={0.1}
                metalness={0.1}
              />
            </mesh>
            
            <mesh position={[0, 0, depth/2 - 0.02]}>
              <boxGeometry args={[paneWidth - 0.02, 0.02, 0.02]} />
              <meshStandardMaterial color={frameColor} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, depth/2 - 0.02]}>
              <boxGeometry args={[0.02, height - frameThickness * 2 - 0.02, 0.02]} />
              <meshStandardMaterial color={frameColor} roughness={0.3} />
            </mesh>
          </group>
        );
      })}

      {Array.from({ length: panes - 1 }).map((_, i) => {
        const xPos = -width/2 + frameThickness + paneWidth + i * (paneWidth + frameThickness) + frameThickness/2;
        return (
          <mesh key={`divider-${i}`} position={[xPos, height/2, 0]}>
            <boxGeometry args={[frameThickness, height - frameThickness * 2, depth]} />
            <meshStandardMaterial color={frameColor} roughness={0.3} />
          </mesh>
        );
      })}

      <mesh position={[0, -0.02, depth/2 + 0.03]}>
        <boxGeometry args={[width + 0.1, 0.04, 0.12]} />
        <meshStandardMaterial color={sillColor} roughness={0.4} />
      </mesh>
    </group>
  );
}

interface SlidingDoorProps {
  width: number;
  height: number;
  depth?: number;
  openRatio?: number;
}

export function SlidingDoor({ width = 1.8, height = 2.1, depth = 0.08, openRatio = 0 }: SlidingDoorProps) {
  const frameColor = '#2c2c2c';
  const glassColor = '#a8d4e6';

  const panelWidth = width / 2;
  const frameThickness = 0.03;

  return (
    <group>
      <mesh position={[-width/2 + frameThickness/2, height/2, 0]}>
        <boxGeometry args={[frameThickness, height, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[width/2 - frameThickness/2, height/2, 0]}>
        <boxGeometry args={[frameThickness, height, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[0, height - frameThickness/2, 0]}>
        <boxGeometry args={[width, frameThickness, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[0, frameThickness/2, 0]}>
        <boxGeometry args={[width, frameThickness * 1.5, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
      </mesh>

      <group position={[-width/4 + (openRatio * panelWidth * 0.5), height/2, depth * 0.15]}>
        <mesh>
          <boxGeometry args={[panelWidth - 0.02, height - frameThickness * 2.5, 0.025]} />
          <meshStandardMaterial color={glassColor} transparent opacity={0.5} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[panelWidth - 0.02, frameThickness, 0.03]} />
          <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[-panelWidth/2 + frameThickness/2, 0, 0]}>
          <boxGeometry args={[frameThickness, height - frameThickness * 2.5, 0.03]} />
          <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[panelWidth/2 - frameThickness/2, 0, 0]}>
          <boxGeometry args={[frameThickness, height - frameThickness * 2.5, 0.03]} />
          <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
        </mesh>
      </group>

      <group position={[width/4 - (openRatio * panelWidth * 0.5), height/2, -depth * 0.15]}>
        <mesh>
          <boxGeometry args={[panelWidth - 0.02, height - frameThickness * 2.5, 0.025]} />
          <meshStandardMaterial color={glassColor} transparent opacity={0.5} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[panelWidth - 0.02, frameThickness, 0.03]} />
          <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[-panelWidth/2 + frameThickness/2, 0, 0]}>
          <boxGeometry args={[frameThickness, height - frameThickness * 2.5, 0.03]} />
          <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[panelWidth/2 - frameThickness/2, 0, 0]}>
          <boxGeometry args={[frameThickness, height - frameThickness * 2.5, 0.03]} />
          <meshStandardMaterial color={frameColor} roughness={0.3} metalness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
