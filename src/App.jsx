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
import DownloadButton, { downloadUrl } from './components/DownloadButton';
import TimerSelector from './components/TimerSelector';
import ShareButton from './components/ShareButton';
import SessionHistory, { useSessionHistory } from './components/SessionHistory';
import { useCamera } from './hooks/useCamera';
import { useCountdown } from './hooks/useCountdown';
import { usePhotoCapture } from './hooks/usePhotoCapture';
import { generateGifFromPhotos } from './utils/gifExport';
import { FILTERS } from './assets/filters';
import { PATTERNS, CUSTOM_FRAMES } from './assets/patterns';
import { SHAPES } from './assets/shapes';
import { LAYOUTS } from './assets/layouts';
import { FRAMES } from './assets/frames/frameGenerators';

const BORDER_OPTIONS = [
  { value: 0, label: 'None' },
  { value: 4, label: 'Thin' },
  { value: 10, label: 'Medium' },
  { value: 20, label: 'Thick' },
];

function App() {
  const [screen, setScreen] = useState('start');
  const [shotCount, setShotCount] = useState(4);
  const [flashEnabled, setFlashEnabled] = useState(true);
  const [countdownDuration, setCountdownDuration] = useState(3);
  const [mirrorOutput, setMirrorOutput] = useState(false);

  const [selectedFilter, setSelectedFilter] = useState('none');
  const [selectedPattern, setSelectedPattern] = useState('solid-white');
  const [selectedImageFrame, setSelectedImageFrame] = useState('none');
  const [customBgColor, setCustomBgColor] = useState('#ffffff');
  const [selectedShape, setSelectedShape] = useState('rect');
  const [selectedFrame, setSelectedFrame] = useState('none');
  const [placedStickers, setPlacedStickers] = useState([]);
  const [stickerHistory, setStickerHistory] = useState([]); // for undo
  const [selectedLayout, setSelectedLayout] = useState('classic-strip');
  const [editStep, setEditStep] = useState('design');
  const [retakingIndex, setRetakingIndex] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Design extras
  const [borderThickness, setBorderThickness] = useState(0);
  const [footerText, setFooterText] = useState('');
  const [showDate, setShowDate] = useState(false);

  // HD export
  const [isHDLoading, setIsHDLoading] = useState(false);
  const [isGifLoading, setIsGifLoading] = useState(false);

  const camera = useCamera();
  const countdown = useCountdown(countdownDuration, flashEnabled);
  const capture = usePhotoCapture();
  const sessionHistory = useSessionHistory();

  const handleToggleFlash = useCallback(() => {
    setFlashEnabled(prev => !prev);
  }, []);

  const currentFilter = FILTERS.find((f) => f.id === selectedFilter);
  const filterValue = currentFilter?.value || 'none';
  const allPatterns = [...PATTERNS, ...CUSTOM_FRAMES];

  // Build an effective pattern that injects custom color if 'custom-color' is selected
  const customColorPattern = { id: 'custom-color', type: 'color', value: customBgColor, name: 'Custom' };
  const currentPattern = selectedPattern === 'custom-color'
    ? customColorPattern
    : PATTERNS.find((p) => p.id === selectedPattern);

  const currentImageFrame = CUSTOM_FRAMES.find((f) => f.id === selectedImageFrame);

  const currentShape = SHAPES.find((s) => s.id === selectedShape);
  const currentLayout = LAYOUTS.find((l) => l.id === selectedLayout) || LAYOUTS[0];
  const currentFrame = FRAMES.find((f) => f.id === selectedFrame);

  const previewContainerRef = useRef(null);

  const compositeOptions = {
    borderThickness,
    footerText,
    showDate,
    mirrorOutput,
  };

  useEffect(() => {
    if (screen !== 'edit' || capture.photos.length === 0) return;
    let cancelled = false;

    const generatePreview = async () => {
      setPreviewLoading(true);
      setPreviewUrl(null);
      if (!cancelled) {
        const url = await capture.generateComposite(
          filterValue,
          currentPattern || null,
          currentShape || null,
          currentLayout,
          [],
          currentFrame || null,
          { borderThickness, footerText, showDate, mirrorOutput, imageFrame: currentImageFrame || null }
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
  }, [screen, filterValue, currentPattern, currentShape, currentLayout, currentFrame, currentImageFrame, capture.photos, borderThickness, footerText, showDate, mirrorOutput]);

  const handleAddSticker = useCallback((sticker) => {
    setPlacedStickers(prev => {
      const next = [
        ...prev,
        { ...sticker, instanceId: Date.now().toString() + '-' + Math.random().toString(36).substring(2, 9), x: 50, y: 50, size: 50, rotation: 0, zIndex: 10 }
      ];
      setStickerHistory(h => [...h, prev]); // push undo snapshot
      return next;
    });
  }, []);

  const handleUpdateSticker = useCallback((updatedSticker) => {
    setPlacedStickers(prev => prev.map(s => s.instanceId === updatedSticker.instanceId ? updatedSticker : s));
  }, []);

  const handleDeleteSticker = useCallback((instanceId) => {
    setPlacedStickers(prev => {
      setStickerHistory(h => [...h, prev]);
      return prev.filter(s => s.instanceId !== instanceId);
    });
  }, []);

  const handleUndoSticker = useCallback(() => {
    setStickerHistory(prev => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setPlacedStickers(last);
      return prev.slice(0, -1);
    });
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
    await capture.generateComposite(
      filterValue, currentPattern || null, currentShape || null, currentLayout, placedStickers, currentFrame || null,
      { ...compositeOptions, imageFrame: currentImageFrame || null }
    );
    setScreen('result');
  }, [capture, filterValue, currentPattern, currentShape, currentLayout, placedStickers, currentFrame, compositeOptions]);

  // Save to session history after finalize
  useEffect(() => {
    if (screen === 'result' && capture.compositeUrl) {
      sessionHistory.saveSession(capture.compositeUrl);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, capture.compositeUrl]);

  const handleGenerateHD = useCallback(async () => {
    setIsHDLoading(true);
    try {
      const url = await capture.generateComposite(
        filterValue, currentPattern || null, currentShape || null, currentLayout, placedStickers, currentFrame || null,
        { ...compositeOptions, hdScale: 2 }
      );
      if (url) downloadUrl(url, `photobooth-HD-${Date.now()}.png`);
    } finally {
      setIsHDLoading(false);
    }
  }, [capture, filterValue, currentPattern, currentShape, currentLayout, placedStickers, currentFrame, compositeOptions]);

  const handleExportGif = useCallback(async () => {
    if (!capture.photos || capture.photos.length === 0) return;
    setIsGifLoading(true);
    try {
      const gifUrl = await generateGifFromPhotos(capture.photos);
      if (gifUrl) {
        downloadUrl(gifUrl, `photobooth-animated-${Date.now()}.gif`);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to generate GIF');
    } finally {
      setIsGifLoading(false);
    }
  }, [capture.photos]);

  const handleStartOver = useCallback(() => {
    capture.reset();
    setSelectedFilter('none');
    setSelectedPattern('solid-white');
    setSelectedShape('rect');
    setSelectedFrame('none');
    setPlacedStickers([]);
    setStickerHistory([]);
    setSelectedLayout('classic-strip');
    setRetakingIndex(null);
    setEditStep('design');
    setBorderThickness(0);
    setFooterText('');
    setShowDate(false);
    setMirrorOutput(false);
    camera.stopCamera();
    setScreen('start');
  }, [capture, camera]);

  const handleSessionDownload = useCallback((url, id) => {
    downloadUrl(url, `photobooth-session-${id}.png`);
  }, []);

  // Keyboard shortcut: Ctrl+Z for undo sticker
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && screen === 'edit') {
        e.preventDefault();
        handleUndoSticker();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, handleUndoSticker]);


  if (screen === 'start') return <StartScreen onStart={handleStart} />;

  if (screen === 'layout') {
    return (
      <div className="app-shell w-full flex items-center justify-center p-6 overflow-hidden">
        <div className="glow-orb w-[600px] h-[600px] bg-indigo-500/15 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 w-full max-w-5xl flex flex-col items-center animate-fade-scale-in">
          <p className="app-eyebrow mb-3">Step 1</p>
          <h2 className="app-heading text-4xl sm:text-5xl text-gradient mb-4 text-center">Select Layout</h2>
          <p className="app-copy text-base mb-12 max-w-lg text-center">
            Choose how your photos will be arranged. This determines the vibe of your final strip.
          </p>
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
            ) : (
              <div className="flex items-center gap-4">
                <TimerSelector value={countdownDuration} onChange={setCountdownDuration} />
              </div>
            )}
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
        <div className="w-full max-w-6xl flex flex-col lg:flex-row lg:items-start gap-8">
          {/* Preview panel */}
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

          {/* Edit panel */}
          <div className="flex-1 flex flex-col gap-6 app-panel-strong p-6 rounded-[2rem]">
            <div className="flex justify-between items-center pb-4 border-b app-divider">
              <h1 className="text-2xl font-semibold text-white tracking-tight">Customize your photo</h1>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 p-1 rounded-full bg-slate-950/45 border border-slate-700/70">
              {['design', 'stickers', 'filter', 'extras'].map((tab) => (
                <button key={tab} onClick={() => setEditStep(tab)} className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold uppercase tracking-[0.18em] transition-all cursor-pointer ${editStep === tab ? 'bg-sky-300 text-slate-950 shadow-md' : 'text-slate-300 hover:bg-white/5'}`}>{tab}</button>
              ))}
            </div>

            <div className="flex-1 min-h-[300px]">
              {editStep === 'design' && (
                <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <PatternSelector
                    selectedPattern={selectedPattern}
                    onSelect={setSelectedPattern}
                    customColor={customBgColor}
                    onCustomColor={setCustomBgColor}
                    selectedImageFrame={selectedImageFrame}
                    onSelectImageFrame={setSelectedImageFrame}
                  />
                  <ShapeSelector selectedShape={selectedShape} onSelect={setSelectedShape} />
                  <FrameSelector selectedFrame={selectedFrame} onSelect={setSelectedFrame} />

                  {/* Border thickness */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Photo Border</h3>
                    <div className="flex gap-2">
                      {BORDER_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setBorderThickness(opt.value)}
                          className={`flex-1 py-2 px-2 rounded-2xl text-xs font-bold transition-all border cursor-pointer ${
                            borderThickness === opt.value
                              ? 'bg-sky-300/15 border-sky-300/60 text-sky-200'
                              : 'border-slate-700/60 text-slate-400 hover:border-slate-500 hover:text-slate-200 bg-slate-950/30'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {editStep === 'stickers' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                  {/* Undo button */}
                  {stickerHistory.length > 0 && (
                    <div className="flex justify-end mb-3">
                      <button
                        onClick={handleUndoSticker}
                        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-300 uppercase tracking-widest font-semibold transition-colors cursor-pointer"
                        title="Undo last sticker action (Ctrl+Z)"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                        </svg>
                        Undo
                      </button>
                    </div>
                  )}
                  <StickerSelector
                    onSelectSticker={handleAddSticker}
                    placedStickers={placedStickers}
                    onRemoveSticker={handleDeleteSticker}
                  />
                </div>
              )}

              {editStep === 'filter' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <FilterSelector selectedFilter={selectedFilter} onSelect={setSelectedFilter} />
                </div>
              )}

              {editStep === 'extras' && (
                <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
                  {/* Footer text */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Strip Footer</h3>
                    <input
                      type="text"
                      value={footerText}
                      onChange={(e) => setFooterText(e.target.value)}
                      placeholder="e.g. Summer 2025 🌊 or your name…"
                      maxLength={60}
                      className="w-full bg-slate-950/50 border border-slate-700 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400/60 focus:ring-1 focus:ring-sky-400/20 transition-all"
                    />
                  </div>

                  {/* Date stamp toggle */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-200">Date Stamp</p>
                      <p className="text-xs text-slate-500 mt-0.5">Auto-add today's date to the strip footer</p>
                    </div>
                    <button
                      onClick={() => setShowDate(p => !p)}
                      className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer border ${showDate ? 'bg-sky-400/80 border-sky-300/60' : 'bg-slate-700/60 border-slate-600/40'}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${showDate ? 'left-6' : 'left-0.5'}`} />
                    </button>
                  </div>

                  {/* Mirror output toggle */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-200">Mirror Output</p>
                      <p className="text-xs text-slate-500 mt-0.5">Flip the final downloaded strip horizontally</p>
                    </div>
                    <button
                      onClick={() => setMirrorOutput(p => !p)}
                      className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer border ${mirrorOutput ? 'bg-sky-400/80 border-sky-300/60' : 'bg-slate-700/60 border-slate-600/40'}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${mirrorOutput ? 'left-6' : 'left-0.5'}`} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-4 mt-6 pt-6 border-t app-divider">
              <button onClick={() => setScreen('review')} className="app-button-secondary px-6">Back</button>
              <button onClick={handleFinalize} className="app-button-primary flex-1 justify-center">
                <span>Download Strip</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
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
          <h1 className="text-xl font-semibold tracking-tight">Session Complete</h1>
          <span className="text-xs text-sky-300 uppercase tracking-[0.26em] font-semibold">Ready</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center w-full gap-8 max-w-md">
          <PhotoStrip compositeUrl={capture.compositeUrl} />
          <div className="flex gap-3 w-full">
            <DownloadButton
              compositeUrl={capture.compositeUrl}
              onRetake={handleStartOver}
              onGenerateHD={handleGenerateHD}
              isHDLoading={isHDLoading}
            />
            <ShareButton compositeUrl={capture.compositeUrl} />
            <button
               onClick={handleExportGif}
               disabled={isGifLoading}
               className="app-button-secondary px-4 font-bold"
               title="Export as Animated GIF"
            >
               {isGifLoading ? (
                 <div className="w-5 h-5 border-2 border-slate-500 border-t-white rounded-full animate-spin" />
               ) : (
                 'GIF'
               )}
            </button>
          </div>
          <div className="w-full pt-2">
            <SessionHistory
              sessions={sessionHistory.sessions}
              onDelete={sessionHistory.deleteSession}
              onClearAll={sessionHistory.clearAll}
              onDownload={handleSessionDownload}
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default App;
