import { Point, HandLandmark } from '../types';

/**
 * Calculates Euclidean distance between two points
 */
export const calculateDistance = (p1: HandLandmark, p2: HandLandmark): number => {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
};

/**
 * Maps normalized coordinates (0-1) to screen coordinates.
 * Handles mirroring for natural interaction.
 */
export const mapCoordinates = (
  landmark: HandLandmark,
  containerWidth: number,
  containerHeight: number
): Point => {
  // Mirror x-axis (1 - x) because webcam is mirrored
  const x = (1 - landmark.x) * containerWidth;
  const y = landmark.y * containerHeight;
  return { x, y };
};

/**
 * Linearly interpolates between two points for smoother movement
 */
export const lerp = (start: number, end: number, t: number): number => {
  return start * (1 - t) + end * t;
};
