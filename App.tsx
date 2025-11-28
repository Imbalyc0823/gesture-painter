import React, { useRef, useState } from 'react';
import GestureCamera from './components/GestureCamera';
import DrawingCanvas from './components/DrawingCanvas';
import Toolbar from './components/Toolbar';
import CursorOverlay from './components/CursorOverlay';
import { DrawingState, Point } from './types';
import { lerp } from './utils/geometry';

const App: React.FC = () => {
  // Application State
  const [cursorPosition, setCursorPosition] = useState<Point | null>(null);
  const [isPinching, setIsPinching] = useState(false);
  
  const [drawingState, setDrawingState] = useState<DrawingState>({
    color: '#000000',
    lineWidth: 8,
    mode: 'draw',
  });
  
  const [clearTrigger, setClearTrigger] = useState(0);
  const [undoTrigger, setUndoTrigger] = useState(0);
  const [redoTrigger, setRedoTrigger] = useState(0);

  // Ref for smoothing cursor movement
  const prevCursorRef = useRef<Point | null>(null);

  const handleCursorUpdate = (rawPoint: Point | null) => {
    if (!rawPoint) {
      setCursorPosition(null);
      prevCursorRef.current = null;
      return;
    }

    // Initialize previous point if null
    if (!prevCursorRef.current) {
      setCursorPosition(rawPoint);
      prevCursorRef.current = rawPoint;
      return;
    }

    // Apply simple Linear Interpolation (Lerp) for smoothing
    // Factor 0.3 means we move 30% of the way to the new target per frame
    // Lower = smoother but more lag; Higher = more jitter but faster
    const smoothFactor = 0.3; 
    const smoothedPoint = {
      x: lerp(prevCursorRef.current.x, rawPoint.x, smoothFactor),
      y: lerp(prevCursorRef.current.y, rawPoint.y, smoothFactor)
    };

    prevCursorRef.current = smoothedPoint;
    setCursorPosition(smoothedPoint);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white select-none">
      
      {/* 1. Canvas Layer (Bottom) */}
      <DrawingCanvas 
        cursorPosition={cursorPosition} 
        isPinching={isPinching}
        drawingState={drawingState}
        clearTrigger={clearTrigger}
        undoTrigger={undoTrigger}
        redoTrigger={redoTrigger}
      />

      {/* 2. UI Layer */}
      <Toolbar 
        drawingState={drawingState}
        setDrawingState={setDrawingState}
        onClear={() => setClearTrigger(prev => prev + 1)}
        onUndo={() => setUndoTrigger(prev => prev + 1)}
        onRedo={() => setRedoTrigger(prev => prev + 1)}
        cursorPosition={cursorPosition}
        isPinching={isPinching}
      />

      {/* 3. Logic/Input Layer */}
      <GestureCamera 
        onCursorUpdate={handleCursorUpdate}
        onPinchUpdate={setIsPinching}
      />

      {/* 4. Feedback Layer (Top) */}
      <CursorOverlay 
        position={cursorPosition}
        isPinching={isPinching}
      />

      {/* Intro / Permission Hint */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none opacity-50 hover:opacity-100 transition-opacity">
        <div className="bg-black/80 text-white p-3 rounded-lg max-w-xs backdrop-blur-sm">
          <h1 className="font-bold mb-1">Gesture Painter</h1>
          <p className="text-xs text-gray-300">
            1. Allow Camera access.<br/>
            2. Show your hand.<br/>
            3. <span className="text-red-500 font-bold">Pinch (Index+Thumb)</span> to Draw or Click.<br/>
            4. Release to Move cursor.
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;