
import React, { useState, useMemo } from 'react';
import Stage from './components/Stage';
import Controls from './components/Controls';
import { GeminiService } from './services/geminiService';
import { AppState, TransformState } from './types';

const INITIAL_TRANSFORM: TransformState = {
  x: 50,
  y: 75,
  z: 0,
  scale: 1,
  rotateX: 0,
  rotateY: 0,
  rotateZ: 0
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [roomImage, setRoomImage] = useState<string | null>(null);
  const [furnitureImage, setFurnitureImage] = useState<string | null>(null);
  const [finalRender, setFinalRender] = useState<string | null>(null);
  const [spatialScan, setSpatialScan] = useState<string>('');
  const [transform, setTransform] = useState<TransformState>(INITIAL_TRANSFORM);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const gemini = useMemo(() => new GeminiService(), []);

  const handleFileUpload = (type: 'room' | 'furniture') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      if (type === 'room') {
        setRoomImage(base64);
        setAppState(AppState.ROOM_UPLOADED);
      } else {
        setFurnitureImage(base64);
        setAppState(AppState.FURNITURE_UPLOADED);
      }
    };
    reader.readAsDataURL(file);
  };

  const performScanning = async () => {
    if (!roomImage) return;
    setIsScanning(true);
    try {
      const scanData = await gemini.scanScene(roomImage);
      setSpatialScan(scanData);
    } catch (err) {
      console.error(err);
      alert("Errore durante lo scanning 3D.");
    } finally {
      setIsScanning(false);
    }
  };

  const cleanRoomImage = async () => {
    if (!roomImage) return;
    setIsCleaning(true);
    try {
      const cleaned = await gemini.cleanImage(roomImage);
      if (cleaned) {
        setRoomImage(cleaned);
      }
    } catch (err) {
      console.error(err);
      alert("Errore durante la pulizia avanzata.");
    } finally {
      setIsCleaning(false);
    }
  };

  const handleRender = async () => {
    if (!roomImage || !furnitureImage) return;
    setAppState(AppState.RENDERING);
    setIsProcessing(true);
    try {
      // Ensure scan exists
      let currentScan = spatialScan;
      if (!currentScan) {
        currentScan = await gemini.scanScene(roomImage);
        setSpatialScan(currentScan);
      }

      const renderedUrl = await gemini.renderRealisticScene(roomImage, furnitureImage, transform, currentScan);
      if (renderedUrl) {
        setFinalRender(renderedUrl);
        setAppState(AppState.DONE);
      }
    } catch (err) {
      console.error(err);
      alert("Errore durante il rendering ad alta precisione.");
      setAppState(AppState.FURNITURE_UPLOADED);
    } finally {
      setIsProcessing(false);
    }
  };

  const useAsBase = () => {
    if (!finalRender) return;
    setRoomImage(finalRender);
    setFurnitureImage(null);
    setFinalRender(null);
    setSpatialScan(''); // Rescan for the new combined scene
    setTransform(INITIAL_TRANSFORM);
    setAppState(AppState.ROOM_UPLOADED);
  };

  const reset = () => {
    setAppState(AppState.IDLE);
    setRoomImage(null);
    setFurnitureImage(null);
    setFinalRender(null);
    setSpatialScan('');
    setTransform(INITIAL_TRANSFORM);
  };

  return (
    <div className="min-h-screen pb-20 bg-[#F1F3F6]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <i className="fa-solid fa-cube"></i>
            </div>
            <div>
              <h1 className="text-sm font-black uppercase tracking-tighter text-slate-800">Precision Backend 3D</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-0.5">Scansione e Posizionamento</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             {roomImage && appState !== AppState.DONE && appState !== AppState.RENDERING && (
               <div className="flex gap-2">
                 <button 
                   onClick={performScanning}
                   disabled={isScanning || isCleaning}
                   className={`px-4 py-2 text-[10px] font-black rounded-full transition-all flex items-center gap-2 uppercase tracking-widest ${spatialScan ? 'bg-green-100 text-green-600 border border-green-200' : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'}`}
                 >
                   {isScanning ? <i className="fa-solid fa-radar fa-spin"></i> : <i className="fa-solid fa-vector-square"></i>}
                   {spatialScan ? 'Volume Scansionato' : 'Scan 3D Stanza'}
                 </button>
                 <button 
                   onClick={cleanRoomImage}
                   disabled={isCleaning || isScanning}
                   className={`px-4 py-2 text-[10px] font-black rounded-full transition-all flex items-center gap-2 uppercase tracking-widest ${isCleaning ? 'bg-blue-100 text-blue-600' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'}`}
                 >
                   {isCleaning ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-broom"></i>}
                   Pulizia Profonda
                 </button>
               </div>
             )}
             {appState !== AppState.IDLE && (
               <button onClick={reset} className="text-xs font-bold text-slate-500 hover:text-red-500 uppercase tracking-widest transition-colors">
                 Reset
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {appState === AppState.IDLE && (
          <div className="min-h-[65vh] flex flex-col items-center justify-center text-center space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <div className="max-w-3xl space-y-4">
              <span className="px-4 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full">Tecnologia LiDAR AI</span>
              <h2 className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tighter">
                Arreda con <br/><span className="text-indigo-600">Precisione 3D.</span>
              </h2>
              <p className="text-lg text-slate-500 font-medium max-w-xl mx-auto leading-relaxed">
                Il nostro motore di rendering scansiona il volume della stanza, elimina lo sporco di cantiere e posiziona ogni mobile sulle tre assi con accuratezza millimetrica.
              </p>
            </div>

            <label className="w-full max-w-xl border-4 border-dashed border-slate-300 rounded-[3rem] p-12 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-white transition-all shadow-sm group">
              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload('room')} />
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <i className="fa-solid fa-camera-retro text-2xl"></i>
              </div>
              <p className="mt-4 text-lg font-bold text-slate-700">Carica Immagine Stanza</p>
            </label>
          </div>
        )}

        {(appState === AppState.ROOM_UPLOADED || appState === AppState.FURNITURE_UPLOADED) && (
          <div className="grid lg:grid-cols-12 gap-10 items-start animate-in fade-in duration-500">
            <div className="lg:col-span-8 space-y-6">
              <div className="relative group overflow-hidden rounded-[2.5rem]">
                <Stage roomImage={roomImage!} furnitureImage={furnitureImage} transform={transform} setTransform={setTransform} />
                
                {/* 3D Scanning Visualizers */}
                {isScanning && (
                  <div className="absolute inset-0 z-10 pointer-events-none">
                    <div className="scanning-grid"></div>
                    <div className="point-cloud"></div>
                    <div className="absolute inset-0 bg-indigo-500/10 backdrop-blur-[1px]"></div>
                  </div>
                )}
                
                {isCleaning && <div className="cleaning-scanner"></div>}

                {/* XYZ Axis Overlay */}
                <div className="absolute bottom-6 right-6 p-4 bg-white/40 backdrop-blur-md rounded-2xl border border-white/50 pointer-events-none flex flex-col gap-2 opacity-60">
                  <div className="flex items-center gap-2 text-[9px] font-black uppercase text-red-600">
                    <div className="w-4 h-0.5 bg-red-600"></div> Asse X
                  </div>
                  <div className="flex items-center gap-2 text-[9px] font-black uppercase text-green-600">
                    <div className="w-4 h-0.5 bg-green-600"></div> Asse Y
                  </div>
                  <div className="flex items-center gap-2 text-[9px] font-black uppercase text-blue-600">
                    <div className="w-4 h-0.5 bg-blue-600"></div> Asse Z
                  </div>
                </div>
              </div>

              {appState === AppState.FURNITURE_UPLOADED && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-200/50">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Coordinate Spaziali (X, Y, Z)</h3>
                    <div className="flex gap-2">
                      <i className="fa-solid fa-microchip text-indigo-400 text-xs"></i>
                    </div>
                  </div>
                  <Controls transform={transform} setTransform={setTransform} />
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-200/50 space-y-8">
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-800">Asset 3D</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Iniezione nel Volume</p>
                </div>
                
                {!furnitureImage ? (
                  <label className="block w-full border-4 border-dashed border-slate-100 rounded-3xl p-12 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer text-center group">
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload('furniture')} />
                    <i className="fa-solid fa-plus text-indigo-500 text-2xl mb-4 block"></i>
                    <p className="text-xs font-black uppercase text-slate-600 tracking-widest">Carica Mobile</p>
                  </label>
                ) : (
                  <div className="space-y-6">
                    <div className="relative p-4 bg-slate-50 rounded-3xl border border-slate-100">
                      <img src={furnitureImage} className="w-full aspect-square rounded-2xl object-contain bg-white shadow-inner" />
                      <button onClick={() => setFurnitureImage(null)} className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-xs shadow-lg hover:scale-110 transition-transform">
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>

                    <div className="space-y-4">
                      <button 
                        onClick={handleRender} 
                        disabled={isProcessing || isScanning}
                        className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                      >
                        {isProcessing ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-bolt-lightning"></i>}
                        Inietta nel Volume
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {(appState === AppState.RENDERING || appState === AppState.DONE) && (
          <div className="max-w-5xl mx-auto space-y-10 animate-in zoom-in-95 duration-500">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter">
                {appState === AppState.RENDERING ? 'Rendering di Precisione...' : 'Compositing Spaziale Completato'}
              </h2>
              <p className="text-slate-500 font-medium">L'IA ha ricostruito il backend 3D e integrato l'asset senza alcun residuo di sporco.</p>
            </div>

            <div className="bg-white p-3 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
              {appState === AppState.RENDERING ? (
                <div className="aspect-video bg-slate-900 flex flex-col items-center justify-center text-white gap-10 rounded-[3rem]">
                  <div className="w-20 h-20 border-[6px] border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                  <div className="text-center space-y-2">
                    <p className="text-xs font-black uppercase tracking-widest text-indigo-400">Back-end Modeling...</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest px-12 leading-relaxed">
                      Sincronizzazione piani, ray-tracing ombre e rimozione detriti cantiere.
                    </p>
                  </div>
                </div>
              ) : (
                <img src={finalRender!} className="w-full h-auto rounded-[3rem]" />
              )}
            </div>

            {appState === AppState.DONE && (
              <div className="flex flex-wrap justify-center items-center gap-6">
                <button onClick={() => setAppState(AppState.FURNITURE_UPLOADED)} className="px-8 py-4 bg-white border border-slate-200 rounded-2xl font-black uppercase tracking-widest text-[11px]">
                  Modifica Coordinate
                </button>
                <button onClick={useAsBase} className="px-10 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-black transition-all shadow-2xl flex items-center gap-3 transform hover:scale-105">
                  <i className="fa-solid fa-layer-plus"></i> Aggiungi Altro
                </button>
                <a href={finalRender!} download="archviz-3d-render.png" className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-xl flex items-center gap-3">
                  <i className="fa-solid fa-download"></i> Salva Immagine
                </a>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
