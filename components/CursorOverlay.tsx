import React from 'react';
import { Point } from '../types';

interface CursorOverlayProps {
  position: Point | null;
  isPinching: boolean;
}

const CursorOverlay: React.FC<CursorOverlayProps> = ({ position, isPinching }) => {
  if (!position) return null;

  return (
    <div
      className="fixed pointer-events-none z-[100] flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 ease-out"
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      {/* Outer Ring */}
      <div 
        className={`rounded-full border-2 transition-all duration-200 ${
          isPinching 
            ? 'w-8 h-8 border-green-500 bg-green-500/20' 
            : 'w-12 h-12 border-blue-400 bg-blue-400/10'
        }`} 
      />
      
      {/* Center Dot */}
      <div className={`absolute rounded-full transition-colors duration-200 ${
        isPinching ? 'w-2 h-2 bg-green-600' : 'w-1 h-1 bg-blue-500'
      }`} />

      {/* Label */}
      <span className={`absolute top-full mt-2 text-[10px] font-bold tracking-wider px-2 py-0.5 rounded shadow-sm ${
        isPinching ? 'bg-green-500 text-white' : 'bg-white/80 text-blue-500 backdrop-blur'
      }`}>
        {isPinching ? 'DRAW' : 'MOVE'}
      </span>
    </div>
  );
};

export default CursorOverlay;
