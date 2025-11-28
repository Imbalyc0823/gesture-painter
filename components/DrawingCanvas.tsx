import React, { useEffect, useRef, useState } from 'react';
import { DrawingState, Point } from '../types';

interface DrawingCanvasProps {
  cursorPosition: Point | null;
  isPinching: boolean;
  drawingState: DrawingState;
  clearTrigger: number;
  undoTrigger: number;
  redoTrigger: number;
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  cursorPosition,
  isPinching,
  drawingState,
  clearTrigger,
  undoTrigger,
  redoTrigger,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lastPoint, setLastPoint] = useState<Point | null>(null);
  
  // History Management
  const historyRef = useRef<ImageData[]>([]);
  const historyStepRef = useRef<number>(-1);
  const prevPinchRef = useRef<boolean>(false);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx && canvas.width > 0 && canvas.height > 0) {
      // If we are in the middle of history and draw/save, discard future
      if (historyStepRef.current < historyRef.current.length - 1) {
        historyRef.current = historyRef.current.slice(0, historyStepRef.current + 1);
      }
      historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      historyStepRef.current = historyRef.current.length - 1;
    }
  };

  const restoreHistory = (index: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx && historyRef.current[index]) {
      ctx.putImageData(historyRef.current[index], 0, 0);
      historyStepRef.current = index;
    }
  };

  // Handle Undo
  useEffect(() => {
    if (undoTrigger > 0 && historyStepRef.current > 0) {
      restoreHistory(historyStepRef.current - 1);
    } else if (undoTrigger > 0 && historyStepRef.current === 0) {
       // Optional: Clear if at start, but usually we just keep initial blank state
       restoreHistory(0);
    }
  }, [undoTrigger]);

  // Handle Redo
  useEffect(() => {
    if (redoTrigger > 0 && historyStepRef.current < historyRef.current.length - 1) {
      restoreHistory(historyStepRef.current + 1);
    }
  }, [redoTrigger]);

  // Initialize History with blank canvas
  useEffect(() => {
    const timer = setTimeout(() => {
        saveToHistory(); 
    }, 100); // Slight delay to ensure size is correct
    return () => clearTimeout(timer);
  }, []);

  // Handle Resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        // Save current content
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        
        if (canvas.width > 0 && canvas.height > 0) {
           tempCtx?.drawImage(canvas, 0, 0);
        }

        // Resize
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;

        // Restore content
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          
          if (tempCanvas.width > 0 && tempCanvas.height > 0) {
            ctx.drawImage(tempCanvas, 0, 0);
          }
        }
        // Note: Resize invalidates history stack consistency regarding dimensions, 
        // but we keep the stack to prevent data loss. 
        // A robust app would resize all history entries.
      }
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  // Handle Clear
  useEffect(() => {
    if (clearTrigger > 0) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx && canvas.width > 0 && canvas.height > 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        saveToHistory();
      }
    }
  }, [clearTrigger]);

  // Handle Drawing Logic & History Save on Stroke End
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx || !cursorPosition) {
      setLastPoint(null);
      prevPinchRef.current = isPinching;
      return;
    }

    // Detect Falling Edge of Pinch (Release) -> Save History
    if (prevPinchRef.current && !isPinching) {
       saveToHistory();
    }
    prevPinchRef.current = isPinching;

    // Only draw if we are pinching
    if (isPinching) {
      // Check if we are drawing inside the toolbar area (simplified check: bottom 160px)
      const toolbarHeight = 160; 
      if (cursorPosition.y > window.innerHeight - toolbarHeight) {
        setLastPoint(null); 
        return;
      }

      ctx.lineWidth = drawingState.lineWidth;
      ctx.strokeStyle = drawingState.color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (drawingState.mode === 'erase') {
        ctx.globalCompositeOperation = 'destination-out';
      } else {
        ctx.globalCompositeOperation = 'source-over';
      }

      if (lastPoint) {
        ctx.beginPath();
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(cursorPosition.x, cursorPosition.y);
        ctx.stroke();
      }

      setLastPoint(cursorPosition);
    } else {
      setLastPoint(null);
    }
  }, [cursorPosition, isPinching, drawingState]);

  return (
    <div className="absolute inset-0 z-10 bg-white shadow-inner">
      <canvas
        ref={canvasRef}
        className="block touch-none"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

export default DrawingCanvas;