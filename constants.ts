import * as THREE from 'three';

export const COLORS = {
  EMERALD: '#024018',
  DEEP_GREEN: '#002208',
  GOLD: '#FFD700',
  CHAMPAGNE: '#F7E7CE',
  RED_RIBBON: '#8a0a0a',
  SILVER: '#E0E0E0',
};

// Tree Dimensions
export const TREE_HEIGHT = 14;
export const TREE_RADIUS_BOTTOM = 5.5;
export const CHAOS_RADIUS = 25;

// Counts
export const FOLIAGE_COUNT = 15000;
export const BALL_COUNT = 400;
export const GIFT_COUNT = 50;
export const LIGHT_COUNT = 300;

// Math helpers
export const randomVectorInSphere = (radius: number): [number, number, number] => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return [
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi),
  ];
};

export const getTreeConePosition = (
  normalizedHeight: number, // 0 to 1
  radiusAtBase: number,
  maxHeight: number
): [number, number, number] => {
  const y = normalizedHeight * maxHeight - (maxHeight / 2); // Center Y
  const r = (1 - normalizedHeight) * radiusAtBase;
  const theta = Math.random() * Math.PI * 2;
  const x = r * Math.cos(theta);
  const z = r * Math.sin(theta);
  return [x, y, z];
};