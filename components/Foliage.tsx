import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FOLIAGE_COUNT, TREE_HEIGHT, TREE_RADIUS_BOTTOM, CHAOS_RADIUS, randomVectorInSphere, getTreeConePosition, COLORS } from '../constants';
import { FoliageProps } from '../types';

// Custom Shader Material for Needles
const foliageVertexShader = `
  uniform float uTime;
  uniform float uProgress;
  
  attribute vec3 aTargetPosition;
  attribute float aRandomOffset;
  
  varying vec2 vUv;
  varying float vProgress;

  // Cubic Ease Out
  float easeOutCubic(float x) {
    return 1.0 - pow(1.0 - x, 3.0);
  }

  void main() {
    vUv = uv;
    
    // Add some noise/wobble based on time and randomness
    float wobble = sin(uTime * 2.0 + aRandomOffset * 10.0) * 0.1;
    
    vec3 startPos = position; // The 'position' attribute holds chaos state in this setup
    vec3 targetPos = aTargetPosition;
    
    // Lerp logic
    float p = smoothstep(0.0, 1.0, uProgress);
    // Add a slight delay based on height (y) for a sweeping effect
    float delay = (targetPos.y + 10.0) / 20.0; 
    float localProgress = clamp((p * 1.5) - (delay * 0.5), 0.0, 1.0);
    localProgress = easeOutCubic(localProgress);
    
    vec3 finalPos = mix(startPos, targetPos, localProgress);
    
    // Apply wobble only when formed
    if (localProgress > 0.9) {
      finalPos.x += wobble * 0.5;
      finalPos.z += wobble * 0.5;
    }

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_PointSize = (10.0 * (1.0 - localProgress * 0.5)) * (20.0 / -mvPosition.z); // Bigger in chaos, smaller in tree
    gl_Position = projectionMatrix * mvPosition;
    vProgress = localProgress;
  }
`;

const foliageFragmentShader = `
  varying float vProgress;
  
  void main() {
    // Circle shape
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);
    if (dist > 0.5) discard;
    
    // Color mixing: Chaotic dust (Goldish) -> Emerald Green
    vec3 colorChaos = vec3(0.8, 0.7, 0.4); 
    vec3 colorTree = vec3(0.01, 0.25, 0.09); // Deep Emerald
    
    vec3 finalColor = mix(colorChaos, colorTree, vProgress);
    
    // Add a little sparkle
    float sparkle = step(0.95, fract(gl_FragCoord.x * 0.1 + gl_FragCoord.y * 0.1));
    finalColor += sparkle * 0.2 * vProgress;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const Foliage: React.FC<FoliageProps> = ({ isFormed }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  // Initialize Geometry Data
  const { positions, targetPositions, randomOffsets } = useMemo(() => {
    const pos = new Float32Array(FOLIAGE_COUNT * 3);
    const target = new Float32Array(FOLIAGE_COUNT * 3);
    const randoms = new Float32Array(FOLIAGE_COUNT);

    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      // Chaos Position
      const [cx, cy, cz] = randomVectorInSphere(CHAOS_RADIUS);
      pos[i * 3] = cx;
      pos[i * 3 + 1] = cy;
      pos[i * 3 + 2] = cz;

      // Target Tree Position
      // Distribute points volumetrically inside the cone for dense foliage
      const h = Math.random(); // 0-1 height
      // Power of 0.5 pushes more points to surface, simple random is uniform volume
      const rRatio = Math.sqrt(Math.random()); 
      const r = (1 - h) * TREE_RADIUS_BOTTOM * rRatio;
      const theta = Math.random() * Math.PI * 2;
      
      const tx = r * Math.cos(theta);
      const ty = h * TREE_HEIGHT - (TREE_HEIGHT / 2);
      const tz = r * Math.sin(theta);

      target[i * 3] = tx;
      target[i * 3 + 1] = ty;
      target[i * 3 + 2] = tz;

      randoms[i] = Math.random();
    }

    return {
      positions: pos,
      targetPositions: target,
      randomOffsets: randoms
    };
  }, []);

  // Animation Loop
  useFrame((state) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      // Smoothly interpolate uProgress
      const targetP = isFormed ? 1.0 : 0.0;
      shaderRef.current.uniforms.uProgress.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uProgress.value,
        targetP,
        0.02 // Slow, cinematic transition speed
      );
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTargetPosition"
          count={targetPositions.length / 3}
          array={targetPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandomOffset"
          count={randomOffsets.length}
          array={randomOffsets}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={foliageVertexShader}
        fragmentShader={foliageFragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uProgress: { value: 0 },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default Foliage;