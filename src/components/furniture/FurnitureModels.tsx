'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

interface SofaProps {
  width?: number;
  height?: number;
  depth?: number;
  color?: string;
  seats?: number;
}

export function Sofa({ width = 2.2, height = 0.85, depth = 0.95, color = '#6B7280', seats = 3 }: SofaProps) {
  const baseHeight = 0.15;
  const seatHeight = 0.22;
  const armWidth = 0.15;
  const backHeight = 0.45;
  const backDepth = 0.18;
  const cushionGap = 0.02;
  
  const cushionWidth = (width - armWidth * 2 - cushionGap * (seats - 1)) / seats;
  const legRadius = 0.025;
  const legHeight = 0.08;

  return (
    <group>
      <mesh position={[0, legHeight + baseHeight/2, 0]} castShadow>
        <boxGeometry args={[width, baseHeight, depth]} />
        <meshStandardMaterial color="#3d3d3d" roughness={0.8} />
      </mesh>

      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
        <mesh 
          key={`leg-${i}`} 
          position={[x * (width/2 - 0.1), legHeight/2, z * (depth/2 - 0.1)]}
          castShadow
        >
          <cylinderGeometry args={[legRadius, legRadius * 1.2, legHeight, 8]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.3} metalness={0.5} />
        </mesh>
      ))}

      {Array.from({ length: seats }).map((_, i) => {
        const xPos = -width/2 + armWidth + cushionWidth/2 + i * (cushionWidth + cushionGap);
        return (
          <mesh 
            key={`seat-${i}`} 
            position={[xPos, legHeight + baseHeight + seatHeight/2, backDepth/2]} 
            castShadow
          >
            <boxGeometry args={[cushionWidth - 0.02, seatHeight, depth - backDepth - 0.05]} />
            <meshStandardMaterial color={color} roughness={0.7} />
          </mesh>
        );
      })}

      <mesh position={[0, legHeight + baseHeight + seatHeight + backHeight/2, -depth/2 + backDepth/2]} castShadow>
        <boxGeometry args={[width - armWidth * 2, backHeight, backDepth]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>

      <mesh position={[-width/2 + armWidth/2, legHeight + baseHeight + seatHeight/2 + 0.1, 0]} castShadow>
        <boxGeometry args={[armWidth, seatHeight + 0.2, depth - 0.1]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[width/2 - armWidth/2, legHeight + baseHeight + seatHeight/2 + 0.1, 0]} castShadow>
        <boxGeometry args={[armWidth, seatHeight + 0.2, depth - 0.1]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>

      {Array.from({ length: seats }).map((_, i) => {
        const xPos = -width/2 + armWidth + cushionWidth/2 + i * (cushionWidth + cushionGap);
        return (
          <mesh 
            key={`pillow-${i}`} 
            position={[xPos, legHeight + baseHeight + seatHeight + backHeight * 0.4, -depth/2 + backDepth + 0.12]} 
            rotation={[-0.2, 0, 0]}
            castShadow
          >
            <boxGeometry args={[cushionWidth * 0.7, backHeight * 0.6, 0.15]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
        );
      })}
    </group>
  );
}

interface ChairProps {
  width?: number;
  height?: number;
  depth?: number;
  color?: string;
  hasArms?: boolean;
}

export function DiningChair({ width = 0.45, height = 0.85, depth = 0.52, color = '#f5f5f5', hasArms = false }: ChairProps) {
  const seatHeight = 0.46;
  const seatThickness = 0.04;
  const legWidth = 0.035;
  const backHeight = height - seatHeight;
  const backThickness = 0.02;

  return (
    <group>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
        <mesh 
          key={`leg-${i}`} 
          position={[x * (width/2 - legWidth), seatHeight/2, z * (depth/2 - legWidth)]}
          castShadow
        >
          <boxGeometry args={[legWidth, seatHeight, legWidth]} />
          <meshStandardMaterial color="#8B7355" roughness={0.5} />
        </mesh>
      ))}

      <mesh position={[0, seatHeight + seatThickness/2, 0]} castShadow>
        <boxGeometry args={[width, seatThickness, depth]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      <mesh position={[0, seatHeight + backHeight/2, -depth/2 + backThickness/2]} castShadow>
        <boxGeometry args={[width * 0.9, backHeight, backThickness]} />
        <meshStandardMaterial color="#8B7355" roughness={0.5} />
      </mesh>

      {[[-0.3, 0], [0, 0], [0.3, 0]].map(([x], i) => (
        <mesh 
          key={`slat-${i}`} 
          position={[x * (width * 0.35), seatHeight + backHeight * 0.5, -depth/2 + 0.04]}
          castShadow
        >
          <boxGeometry args={[0.03, backHeight * 0.7, 0.015]} />
          <meshStandardMaterial color="#7a6548" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

interface TableProps {
  width?: number;
  height?: number;
  depth?: number;
  topColor?: string;
  legColor?: string;
}

export function DiningTable({ width = 1.8, height = 0.75, depth = 0.9, topColor = '#5C4033', legColor = '#1a1a1a' }: TableProps) {
  const topThickness = 0.04;
  const legWidth = 0.06;
  const legInset = 0.1;

  return (
    <group>
      <mesh position={[0, height - topThickness/2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, topThickness, depth]} />
        <meshStandardMaterial color={topColor} roughness={0.4} />
      </mesh>

      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
        <mesh 
          key={`leg-${i}`} 
          position={[x * (width/2 - legInset - legWidth/2), (height - topThickness)/2, z * (depth/2 - legInset - legWidth/2)]}
          castShadow
        >
          <boxGeometry args={[legWidth, height - topThickness, legWidth]} />
          <meshStandardMaterial color={legColor} roughness={0.3} metalness={0.7} />
        </mesh>
      ))}

      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width * 0.8, 0.02, depth * 0.6]} />
        <meshStandardMaterial color={legColor} roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

export function CoffeeTable({ width = 1.2, height = 0.45, depth = 0.6, topColor = '#F0EDE8', legColor = '#D4AF37' }: TableProps) {
  const topThickness = 0.02;
  const legRadius = 0.015;

  return (
    <group>
      <mesh position={[0, height - topThickness/2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, topThickness, depth]} />
        <meshStandardMaterial color={topColor} roughness={0.1} metalness={0.05} />
      </mesh>

      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
        <mesh 
          key={`leg-${i}`} 
          position={[x * (width/2 - 0.08), (height - topThickness)/2, z * (depth/2 - 0.08)]}
          castShadow
        >
          <cylinderGeometry args={[legRadius, legRadius, height - topThickness, 8]} />
          <meshStandardMaterial color={legColor} roughness={0.2} metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

interface BedProps {
  width?: number;
  height?: number;
  depth?: number;
  frameColor?: string;
  beddingColor?: string;
}

export function Bed({ width = 1.6, height = 1.1, depth = 2.1, frameColor = '#C4A35A', beddingColor = '#E8E4DE' }: BedProps) {
  const frameHeight = 0.35;
  const mattressHeight = 0.25;
  const headboardHeight = 0.75;
  const legHeight = 0.08;

  return (
    <group>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
        <mesh 
          key={`leg-${i}`} 
          position={[x * (width/2 - 0.08), legHeight/2, z * (depth/2 - 0.08)]}
          castShadow
        >
          <boxGeometry args={[0.08, legHeight, 0.08]} />
          <meshStandardMaterial color={frameColor} roughness={0.5} />
        </mesh>
      ))}

      <mesh position={[0, legHeight + (frameHeight - legHeight)/2, 0]} castShadow>
        <boxGeometry args={[width, frameHeight - legHeight, depth]} />
        <meshStandardMaterial color={frameColor} roughness={0.5} />
      </mesh>

      <mesh position={[0, frameHeight + mattressHeight/2, 0.05]} castShadow>
        <boxGeometry args={[width - 0.04, mattressHeight, depth - 0.1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </mesh>

      <mesh position={[0, frameHeight + mattressHeight + 0.06, 0.1]} castShadow>
        <boxGeometry args={[width - 0.1, 0.12, depth * 0.65]} />
        <meshStandardMaterial color={beddingColor} roughness={0.85} />
      </mesh>

      <mesh position={[0, frameHeight + mattressHeight + 0.08, -depth/2 + 0.35]} castShadow>
        <boxGeometry args={[width * 0.85, 0.16, 0.6]} />
        <meshStandardMaterial color={beddingColor} roughness={0.85} />
      </mesh>

      <mesh position={[-width * 0.22, frameHeight + mattressHeight + 0.13, -depth/2 + 0.35]} rotation={[0, 0, 0.1]} castShadow>
        <boxGeometry args={[0.5, 0.18, 0.4]} />
        <meshStandardMaterial color="#d4c4a8" roughness={0.85} />
      </mesh>
      <mesh position={[width * 0.22, frameHeight + mattressHeight + 0.13, -depth/2 + 0.35]} rotation={[0, 0, -0.1]} castShadow>
        <boxGeometry args={[0.5, 0.18, 0.4]} />
        <meshStandardMaterial color="#d4c4a8" roughness={0.85} />
      </mesh>

      <mesh position={[0, legHeight + frameHeight/2 + headboardHeight/2, -depth/2 + 0.04]} castShadow>
        <boxGeometry args={[width, headboardHeight, 0.08]} />
        <meshStandardMaterial color={frameColor} roughness={0.5} />
      </mesh>
    </group>
  );
}

interface LampProps {
  height?: number;
  shadeColor?: string;
  standColor?: string;
  baseColor?: string;
}

export function FloorLamp({ height = 1.8, shadeColor = '#FFF8DC', standColor = '#B5A642' }: LampProps) {
  const baseRadius = 0.2;
  const poleRadius = 0.015;
  const shadeRadius = 0.25;
  const shadeHeight = 0.35;

  return (
    <group>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[baseRadius, baseRadius * 1.1, 0.04, 32]} />
        <meshStandardMaterial color={standColor} roughness={0.3} metalness={0.8} />
      </mesh>

      <mesh position={[0, height/2, 0]} castShadow>
        <cylinderGeometry args={[poleRadius, poleRadius, height - 0.04 - shadeHeight, 8]} />
        <meshStandardMaterial color={standColor} roughness={0.3} metalness={0.8} />
      </mesh>

      <mesh position={[0, height - shadeHeight/2, 0]}>
        <cylinderGeometry args={[shadeRadius * 0.6, shadeRadius, shadeHeight, 32, 1, true]} />
        <meshStandardMaterial color={shadeColor} roughness={0.9} side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>

      <pointLight position={[0, height - shadeHeight * 0.7, 0]} intensity={0.5} distance={5} color="#FFF5E6" />
    </group>
  );
}

export function TableLamp({ height = 0.5, shadeColor = '#FFFFFF', baseColor = '#E8E8E8' }: LampProps) {
  const baseRadius = 0.08;
  const shadeRadius = 0.15;
  const shadeHeight = 0.2;

  return (
    <group>
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[baseRadius, baseRadius * 1.2, 0.08, 16]} />
        <meshStandardMaterial color={baseColor} roughness={0.3} />
      </mesh>

      <mesh position={[0, height/2, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, height - 0.1 - shadeHeight/2, 8]} />
        <meshStandardMaterial color="#C0C0C0" roughness={0.3} metalness={0.7} />
      </mesh>

      <mesh position={[0, height - shadeHeight/2, 0]}>
        <cylinderGeometry args={[shadeRadius * 0.5, shadeRadius, shadeHeight, 24, 1, true]} />
        <meshStandardMaterial color={shadeColor} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>

      <pointLight position={[0, height - shadeHeight * 0.5, 0]} intensity={0.3} distance={3} color="#FFF5E6" />
    </group>
  );
}

