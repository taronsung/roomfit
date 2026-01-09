'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sky, Cloud, Environment, Sparkles } from '@react-three/drei';

interface OutdoorViewProps {
  position: [number, number, number];
  width?: number;
  height?: number;
}

export function OutdoorView({ position, width = 2, height = 1.5 }: OutdoorViewProps) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#87CEEB" />
      </mesh>
      
      <mesh position={[0, height * 0.3, 0.05]}>
        <circleGeometry args={[0.3, 32]} />
        <meshBasicMaterial color="#FFE4B5" />
      </mesh>
      
      <mesh position={[-0.5, -height * 0.2, 0.08]}>
        <planeGeometry args={[0.4, 0.25]} />
        <meshBasicMaterial color="#228B22" />
      </mesh>
      <mesh position={[0.3, -height * 0.15, 0.08]}>
        <planeGeometry args={[0.35, 0.3]} />
        <meshBasicMaterial color="#2E8B57" />
      </mesh>
      
      {[[-0.6, 0.2], [0.4, 0.15], [-0.2, 0.35]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.06]}>
          <circleGeometry args={[0.15 + Math.random() * 0.1, 16]} />
          <meshBasicMaterial color="#f0f0f0" transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
}

export function SceneEnvironment() {
  return (
    <>
      <Environment preset="apartment" background={false} />
      
      <Sky
        distance={450000}
        sunPosition={[100, 50, 100]}
        inclination={0.6}
        azimuth={0.25}
      />

      <fog attach="fog" args={['#e8e4de', 30, 80]} />
    </>
  );
}

export function AmbientParticles() {
  return (
    <Sparkles
      count={50}
      scale={20}
      size={0.4}
      speed={0.2}
      opacity={0.3}
      color="#FFE4B5"
    />
  );
}

interface SunlightProps {
  intensity?: number;
  position?: [number, number, number];
  castShadow?: boolean;
}

export function Sunlight({ intensity = 1.5, position = [15, 20, 10], castShadow = true }: SunlightProps) {
  return (
    <>
      <directionalLight
        position={position}
        intensity={intensity}
        castShadow={castShadow}
        shadow-mapSize={[4096, 4096]}
        shadow-camera-far={60}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
        color="#FFF5E6"
      />
      
      <directionalLight
        position={[-10, 15, -10]}
        intensity={intensity * 0.3}
        color="#E6F0FF"
      />
      
      <ambientLight intensity={0.4} color="#FFF8F0" />
      
      <hemisphereLight
        args={['#87CEEB', '#8B7355', 0.4]}
        position={[0, 20, 0]}
      />
    </>
  );
}

export function RoomAmbience() {
  return (
    <group>
      <pointLight position={[0, 2.3, 0]} intensity={0.15} distance={8} color="#FFF5E6" />
    </group>
  );
}

interface GroundProps {
  size?: number;
}

export function Ground({ size = 50 }: GroundProps) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial 
        color="#c9c4bc"
        roughness={0.9}
        metalness={0}
      />
    </mesh>
  );
}

interface TreeProps {
  position: [number, number, number];
  scale?: number;
}

export function SimpleTree({ position, scale = 1 }: TreeProps) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1.5, 8]} />
        <meshStandardMaterial color="#5D4037" roughness={0.9} />
      </mesh>
      
      <mesh position={[0, 2, 0]} castShadow>
        <coneGeometry args={[1, 2, 8]} />
        <meshStandardMaterial color="#2E7D32" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <coneGeometry args={[0.7, 1.5, 8]} />
        <meshStandardMaterial color="#388E3C" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function OutdoorEnvironment() {
  return (
    <group>
      <Ground />
      
      {[
        [-15, 0, -15],
        [-12, 0, -18],
        [-18, 0, -12],
        [15, 0, -15],
        [18, 0, -18],
        [-15, 0, 20],
        [20, 0, 15],
      ].map((pos, i) => (
        <SimpleTree 
          key={i} 
          position={pos as [number, number, number]} 
          scale={0.8 + Math.random() * 0.4}
        />
      ))}
    </group>
  );
}
