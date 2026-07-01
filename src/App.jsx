import { useState, useCallback, useEffect, useRef } from 'react';
import StartScreen from './components/StartScreen';
import ShotSelector from './components/ShotSelector';
import CameraView from './components/CameraView';
import CountdownOverlay from './components/CountdownOverlay';
import ReviewScreen from './components/ReviewScreen';
import FilterSelector from './components/FilterSelector';
import PatternSelector from './components/PatternSelector';
import ShapeSelector from './components/ShapeSelector';
import StickerSelector from './components/StickerSelector';
import DraggableSticker from './components/DraggableSticker';
import LayoutSelector from './components/LayoutSelector';
import FrameSelector from './components/FrameSelector';
import PhotoStrip from './components/PhotoStrip';
import DownloadButton from './components/DownloadButton';
import { useCamera } from './hooks/useCamera';
import { useCountdown } from './hooks/useCountdown';
import { usePhotoCapture } from './hooks/usePhotoCapture';
import { FILTERS } from './assets/filters';
import { PATTERNS, CUSTOM_FRAMES } from './assets/patterns';
import { SHAPES } from './assets/shapes';
import { LAYOUTS } from './assets/layouts';
import { FRAMES } from './assets/frames/frameGenerators';

function App() {
  const [screen, setScreen] = useState('start');
  const [shotCount, setShotCount] = useState(4);
  const [flashEnabled, setFlashEnabled] = useState(true);

  const [selectedFilter, setSelectedFilter] = useState('none');
  const [selectedPattern, setSelectedPattern] = useState('solid-white');
  const [selectedShape, setSelectedShape] = useState('rect');
  const [selectedFrame, setSelectedFrame] = useState('none');
  const [placedStickers, setPlacedStickers] = useState([]);
  const [selectedLayout, setSelectedLayout] = useState('classic-strip');
  const [editStep, setEditStep] = useState('design');
  const [retakingIndex, setRetakingIndex] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const camera = useCamera();
  const countdown = useCountdown(3, flashEnabled);
  const capture = usePhotoCapture();

  const handleToggleFlash = useCallback(() => {
    setFlashEnabled(prev => !prev);
  }, []);

  const currentFilter = FILTERS.find((f) => f.id === selectedFilter);
  const filterValue = currentFilter?.value || 'none';
  const allPatterns = [...PATTERNS, ...CUSTOM_FRAMES];
  const currentPattern = allPatterns.find((p) => p.id === selectedPattern);
  const currentShape = SHAPES.find((s) => s.id === selectedShape);
  const currentLayout = LAYOUTS.find((l) => l.id === selectedLayout) || LAYOUTS[0];
  const currentFrame = FRAMES.find((f) => f.id === selectedFrame);
  
  const previewContainerRef = useRef(null);

  useEffect(() => {
    if (screen !== 'edit' || capture.photos.length === 0) return;
    let cancelled = false;

    const generatePreview = async () => {
      setPreviewLoading(true);
      setPreviewUrl(null); // clear stale preview immediately
      if (!cancelled) {
        const url = await capture.generateComposite(
          filterValue,
          currentPattern || null,
          currentShape || null,
          currentLayout,
          [],
          currentFrame || null
        );
        if (!cancelled) {
          setPreviewUrl(url);
          setPreviewLoading(false);
        }
      }
    };
    generatePreview();
    return () => {
      cancelled = true;
      setPreviewLoading(false);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, filterValue, currentPattern, currentShape, currentLayout, currentFrame, capture.photos]);


  const handleAddSticker = useCallback((sticker) => {
    setPlacedStickers(prev => [
      ...prev, 
      { 
        ...sticker, 
        instanceId: Date.now().toString(), 
        x: 50, y: 50, size: 50, rotation: 0 
      }
    ]);
  }, []);

  const handleUpdateSticker = useCallback((updatedSticker) => {
    setPlacedStickers(prev => prev.map(s => s.instanceId === updatedSticker.instanceId ? updatedSticker : s));
  }, []);

  const handleDeleteSticker = useCallback((instanceId) => {
    setPlacedStickers(prev => prev.filter(s => s.instanceId !== instanceId));
  }, []);

  const handleStart = useCallback(() => setScreen('layout'), []);

  const handleLayoutSelect = useCallback((layoutId) => {
    setSelectedLayout(layoutId);
    const layout = LAYOUTS.find(l => l.id === layoutId);
    if (layout && !layout.supportedShots.includes(shotCount)) {
      setShotCount(layout.supportedShots[0]);
    }
    setScreen('shots');
  }, [shotCount]);

  const handleShotSelect = useCallback(async (count) => {
    setShotCount(count);
    setScreen('capture');
    await camera.startCamera();
  }, [camera]);

  const handleCapture = useCallback(async () => {
    if (!camera.videoRef.current) return;
    const captured = await capture.startCapture(camera.videoRef.current, camera.isMirrored, countdown.startCountdown, shotCount, flashEnabled);
    if (captured && captured.length > 0) setScreen('review');
  }, [camera, capture, countdown, shotCount, flashEnabled]);

  const handleRetakeSingle = useCallback(async (index) => {
    setRetakingIndex(index);
    if (camera.status !== 'active') await camera.startCamera();
    setScreen('retake');
    await new Promise((res) => setTimeout(res, 500));
  }, [camera]);

  const handleExecuteRetake = useCallback(async () => {
    if (!camera.videoRef.current || retakingIndex === null) return;
    await capture.retakeSingle(retakingIndex, camera.videoRef.current, camera.isMirrored, countdown.startCountdown, flashEnabled);
    setRetakingIndex(null);
    setScreen('review');
  }, [camera, capture, countdown, retakingIndex, flashEnabled]);

  const handleConfirmPhotos = useCallback(() => {
    camera.stopCamera();
    setScreen('edit');
  }, [camera]);

  const handleFinalize = useCallback(async () => {
    await capture.generateComposite(filterValue, currentPattern || null, currentShape || null, currentLayout, placedStickers, currentFrame || null);
    setScreen('result');
  }, [capture, filterValue, currentPattern, currentShape, currentLayout, placedStickers, currentFrame]);

  const handleStartOver = useCallback(() => {
    capture.reset();
    setSelectedFilter('none');
    setSelectedPattern('solid-white');
    setSelectedShape('rect');
    setSelectedFrame('none');
    setPlacedStickers([]);
    setSelectedLayout('classic-strip');
    setRetakingIndex(null);
    setEditStep('design');
    camera.stopCamera();
    setScreen('start');
  }, [capture, camera]);



  if (screen === 'start') return <StartScreen onStart={handleStart} />;
  
  if (screen === 'layout') {
    return (
      <div className="app-shell w-full flex flex-col items-center justify-center p-6 text-white overflow-hidden">
        <div className="absolute inset-x-0 top-0 mx-auto h-[28rem] w-[28rem] rounded-full bg-sky-500/10 blur-3xl" />
        <h2 className="app-heading text-3xl font-semibold mb-4">Select Layout</h2>
        <p className="app-copy text-sm mb-10 max-w-xs text-center">Choose how your photos will be arranged on the final strip.</p>
        <div className="w-full max-w-md">
          <LayoutSelector selectedLayout={selectedLayout} onSelect={handleLayoutSelect} />
        </div>
      </div>
    );
  }

  if (screen === 'shots') return <ShotSelector onSelect={handleShotSelect} selectedLayout={currentLayout} onBack={() => setScreen('layout')} />;

  if (screen === 'capture') {
    return (
      <div className="app-shell w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden">
        <div className="w-full max-w-2xl flex flex-col gap-6">
          <div className="flex justify-between items-center border-b app-divider pb-4">
            <h1 className="text-xl font-semibold tracking-tight flex items-center gap-2 text-white"><span className="w-3 h-3 bg-sky-300 rounded-full shadow-sm shadow-sky-500/25"></span>Capture</h1>
            {capture.isCapturing ? (
              <span className="text-xs text-slate-300 uppercase tracking-[0.26em] font-semibold flex items-center gap-2">
                <span className="w-2 h-2 bg-rose-400 rounded-full animate-pulse shadow-sm shadow-rose-500/50"></span>
                Shot {capture.currentShot}/{shotCount}
              </span>
            ) : <span className="text-xs text-slate-400 uppercase tracking-[0.26em] font-semibold">{shotCount} shots</span>}
          </div>
          <div className="relative w-full overflow-hidden rounded-[1.5rem]">
            <CameraView ref={camera.videoRef} filterValue="none" mirror={camera.isMirrored} hasMultipleCameras={camera.hasMultipleCameras} onFlip={camera.flipCamera} onToggleMirror={camera.toggleMirror} flashEnabled={flashEnabled} onToggleFlash={handleToggleFlash} status={camera.status} error={camera.error} onRetry={() => camera.startCamera()} />
            <CountdownOverlay count={countdown.count} showFlash={countdown.showFlash} />
            {capture.isCapturing && (
              <div className="absolute top-4 left-4 flex gap-2 z-20">
                {Array.from({ length: shotCount }).map((_, n) => (
                  <div key={n} className={`h-1.5 rounded-full transition-all duration-300 ${n < capture.photos.length ? 'w-8 bg-sky-300' : n === capture.currentShot - 1 ? 'w-5 bg-white' : 'w-2 bg-white/25'}`} />
                ))}
              </div>
            )}
          </div>
          {!capture.isCapturing && camera.status === 'active' && (
            <button onClick={handleCapture} className="app-button-primary w-full justify-between">
              <span>Start Capture</span><span className="w-6 h-6 border-2 border-white/30 rounded-full flex items-center justify-center"><span className="w-2 h-2 bg-white rounded-full"></span></span>
            </button>
          )}
        </div>
      </div>
    );
  }

  if (screen === 'retake') {
    return (
      <div className="app-shell w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden">
        <div className="w-full max-w-2xl flex flex-col gap-6">
          <div className="flex justify-between items-center border-b app-divider pb-4">
            <h1 className="text-xl font-semibold tracking-tight flex items-center gap-2 text-white"><span className="w-3 h-3 bg-rose-400 rounded-full shadow-sm shadow-rose-500/50"></span>Retake Shot {retakingIndex !== null ? retakingIndex + 1 : ''}</h1>
            <button onClick={() => { setRetakingIndex(null); setScreen('review'); }} className="text-xs text-slate-400 uppercase tracking-[0.26em] font-semibold hover:text-white transition-colors cursor-pointer">Cancel</button>
          </div>
          <div className="relative w-full overflow-hidden rounded-[1.5rem]">
            <CameraView ref={camera.videoRef} filterValue="none" mirror={camera.isMirrored} hasMultipleCameras={camera.hasMultipleCameras} onFlip={camera.flipCamera} onToggleMirror={camera.toggleMirror} flashEnabled={flashEnabled} onToggleFlash={handleToggleFlash} status={camera.status} error={camera.error} onRetry={() => camera.startCamera()} />
            <CountdownOverlay count={countdown.count} showFlash={countdown.showFlash} />
          </div>
          {!capture.isCapturing && camera.status === 'active' && (
            <button onClick={handleExecuteRetake} className="app-button-primary w-full justify-between">
              <span>Retake Now</span><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </button>
          )}
        </div>
      </div>
    );
  }

  if (screen === 'review') return <ReviewScreen photos={capture.photos} mirror={camera.isMirrored} onRetake={handleRetakeSingle} onConfirm={handleConfirmPhotos} isRetaking={capture.isCapturing} retakingIndex={retakingIndex} onToggleMirror={camera.toggleMirror} />;

  if (screen === 'edit') {
    return (
      <div className="app-shell w-full flex items-start justify-center p-4 sm:p-6 overflow-y-auto overflow-hidden text-white">
        <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-8">
          <div className="flex-shrink-0 flex flex-col items-center gap-3 lg:sticky lg:top-6">
            <span className="app-eyebrow">Preview</span>
            <div ref={previewContainerRef} className="relative app-frame rounded-[1.75rem] overflow-hidden p-3 w-72 sm:w-80">
              {previewUrl ? (
                <>
                  <img src={previewUrl} alt="Strip preview" className={`w-full rounded-[1.1rem] transition-opacity duration-300 ${previewLoading ? 'opacity-50' : 'opacity-100'} pointer-events-none`} />
                  {placedStickers.map(sticker => (
                    <DraggableSticker key={sticker.instanceId} sticker={sticker} containerRef={previewContainerRef} onUpdate={handleUpdateSticker} onDelete={handleDeleteSticker} />
                  ))}
                </>
              ) : (
                <div className="w-full aspect-[1/3] flex items-center justify-center bg-slate-950/55 rounded-[1.1rem]">
                  <div className="w-6 h-6 border-2 border-slate-700 border-t-sky-300 rounded-full animate-spin" />
                </div>
              )}
              {previewLoading && previewUrl && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/30 backdrop-blur-sm">
                  <div className="w-6 h-6 border-2 border-slate-700 border-t-sky-300 rounded-full animate-spin" />
                </div>
              )}
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-6 app-panel-strong p-6 rounded-[2rem]">
            <div className="flex justify-between items-center pb-4 border-b app-divider"><h1 className="text-2xl font-semibold text-white tracking-tight">Customize your photo</h1></div>
            <div className="flex gap-2 p-1 rounded-full bg-slate-950/45 border border-slate-700/70">
              {['design', 'stickers', 'filter'].map((tab) => (
                <button key={tab} onClick={() => setEditStep(tab)} className={`flex-1 py-2 px-4 rounded-full text-sm font-semibold uppercase tracking-[0.22em] transition-all ${editStep === tab ? 'bg-sky-300 text-slate-950 shadow-md' : 'text-slate-300 hover:bg-white/5'}`}>{tab}</button>
              ))}
            </div>
            <div className="flex-1 min-h-[300px]">
              {editStep === 'design' && (
                <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <PatternSelector selectedPattern={selectedPattern} onSelect={setSelectedPattern} />
                  <ShapeSelector selectedShape={selectedShape} onSelect={setSelectedShape} />
                  <FrameSelector selectedFrame={selectedFrame} onSelect={setSelectedFrame} />
                </div>
              )}
              {editStep === 'stickers' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300"><StickerSelector onSelectSticker={handleAddSticker} /></div>
              )}
              {editStep === 'filter' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300"><FilterSelector selectedFilter={selectedFilter} onSelect={setSelectedFilter} /></div>
              )}
            </div>
            <div className="flex gap-4 mt-6 pt-6 border-t app-divider">
              <button onClick={() => setScreen('review')} className="app-button-secondary px-6">Back</button>
              <button onClick={handleFinalize} className="app-button-primary flex-1 justify-center">
                <span>Download Strip</span><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'result') {
    return (
      <div className="app-shell flex flex-col items-center py-12 px-6 text-white overflow-hidden">
        <div className="w-full max-w-md flex justify-between items-center mb-10 border-b app-divider pb-4">
          <h1 className="text-xl font-semibold tracking-tight">Session Complete</h1><span className="text-xs text-sky-300 uppercase tracking-[0.26em] font-semibold">Ready</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center w-full gap-10">
          <PhotoStrip compositeUrl={capture.compositeUrl} />
          <DownloadButton compositeUrl={capture.compositeUrl} onRetake={handleStartOver} />
        </div>
      </div>
    );
  }
  return null;
}
export default App;
