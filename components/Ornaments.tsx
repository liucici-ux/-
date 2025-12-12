import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { 
  BALL_COUNT, GIFT_COUNT, LIGHT_COUNT, 
  COLORS, TREE_HEIGHT, TREE_RADIUS_BOTTOM, CHAOS_RADIUS, 
  randomVectorInSphere 
} from '../constants';
import { OrnamentsProps, OrnamentData } from '../types';

const tempObject = new THREE.Object3D();
const tempVec3 = new THREE.Vector3();

// Helper to generate data
const generateOrnamentData = (count: number, type: 'ball' | 'gift' | 'light', colors: string[]): OrnamentData[] => {
  return new Array(count).fill(0).map((_, i) => {
    const [cx, cy, cz] = randomVectorInSphere(CHAOS_RADIUS);
    
    // Tree Surface Distribution
    const h = Math.random();
    // Bias towards surface for ornaments (rRatio close to 1)
    const rBase = (1 - h) * TREE_RADIUS_BOTTOM;
    // Lights are deep inside, balls on surface, gifts at bottom
    let tx, ty, tz;

    if (type === 'gift') {
       // Gifts scatter at the base
       const angle = Math.random() * Math.PI * 2;
       const rad = Math.random() * 4 + 2; // radius 2 to 6
       tx = rad * Math.cos(angle);
       ty = -TREE_HEIGHT / 2 - 0.5 + Math.random() * 1; // On floor
       tz = rad * Math.sin(angle);
    } else {
       // Balls and lights on cone
       const r = type === 'light' ? rBase * (0.5 + Math.random() * 0.4) : rBase * 1.05; // Lights inside, balls outside
       const theta = Math.random() * Math.PI * 2;
       tx = r * Math.cos(theta);
       ty = h * TREE_HEIGHT - (TREE_HEIGHT / 2);
       tz = r * Math.sin(theta);
    }

    return {
      id: i,
      chaosPosition: [cx, cy, cz],
      targetPosition: [tx, ty, tz],
      scale: type === 'gift' ? Math.random() * 0.8 + 0.5 : (type === 'light' ? 0.15 : Math.random() * 0.4 + 0.2),
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
      color: colors[Math.floor(Math.random() * colors.length)],
      type,
      // Heaviness: Gifts slow (0.02), Balls medium (0.04), Lights fast (0.06)
      speed: type === 'gift' ? 0.02 : (type === 'light' ? 0.08 : 0.04),
    };
  });
};

const Ornaments: React.FC<OrnamentsProps> = ({ isFormed }) => {
  const ballMesh = useRef<THREE.InstancedMesh>(null);
  const giftMesh = useRef<THREE.InstancedMesh>(null);
  const lightMesh = useRef<THREE.InstancedMesh>(null);

  const balls = useMemo(() => generateOrnamentData(BALL_COUNT, 'ball', [COLORS.GOLD, COLORS.CHAMPAGNE, '#ff0000', COLORS.SILVER]), []);
  const gifts = useMemo(() => generateOrnamentData(GIFT_COUNT, 'gift', [COLORS.GOLD, COLORS.RED_RIBBON, '#004225']), []);
  const lights = useMemo(() => generateOrnamentData(LIGHT_COUNT, 'light', ['#ffeb3b', '#ffffff']), []);

  // Initialize Colors
  useLayoutEffect(() => {
    [balls, gifts, lights].forEach((dataset, idx) => {
      const mesh = idx === 0 ? ballMesh.current : idx === 1 ? giftMesh.current : lightMesh.current;
      if (mesh) {
        dataset.forEach((data, i) => {
          const color = new THREE.Color(data.color);
          if (data.type === 'light') color.multiplyScalar(5); // Emissive boost
          mesh.setColorAt(i, color);
        });
        mesh.instanceColor!.needsUpdate = true;
      }
    });
  }, [balls, gifts, lights]);

  // Animation Frame
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    // We update matrices manually for physics-like lerp feel
    // This allows different weights per object type
    
    const updateMesh = (mesh: THREE.InstancedMesh | null, dataset: OrnamentData[]) => {
      if (!mesh) return;

      dataset.forEach((data, i) => {
        // Calculate current target based on state
        const target = isFormed ? data.targetPosition : data.chaosPosition;
        
        // We can't store previous state easily in InstancedMesh without an auxiliary array,
        // but for this visual effect, we can lerp from "current matrix position" to "target".
        // To read current position efficiently, we maintain a persistent currentPos in the data object?
        // Actually, to keep it simple and performant without managing 1000s of state objects:
        // We will calculate the 'ideal' position for the current global transition progress, 
        // but modify the 'time' variable passed to lerp based on the object's weight.
        
        // Better approach for React loop:
        // Use a persistent mutable vector in the data object (mutating useMemo data is safe for this render-loop purpose)
        const currentPos = (data as any)._currentPos || new THREE.Vector3(...data.chaosPosition);
        if (!(data as any)._currentPos) (data as any)._currentPos = currentPos;

        const targetVec = tempVec3.set(...target);
        
        // Lerp towards target
        // If formed, speed is regular. If Chaos, maybe faster?
        const lerpSpeed = data.speed * (isFormed ? 1 : 2); 
        currentPos.lerp(targetVec, lerpSpeed);

        // Add some floating hover when formed
        if (isFormed && data.type !== 'gift') {
           currentPos.y += Math.sin(t * 2 + data.id) * 0.002;
        }

        tempObject.position.copy(currentPos);
        
        // Rotation
        tempObject.rotation.set(
            data.rotation[0] + (isFormed ? 0 : t * 0.5), 
            data.rotation[1] + t * 0.2, 
            data.rotation[2]
        );
        
        tempObject.scale.setScalar(data.scale * (isFormed ? 1 : 0.1)); // Shrink in chaos
        if (isFormed && data.type === 'light') {
           // Flicker lights
           const scaleFlicker = data.scale * (0.8 + Math.sin(t * 10 + data.id) * 0.2);
           tempObject.scale.setScalar(scaleFlicker);
        }

        tempObject.updateMatrix();
        mesh.setMatrixAt(i, tempObject.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };

    updateMesh(ballMesh.current, balls);
    updateMesh(giftMesh.current, gifts);
    updateMesh(lightMesh.current, lights);
  });

  return (
    <group>
      {/* Shiny Balls */}
      <instancedMesh ref={ballMesh} args={[undefined, undefined, BALL_COUNT]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial 
            roughness={0.1} 
            metalness={0.9} 
            envMapIntensity={1.5}
        />
      </instancedMesh>

      {/* Luxury Boxes */}
      <instancedMesh ref={giftMesh} args={[undefined, undefined, GIFT_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
            roughness={0.3} 
            metalness={0.5} 
            envMapIntensity={1}
        />
      </instancedMesh>

      {/* Fairy Lights (Emissive) */}
      <instancedMesh ref={lightMesh} args={[undefined, undefined, LIGHT_COUNT]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
};

export default Ornaments;