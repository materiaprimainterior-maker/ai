
export interface TransformState {
  x: number;
  y: number;
  z: number; // Depth/Perspective shift
  scale: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
}

export enum AppState {
  IDLE = 'IDLE',
  ROOM_UPLOADED = 'ROOM_UPLOADED',
  FURNITURE_UPLOADED = 'FURNITURE_UPLOADED',
  RENDERING = 'RENDERING',
  DONE = 'DONE'
}

export interface AnalysisResult {
  roomDescription: string;
  furnitureDescription: string;
}
