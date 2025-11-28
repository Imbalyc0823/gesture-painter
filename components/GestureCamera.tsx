import React, { useEffect, useRef, useState } from 'react';
import { Point } from '../types';
import { calculateDistance, mapCoordinates } from '../utils/geometry';

interface GestureCameraProps {
  onCursorUpdate: (point: Point | null) => void;
  onPinchUpdate: (isPinching: boolean) => void;
}

const GestureCamera: React.FC<GestureCameraProps> = ({ onCursorUpdate, onPinchUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const videoElement = videoRef.current;
    const canvasElement = canvasRef.current;
    if (!videoElement || !canvasElement) return;

    let hands: any;
    let camera: any;
    let isActive = true;

    const onResults = (results: any) => {
      if (!isActive) return;

      setIsLoaded(true);

      const ctx = canvasElement.getContext('2d');
      if (ctx) {
        canvasElement.width = videoElement.videoWidth;
        canvasElement.height = videoElement.videoHeight;

        ctx.save();
        ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

        if (results.multiHandLandmarks) {
          for (const landmarks of results.multiHandLandmarks) {
            if (window.drawConnectors) {
              window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, {
                color: '#00FF00',
                lineWidth: 3,
              });
            }
            if (window.drawLandmarks) {
              window.drawLandmarks(ctx, landmarks, {
                color: '#FF0000',
                lineWidth: 1,
                radius: 3,
              });
            }

            const indexTip = landmarks[8];
            const thumbTip = landmarks[4];
            
            const x1 = indexTip.x * canvasElement.width;
            const y1 = indexTip.y * canvasElement.height;
            const x2 = thumbTip.x * canvasElement.width;
            const y2 = thumbTip.y * canvasElement.height;
            
            const dist = Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
            
            // Visual Indicator Threshold: 30
            if (dist < 30) {
              // Draw Pinch Indicator (UPDATED: RED, THICKER, LARGER)
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.lineWidth = 8; // Thicker
              ctx.strokeStyle = '#FF0000'; // Red
              ctx.lineCap = 'round';
              ctx.stroke();

              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              ctx.beginPath();
              ctx.arc(midX, midY, 10, 0, 2 * Math.PI); // Larger radius
              ctx.fillStyle = '#FF0000'; // Red
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 2;
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        const indexTip = landmarks[8];
        const thumbTip = landmarks[4];

        // 1. Cursor Logic (Screen Space)
        // Maps the normalized coordinates to the window dimensions for cursor positioning
        const screenPoint = mapCoordinates(indexTip, window.innerWidth, window.innerHeight);
        onCursorUpdate(screenPoint);

        // 2. Pinch Logic (Video Space - Unifying with Visual Indicator)
        // We calculate distance in video pixels to match the visual indicator exactly.
        const vX1 = indexTip.x * canvasElement.width;
        const vY1 = indexTip.y * canvasElement.height;
        const vX2 = thumbTip.x * canvasElement.width;
        const vY2 = thumbTip.y * canvasElement.height;
        
        const videoDist = Math.sqrt(Math.pow(vX1 - vX2, 2) + Math.pow(vY1 - vY2, 2));

        // Thresholds aligned with visual indicator (30)
        // Visual indicator appears at < 30.
        // Logic triggers at < 30.
        // Hysteresis release at > 40 (slightly larger to prevent flickering)
        if (videoDist < 30) {
          onPinchUpdate(true);
        } else if (videoDist > 40) { 
          onPinchUpdate(false);
        }

      } else {
        onPinchUpdate(false);
      }
    };

    const initializeMediaPipe = async () => {
      try {
        if (!window.Hands) {
          throw new Error("MediaPipe Hands not loaded. Check Internet.");
        }

        hands = new window.Hands({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          },
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        hands.onResults(onResults);

        if (window.Camera) {
          camera = new window.Camera(videoElement, {
            onFrame: async () => {
              if (isActive && hands) {
                try {
                  await hands.send({ image: videoElement });
                } catch (e) {
                  console.warn("MediaPipe send error:", e);
                }
              }
            },
            width: 640,
            height: 480,
          });
          
          if (isActive) {
            await camera.start();
          }
        } else {
            setError("MediaPipe Camera Utils not loaded.");
        }
      } catch (err: any) {
        console.error(err);
        if (isActive) {
          setError(err.message || "Failed to initialize camera.");
        }
      }
    };

    initializeMediaPipe();

    return () => {
      isActive = false;
      if (camera) {
        try { camera.stop(); } catch (e) { console.error(e); }
      }
      if (hands) {
        try { hands.close(); } catch (e) { console.error(e); }
      }
    };
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 rounded-lg overflow-hidden shadow-2xl border-2 border-white bg-black w-48 h-36">
       {!isLoaded && !error && (
         <div className="absolute inset-0 flex items-center justify-center text-white text-xs text-center p-2">
           Loading AI Model...
         </div>
       )}
       {error && (
          <div className="absolute inset-0 flex items-center justify-center text-red-500 bg-black text-xs text-center p-2">
            {error}
          </div>
       )}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover transform -scale-x-100"
        playsInline
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover transform -scale-x-100 pointer-events-none"
      />
    </div>
  );
};

export default GestureCamera;