interface PlantProps {
  height?: number;
  potColor?: string;
}

export function Plant({ height = 1.5, potColor = '#E8E4DE' }: PlantProps) {
  const potRadius = 0.18;
  const potHeight = 0.35;

  return (
    <group>
      <mesh position={[0, potHeight/2, 0]} castShadow>
        <cylinderGeometry args={[potRadius, potRadius * 0.7, potHeight, 16]} />
        <meshStandardMaterial color={potColor} roughness={0.7} />
      </mesh>

      <mesh position={[0, potHeight - 0.02, 0]}>
        <cylinderGeometry args={[potRadius * 0.85, potRadius * 0.85, 0.04, 16]} />
        <meshStandardMaterial color="#3d2817" roughness={0.9} />
      </mesh>

      <mesh position={[0, potHeight + 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.015, 0.16, 8]} />
        <meshStandardMaterial color="#4a3728" roughness={0.8} />
      </mesh>

      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const h = 0.3 + Math.random() * (height - potHeight - 0.5);
        const bend = 0.2 + Math.random() * 0.3;
        return (
          <group key={i} position={[0, potHeight + 0.1, 0]} rotation={[0, angle, 0]}>
            <mesh position={[bend * 0.5, h/2, 0]} rotation={[0, 0, -bend]} castShadow>
              <boxGeometry args={[0.02, h, 0.15]} />
              <meshStandardMaterial color="#228B22" roughness={0.8} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

interface RugProps {
  width?: number;
  depth?: number;
  color?: string;
}

export function Rug({ width = 2.4, depth = 1.7, color = '#8B8682' }: RugProps) {
  return (
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  );
}

interface TVProps {
  width?: number;
  height?: number;
}

export function TV({ width = 1.24, height = 0.72 }: TVProps) {
  const bezelWidth = 0.015;
  const depth = 0.05;

  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
      </mesh>

      <mesh position={[0, 0, depth/2 + 0.001]}>
        <planeGeometry args={[width - bezelWidth * 2, height - bezelWidth * 2]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.1} metalness={0.1} />
      </mesh>

      <mesh position={[0, -height/2 - 0.15, -0.1]} castShadow>
        <boxGeometry args={[0.3, 0.3, 0.05]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
      </mesh>

      <mesh position={[0, -height/2 - 0.01, 0]} castShadow>
        <boxGeometry args={[0.06, 0.02, 0.15]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
      </mesh>
    </group>
  );
}

interface BookshelfProps {
  width?: number;
  height?: number;
  depth?: number;
  color?: string;
}

export function Bookshelf({ width = 0.8, height = 2.0, depth = 0.35, color = '#C4A35A' }: BookshelfProps) {
  const shelfThickness = 0.025;
  const sideThickness = 0.03;
  const numShelves = 5;
  const shelfSpacing = (height - shelfThickness) / (numShelves + 1);

  const bookColors = ['#8B4513', '#2F4F4F', '#8B0000', '#006400', '#4B0082', '#1a1a1a', '#CD853F'];

  return (
    <group>
      <mesh position={[-width/2 + sideThickness/2, height/2, 0]} castShadow>
        <boxGeometry args={[sideThickness, height, depth]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[width/2 - sideThickness/2, height/2, 0]} castShadow>
        <boxGeometry args={[sideThickness, height, depth]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>

      {Array.from({ length: numShelves }).map((_, i) => {
        const y = shelfSpacing * (i + 1);
        return (
          <group key={`shelf-${i}`}>
            <mesh position={[0, y, 0]} castShadow>
              <boxGeometry args={[width - sideThickness * 2, shelfThickness, depth]} />
              <meshStandardMaterial color={color} roughness={0.5} />
            </mesh>
            
            {Array.from({ length: Math.floor(Math.random() * 4) + 2 }).map((_, j) => {
              const bookWidth = 0.03 + Math.random() * 0.04;
              const bookHeight = shelfSpacing * (0.5 + Math.random() * 0.4);
              const xPos = -width/2 + sideThickness + 0.05 + j * 0.08;
              if (xPos > width/2 - 0.1) return null;
              return (
                <mesh 
                  key={`book-${i}-${j}`}
                  position={[xPos, y + shelfThickness/2 + bookHeight/2, -depth/2 + 0.05 + Math.random() * 0.05]}
                  castShadow
                >
                  <boxGeometry args={[bookWidth, bookHeight, 0.15]} />
                  <meshStandardMaterial color={bookColors[Math.floor(Math.random() * bookColors.length)]} roughness={0.8} />
                </mesh>
              );
            })}
          </group>
        );
      })}

      <mesh position={[0, height - shelfThickness/2, 0]} castShadow>
        <boxGeometry args={[width, shelfThickness, depth]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, shelfThickness/2, 0]} castShadow>
        <boxGeometry args={[width, shelfThickness, depth]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>

      <mesh position={[0, height/2, -depth/2 + 0.005]} castShadow>
        <boxGeometry args={[width - sideThickness * 2, height - shelfThickness * 2, 0.01]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  );
}
