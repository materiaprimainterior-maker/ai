
import React, { useState, useRef, useEffect } from 'react';
import { TransformState } from '../types';

interface StageProps {
  roomImage: string;
  furnitureImage: string | null;
  transform: TransformState;
  setTransform: React.Dispatch<React.SetStateAction<TransformState>>;
}

const Stage: React.FC<StageProps> = ({ roomImage, furnitureImage, transform, setTransform }) => {
  const [isDragging, setIsDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  const getClientPos = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
    return { x: clientX, y: clientY };
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (!furnitureImage) return;
    setIsDragging(true);
    const { x, y } = getClientPos(e);
    setStartPos({ x, y });
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging || !stageRef.current) return;

      const { x, y } = getClientPos(e);
      const rect = stageRef.current.getBoundingClientRect();
      
      const deltaX = ((x - startPos.x) / rect.width) * 100;
      const deltaY = ((y - startPos.y) / rect.height) * 100;

      setTransform(prev => ({
        ...prev,
        x: Math.min(100, Math.max(0, prev.x + deltaX)),
        y: Math.min(100, Math.max(0, prev.y + deltaY))
      }));

      setStartPos({ x, y });
    };

    const handleEnd = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleMove);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, startPos, setTransform]);

  return (
    <div 
      ref={stageRef}
      className="relative aspect-video w-full bg-slate-200 rounded-[2.5rem] overflow-hidden shadow-2xl border border-white group canvas-container cursor-crosshair select-none"
      onMouseDown={handleStart}
      onTouchStart={handleStart}
    >
      {/* Room Background */}
      <img 
        src={roomImage} 
        alt="Room" 
        className="w-full h-full object-cover pointer-events-none"
      />

      {/* Furniture Preview Overlay */}
      {furnitureImage && (
        <div 
          className={`absolute transition-shadow duration-300 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{
            left: `${transform.x}%`,
            top: `${transform.y}%`,
            transform: `
              translate(-50%, -50%) 
              scale(${transform.scale}) 
              rotateX(${transform.rotateX}deg) 
              rotateY(${transform.rotateY}deg) 
              rotateZ(${transform.rotateZ}deg)
              translateZ(${transform.z}px)
            `,
            transformStyle: 'preserve-3d',
            perspective: '1000px'
          }}
        >
          <img 
            src={furnitureImage} 
            alt="Furniture Preview" 
            className={`max-w-[300px] h-auto pointer-events-none drop-shadow-2xl ${isDragging ? 'opacity-80 scale-[1.02]' : 'opacity-100'} transition-all`}
          />
          
          {/* Helpful Drag Indicator */}
          {!isDragging && (
            <div className="absolute inset-0 border-2 border-dashed border-blue-400/50 rounded-lg animate-pulse pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
          )}
        </div>
      )}

      {/* Empty State Instructions */}
      {!furnitureImage && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/5 backdrop-blur-[2px]">
          <div className="bg-white/90 px-6 py-4 rounded-3xl shadow-xl flex items-center gap-3">
            <i className="fa-solid fa-arrow-up-from-bracket text-blue-500"></i>
            <span className="text-xs font-black uppercase tracking-widest text-slate-800">Carica un mobile per iniziare</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stage;
