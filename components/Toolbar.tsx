import React, { useEffect, useRef } from 'react';
import { BrushMode, DrawingState, Point } from '../types';

interface ToolbarProps {
  drawingState: DrawingState;
  setDrawingState: React.Dispatch<React.SetStateAction<DrawingState>>;
  onClear: () => void;
  onUndo: () => void;
  onRedo: () => void;
  cursorPosition: Point | null;
  isPinching: boolean;
}

const COLORS = [
  '#000000', // Black
  '#EF4444', // Red
  '#22C55E', // Green
  '#3B82F6', // Blue
  '#F59E0B', // Yellow
  '#8B5CF6', // Purple
  '#EC4899', // Pink
];

const Toolbar: React.FC<ToolbarProps> = ({
  drawingState,
  setDrawingState,
  onClear,
  onUndo,
  onRedo,
  cursorPosition,
  isPinching,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  
  // Ref to track previous pinch state for click detection
  const wasPinchingRef = useRef(false);

  // Debounce for button clicks
  const lastClickTime = useRef(0);

  useEffect(() => {
    if (!cursorPosition || !containerRef.current) {
      wasPinchingRef.current = isPinching;
      return;
    }

    // Identify which element is under the cursor
    const element = document.elementFromPoint(cursorPosition.x, cursorPosition.y) as HTMLElement | null;
    
    // Interaction Logic
    if (isPinching) {
      // SLIDER INTERACTION: Continuous update while pinching
      if (element && element === sliderRef.current) {
        const rect = sliderRef.current.getBoundingClientRect();
        const percent = Math.min(Math.max((cursorPosition.x - rect.left) / rect.width, 0), 1);
        const newValue = Math.round(percent * 49 + 1); // 1 to 50
        setDrawingState(prev => ({ ...prev, lineWidth: newValue }));
      }

      // BUTTON / COLOR INTERACTION: Trigger only on "Click" (Transition from Open -> Pinch)
      if (!wasPinchingRef.current) {
        const now = Date.now();
        // Prevent accidental double clicks
        if (now - lastClickTime.current > 400) {
          
          if (element) {
            // Color selection
            if (element.dataset.color) {
              setDrawingState(prev => ({ 
                ...prev, 
                color: element.dataset.color!, 
                mode: 'draw' 
              }));
              lastClickTime.current = now;
            }

            const action = element.dataset.action || element.parentElement?.dataset.action;

            if (action === 'erase') {
              setDrawingState(prev => ({ ...prev, mode: 'erase' }));
              lastClickTime.current = now;
            }

            if (action === 'draw') {
               setDrawingState(prev => ({ ...prev, mode: 'draw' }));
               lastClickTime.current = now;
            }

            if (action === 'clear') {
              onClear();
              lastClickTime.current = now;
            }

            if (action === 'undo') {
              onUndo();
              lastClickTime.current = now;
            }

            if (action === 'redo') {
              onRedo();
              lastClickTime.current = now;
            }
          }
        }
      }
    }

    wasPinchingRef.current = isPinching;
  }, [cursorPosition, isPinching, setDrawingState, onClear, onUndo, onRedo]);

  return (
    <div 
      ref={containerRef}
      className="absolute bottom-0 left-0 right-0 h-40 bg-white/95 backdrop-blur-md shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-30 flex flex-col items-center justify-center px-4 pb-4 rounded-t-3xl border-t border-gray-200"
    >
      <div className="w-12 h-1.5 bg-gray-300 rounded-full mb-3 mt-1" />
      
      <div className="flex w-full max-w-5xl items-center justify-between gap-4">
        
        {/* Left: Tools */}
        <div className="flex flex-col gap-2 items-center">
          <div className="flex gap-2">
            <button
              data-action="draw"
              className={`p-3 rounded-xl transition-all ${drawingState.mode === 'draw' ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
               {/* Pencil */}
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
            </button>
            <button
              data-action="erase"
              className={`p-3 rounded-xl transition-all ${drawingState.mode === 'erase' ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {/* Eraser */}
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>
            </button>
          </div>
          
          <div className="flex gap-2">
            <button
              data-action="undo"
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
              title="Undo"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>
            </button>
            <button
              data-action="redo"
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
              title="Redo"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/></svg>
            </button>
            <button
              data-action="clear"
              className="px-3 py-2 text-xs font-bold text-red-500 bg-red-50 rounded-lg border border-red-100 hover:bg-red-100 transition-colors"
            >
              CLR
            </button>
          </div>
        </div>

        {/* Center: Slider & Preview */}
        <div className="flex-1 flex flex-col gap-2 items-center justify-center px-4">
          <div className="flex items-center gap-4 w-full">
            <span className="text-xs font-bold text-gray-400">THIN</span>
            <input
              ref={sliderRef}
              type="range"
              min="1"
              max="50"
              value={drawingState.lineWidth}
              onChange={(e) => setDrawingState(prev => ({...prev, lineWidth: parseInt(e.target.value)}))}
              className="w-full h-8 cursor-pointer"
            />
            <span className="text-xs font-bold text-gray-400">THICK</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 w-12 text-right">{drawingState.lineWidth}px</span>
            <div 
              className="rounded-full border border-gray-300 shadow-sm"
              style={{
                width: drawingState.lineWidth,
                height: drawingState.lineWidth,
                backgroundColor: drawingState.mode === 'erase' ? '#fff' : drawingState.color,
                backgroundImage: drawingState.mode === 'erase' ? 'url("data:image/svg+xml,%3Csvg width=\'6\' height=\'6\' viewBox=\'0 0 6 6\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'0.1\' fill-rule=\'evenodd\'%3E%3Cpath d=\'M5 0h1v1H5zM0 5h1v1H0z\'/%3E%3C/g%3E%3C/svg%3E")' : 'none'
              }}
            />
          </div>
        </div>

        {/* Right: Colors */}
        <div className="grid grid-cols-4 gap-2">
          {COLORS.map((color) => (
            <button
              key={color}
              data-color={color}
              className={`w-9 h-9 rounded-full border-2 transition-transform ${drawingState.color === color && drawingState.mode === 'draw' ? 'border-gray-800 scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Toolbar;