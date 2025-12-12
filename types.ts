export type Vector3Array = [number, number, number];

export interface OrnamentData {
  id: number;
  chaosPosition: Vector3Array;
  targetPosition: Vector3Array;
  scale: number;
  rotation: Vector3Array;
  color: string;
  speed: number; // Weight factor for lerp
  type: 'ball' | 'gift' | 'light';
}

export interface FoliageProps {
  isFormed: boolean;
}

export interface OrnamentsProps {
  isFormed: boolean;
}

export interface SceneProps {
  isFormed: boolean;
}