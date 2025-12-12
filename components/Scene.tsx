import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import Foliage from './Foliage';
import Ornaments from './Ornaments';
import { SceneProps } from '../types';

const Scene: React.FC<SceneProps> = ({ isFormed }) => {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: false, toneMappingExposure: 1.2 }}
      shadows
    >
      <PerspectiveCamera makeDefault position={[0, 4, 20]} fov={50} />
      
      {/* Controls: Slow auto rotate adds to the cinematic feel */}
      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        minPolarAngle={Math.PI / 3} 
        maxPolarAngle={Math.PI / 1.8}
        autoRotate={isFormed}
        autoRotateSpeed={0.5}
        maxDistance={40}
        minDistance={10}
      />

      {/* Lighting */}
      <Environment preset="lobby" background={false} />
      <ambientLight intensity={0.2} color="#024018" />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.5} 
        penumbra={1} 
        intensity={2} 
        color="#fffae0" 
        castShadow 
      />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#FFD700" />

      {/* Content */}
      <group position={[0, -2, 0]}>
         <Foliage isFormed={isFormed} />
         <Ornaments isFormed={isFormed} />
      </group>

      {/* Background Ambience */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={0.8} 
          intensity={1.2} 
          radius={0.6} 
          mipmapBlur 
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
  );
};

export default Scene;