'use client';

import { useEditorStore } from '@/stores/editor-store';

export function SceneLighting() {
  const settings = useEditorStore((state) => state.scene.settings);

  return (
    <>
      <ambientLight intensity={settings.ambientLightIntensity} />
      
      <directionalLight
        position={[10, 15, 10]}
        intensity={settings.sunLightIntensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0001}
      />
      
      <directionalLight
        position={[-5, 10, -5]}
        intensity={settings.sunLightIntensity * 0.3}
      />

      <hemisphereLight
        args={['#87CEEB', '#D2B48C', 0.3]}
        position={[0, 10, 0]}
      />
    </>
  );
}
