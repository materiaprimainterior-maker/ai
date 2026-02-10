
import React from 'react';
import { TransformState } from '../types';

interface ControlsProps {
  transform: TransformState;
  setTransform: React.Dispatch<React.SetStateAction<TransformState>>;
}

const Controls: React.FC<ControlsProps> = ({ transform, setTransform }) => {
  const handleChange = (key: keyof TransformState, value: number) => {
    setTransform(prev => ({ ...prev, [key]: value }));
  };

  const ControlGroup = ({ label, icon, value, min, max, step, onChange, colorClass = "accent-blue-600" }: any) => (
    <div className="flex flex-col gap-2 p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-colors">
      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em]">
        <div className="flex items-center gap-2">
          <i className={`${icon} text-slate-500`}></i>
          <span>{label}</span>
        </div>
        <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full tabular-nums">{value.toFixed(value < 10 && value > -10 && step < 1 ? 2 : 0)}</span>
      </div>
      <input 
        type="range" 
        min={min} 
        max={max} 
        step={step} 
        value={value} 
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer ${colorClass}`}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <ControlGroup 
          label="Scale / Size" 
          icon="fa-solid fa-maximize"
          value={transform.scale} 
          min={0.05} 
          max={4} 
          step={0.01} 
          onChange={(v: number) => handleChange('scale', v)} 
        />
        <ControlGroup 
          label="Depth (Z)" 
          icon="fa-solid fa-layer-group"
          value={transform.z} 
          min={-500} 
          max={500} 
          step={1} 
          onChange={(v: number) => handleChange('z', v)} 
        />
        <ControlGroup 
          label="Tilt (X-Axis)" 
          icon="fa-solid fa-arrows-up-down"
          value={transform.rotateX} 
          min={-90} 
          max={90} 
          step={1} 
          onChange={(v: number) => handleChange('rotateX', v)} 
        />
        <ControlGroup 
          label="Rotation (Y-Axis)" 
          icon="fa-solid fa-arrows-left-right"
          value={transform.rotateY} 
          min={-180} 
          max={180} 
          step={1} 
          onChange={(v: number) => handleChange('rotateY', v)} 
        />
        <ControlGroup 
          label="Spin (Z-Axis)" 
          icon="fa-solid fa-rotate"
          value={transform.rotateZ} 
          min={-180} 
          max={180} 
          step={1} 
          onChange={(v: number) => handleChange('rotateZ', v)} 
        />
        <div className="flex items-center justify-center p-4 bg-blue-50 rounded-2xl border border-blue-100">
           <p className="text-[10px] text-blue-500 font-medium text-center uppercase tracking-wider leading-relaxed">
             <i className="fa-solid fa-circle-info mr-1"></i>
             Drag the furniture directly to position it on the floor.
           </p>
        </div>
      </div>
    </div>
  );
};

export default Controls;
