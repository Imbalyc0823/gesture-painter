export interface Point {
  x: number;
  y: number;
}

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export type BrushMode = 'draw' | 'erase';

export interface DrawingState {
  color: string;
  lineWidth: number;
  mode: BrushMode;
}

// MediaPipe Type Definitions (simplified for CDN usage)
declare global {
  interface Window {
    Hands: any;
    Camera: any;
    drawConnectors: any;
    drawLandmarks: any;
    HAND_CONNECTIONS: any;
  }
}
