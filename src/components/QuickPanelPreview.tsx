import {useEffect, useRef, useState} from 'react';
import {
  BatteryCharging,
  BatteryFull,
  ChevronDown,
  ChevronUp,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  Signal,
  Plane,
  X,
} from 'lucide-react';
import {resolveActiveTileColor} from '../lib/presets';
import {PanelConfig, QuickTile} from '../types/panel';
import {TileIcon} from './TileIcon';
import {WallpaperBackdrop} from './WallpaperBackdrop';

interface QuickPanelPreviewProps {
  config: PanelConfig;
  mediaUrl: string | null;
  mediaIsVideo: boolean;
  onToggleTile: (tileId: string) => void;
  onChangeBrightness: (value: number) => void;
  onChangeVolume: (value: number) => void;
  onScreenshot: () => void;
  isFullscreen?: boolean;
  onCloseFullscreen?: () => void;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
}

export function QuickPanelPreview({
  config,
  mediaUrl,
  mediaIsVideo,
  onToggleTile,
  onChangeBrightness,
  onChangeVolume,
  onScreenshot,
  isFullscreen = false,
  onCloseFullscreen,
  videoRef,
}: QuickPanelPreviewProps) {
  const [now, setNow] = useState(() => new Date());
  const [panelOpen, setPanelOpen] = useState(true);
  const [animKey, setAnimKey] = useState(0);
  const [lastTappedId, setLastTappedId] = useState<string | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [dragStartY, setDragStartY] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  const triggerOpen = () => {
    setPanelOpen(true);
    setAnimKey((k) => k + 1);
  };

  const triggerClose = () => {
    setPanelOpen(false);
  };

  const handleTilePress = (tile: QuickTile) => {
    setLastTappedId(tile.id);
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    tapTimerRef.current = window.setTimeout(() => setLastTappedId(null), 260);

    if (tile.id === 'screenshot') {
      setShutterFlash(true);
      window.setTimeout(() => setShutterFlash(false), 450);
      onScreenshot();
      return;
    }

    onToggleTile(tile.id);
  };

  // Drag down / up gesture for the shade handle
  const onPointerDownShade = (e: React.PointerEvent) => {
    setDragStartY(e.clientY);
  };

  const onPointerMoveShade = (e: React.PointerEvent) => {
    if (dragStartY === null) return;
    const dy = e.clientY - dragStartY;
    setDragOffset(Math.max(-90, Math.min(90, dy)));
  };

  const onPointerUpShade = () => {
    if (dragStartY === null) return;
    if (panelOpen && dragOffset < -36) {
      triggerClose();
    } else if (!panelOpen && dragOffset > 28) {
      triggerOpen();
    }
    setDragStartY(null);
    setDragOffset(0);
  };

  const timeFormatted = now.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateFormatted = now.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const wifiTile = config.tiles.find((t) => t.id === 'wifi');
  const dataTile = config.tiles.find((t) => t.id === 'mobile_data');
  const airplaneTile = config.tiles.find((t) => t.id === 'airplane');
  const flashlightTile = config.tiles.find((t) => t.id === 'flashlight');
  const batterySaverTile = config.tiles.find((t) => t.id === 'battery_saver');

  const isLight = config.themeMode === 'light';
  const isAmoled = config.themeMode === 'amoled';

  const overlayColor = isLight
    ? `rgba(244, 244, 245, ${config.panelOpacity / 100})`
    : isAmoled
      ? `rgba(0, 0, 0, ${config.panelOpacity / 100})`
      : `rgba(9, 9, 11, ${config.panelOpacity / 100})`;

  const blurClass =
    config.panelBlur === 'none'
      ? ''
      : config.panelBlur === 'soft'
        ? 'backdrop-blur-md'
        : 'backdrop-blur-2xl';

  const animClass =
    config.animation === 'suave'
      ? 'anim-panel-suave'
      : config.animation === 'rebote'
        ? 'anim-panel-rebote'
        : config.animation === 'fade'
          ? 'anim-panel-fade'
          : '';

  const cardSurfaceStyle: React.CSSProperties = {
    backgroundColor: isLight
      ? 'rgba(255, 255, 255, 0.62)'
      : isAmoled
        ? 'rgba(0, 0, 0, 0.72)'
        : 'rgba(18, 18, 22, 0.56)',
    borderColor:
      config.borderStyle === 'none'
        ? 'transparent'
        : isLight
          ? 'rgba(24, 24, 27, 0.12)'
          : 'rgba(255, 255, 255, 0.12)',
    borderWidth: config.borderStyle === 'none' ? 0 : 1,
    boxShadow: config.showShadow ? '0 10px 30px rgba(0, 0, 0, 0.28)' : 'none',
  };

  const cardRadiusClass =
    config.borderStyle === 'square'
      ? 'rounded-lg'
      : config.borderStyle === 'none'
        ? 'rounded-2xl'
        : 'rounded-3xl';

  const activeInfo = resolveActiveTileColor(config);
  const visibleTiles = config.tiles.filter((t) => t.visible);

  const iconBoxSizeClass =
    config.tileSize === 'sm'
      ? 'w-11 h-11'
      : config.tileSize === 'lg'
        ? 'w-14 h-14'
        : 'w-12 h-12';

  const shapeRadiusClass =
    config.tileShape === 'round'
      ? 'rounded-full'
      : config.tileShape === 'square'
        ? 'rounded-xl'
        : 'rounded-2xl';

  const getTileLabel = (tile: QuickTile) => {
    if (tile.id === 'sound') {
      if (config.soundMode === 'vibrate') return 'Vibrar';
      if (config.soundMode === 'silent') return 'Silencio';
      return 'Sonido';
    }
    return tile.label;
  };

  const getTileSubtitle = (tile: QuickTile) => {
    if (tile.id === 'sound') {
      if (config.soundMode === 'vibrate') return 'Solo vibra';
      if (config.soundMode === 'silent') return 'Muteado';
      return `Vol ${config.volumeLevel}%`;
    }
    if (tile.id === 'auto_brightness') {
      return tile.active ? 'Auto' : 'Manual';
    }
    if (tile.id === 'flashlight') {
      return tile.active ? 'Encendida' : 'Apagada';
    }
    return tile.subtitle;
  };

  const sliderTrackFill = (): React.CSSProperties => {
    if (config.sliderStyle === 'gradient' && !config.flatCleanMode) {
      return {
        backgroundImage: `linear-gradient(90deg, ${config.sliderColor}, #60a5fa)`,
      };
    }
    if (config.sliderStyle === 'neon' && !config.flatCleanMode) {
      return {
        backgroundColor: config.sliderColor,
        boxShadow: `0 0 14px ${config.sliderColor}aa`,
      };
    }
    return {
      backgroundColor: config.sliderColor,
    };
  };

  // Real preview brightness dimming controlled by brightness slider
  const screenBrightnessFilter = `brightness(${Math.max(32, Math.min(115, 25 + config.brightnessLevel * 0.85))}%)`;

  const containerClasses = isFullscreen
    ? 'relative w-full h-[100dvh] overflow-hidden select-none'
    : 'relative w-full max-w-[390px] aspect-[9/19.2] max-h-[760px] rounded-[2.6rem] overflow-hidden select-none shadow-2xl border-[6px] border-zinc-800 mx-auto';

  return (
    <div
      className={containerClasses}
      style={{filter: screenBrightnessFilter}}
      onPointerMove={onPointerMoveShade}
      onPointerUp={onPointerUpShade}
      onPointerCancel={onPointerUpShade}
    >
      {/* Background media layer (image / muted looping video / live canvas / preset / solid / gradient) */}
      <WallpaperBackdrop
        background={config.background}
        mediaUrl={mediaUrl}
        mediaIsVideo={mediaIsVideo}
        flatCleanMode={config.flatCleanMode}
        videoRef={videoRef}
      />

      {/* Flashlight visual effect when turned on */}
      {flashlightTile?.active && (
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(255,252,232,0.58) 0%, rgba(254,243,199,0.18) 38%, transparent 72%)',
          }}
        />
      )}

      {/* Subtle panel tint + blur when panel is open */}
      <div
        className={`absolute inset-0 transition-all duration-300 ${panelOpen ? blurClass : 'backdrop-blur-none'}`}
        style={{
          backgroundColor: panelOpen ? overlayColor : 'transparent',
          opacity: panelOpen ? 1 : 0,
        }}
      />

      {/* Top status bar (always visible) */}
      <div
        className={`relative z-20 flex items-center justify-between px-6 pt-3 pb-2 text-xs font-semibold ${
          isLight ? 'text-zinc-900' : 'text-white'
        }`}
        style={{
          textShadow: isLight ? 'none' : '0 1px 4px rgba(0,0,0,0.45)',
        }}
      >
        <span className="font-mono-tabular tracking-tight">{timeFormatted}</span>

        {/* Camera punch-hole on framed preview */}
        {!isFullscreen && (
          <div className="w-3 h-3 rounded-full bg-black ring-1 ring-zinc-700/70" aria-hidden="true" />
        )}

        <div className="flex items-center gap-1.5">
          {airplaneTile?.active ? (
            <Plane className="w-3.5 h-3.5" aria-label="Modo avión" />
          ) : (
            <>
              {dataTile?.active && <Signal className="w-3.5 h-3.5" aria-label="Señal móvil" />}
              {wifiTile?.active && <Wifi className="w-3.5 h-3.5" aria-label="Wi-Fi conectado" />}
            </>
          )}
          <div className="flex items-center gap-0.5 ml-0.5">
            {batterySaverTile?.active ? (
              <BatteryCharging className="w-4 h-4 text-amber-400" />
            ) : (
              <BatteryFull className="w-4 h-4" />
            )}
            <span className="font-mono-tabular text-[11px]">84%</span>
          </div>
          {isFullscreen && onCloseFullscreen && (
            <button
              type="button"
              onClick={onCloseFullscreen}
              className="ml-2 p-1.5 rounded-full bg-black/45 text-white hover:bg-black/70 transition-colors min-w-[32px] min-h-[32px] flex items-center justify-center"
              aria-label="Cerrar vista previa"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Closed home screen state (lets user pull down the Quick Panel!) */}
      {!panelOpen && (
        <div
          className="relative z-20 flex flex-col items-center justify-between h-[calc(100%-36px)] px-5 pb-8 pt-6 cursor-grab active:cursor-grabbing"
          onPointerDown={onPointerDownShade}
        >
          <button
            type="button"
            onClick={triggerOpen}
            className="flex flex-col items-center gap-1.5 px-5 py-2.5 rounded-full bg-black/45 backdrop-blur-md text-white text-xs font-medium hover:bg-black/65 transition-colors border border-white/15"
          >
            <ChevronDown className="w-4 h-4" />
            <span>Bajar panel rápido</span>
          </button>

          <div className="text-center">
            <div
              className="font-bold tabular-nums leading-none"
              style={{
                fontFamily: `"${config.clockFont}", sans-serif`,
                fontSize: `${Math.min(64, Math.round(config.clockSize * 1.25))}px`,
                color: config.clockColor,
                textShadow: isLight ? 'none' : '0 4px 18px rgba(0,0,0,0.45)',
              }}
            >
              {timeFormatted}
            </div>
            <p
              className="mt-1.5 text-sm capitalize"
              style={{
                fontFamily: `"${config.clockFont}", sans-serif`,
                color: config.dateColor,
              }}
            >
              {dateFormatted}
            </p>
          </div>

          <div className="w-24 h-1 rounded-full bg-white/45" />
        </div>
      )}

      {/* Open Quick Panel shade */}
      {panelOpen && (
        <div
          key={animKey}
          className={`relative z-20 flex flex-col h-[calc(100%-36px)] px-4 pt-1 pb-4 ${animClass}`}
          style={{
            transform: dragOffset !== 0 ? `translateY(${dragOffset * 0.45}px)` : undefined,
          }}
        >
          {/* Scrim for crisp clock readability */}
          <div className="flex-1 overflow-y-auto custom-scroll pr-0.5 space-y-3">
            {/* Hero Clock & Date */}
            <div className="flex items-end justify-between px-1 pt-2 pb-1">
              <div>
                <div
                  className="font-bold tabular-nums leading-none tracking-tight"
                  style={{
                    fontFamily: `"${config.clockFont}", sans-serif`,
                    fontSize: `${config.clockSize}px`,
                    color: config.clockColor,
                    textShadow: isLight ? 'none' : '0 2px 12px rgba(0,0,0,0.38)',
                  }}
                >
                  {timeFormatted}
                </div>
                <div
                  className="mt-1 text-xs font-medium capitalize"
                  style={{
                    fontFamily: `"${config.clockFont}", sans-serif`,
                    color: config.dateColor,
                  }}
                >
                  {dateFormatted}
                </div>
              </div>
              <button
                type="button"
                onClick={triggerClose}
                className={`p-2 rounded-full transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center ${
                  isLight
                    ? 'bg-zinc-900/10 text-zinc-900 hover:bg-zinc-900/20'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                aria-label="Subir panel"
                title="Subir panel"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Toggle Grid Card */}
            <div className={`p-3.5 ${cardRadiusClass}`} style={cardSurfaceStyle}>
              {visibleTiles.length === 0 ? (
                <p
                  className={`py-6 text-center text-xs ${
                    isLight ? 'text-zinc-600' : 'text-zinc-300'
                  }`}
                >
                  No hay botones visibles. Activa alguno en la pestaña Botones.
                </p>
              ) : (
                <div
                  className={
                    config.tileShape === 'pill'
                      ? 'grid grid-cols-2 gap-2.5'
                      : 'grid grid-cols-4 gap-x-2 gap-y-3.5'
                  }
                >
                  {visibleTiles.map((tile) => {
                    const isActive =
                      tile.id === 'sound' ? config.soundMode !== 'silent' : tile.active;
                    const tapped = lastTappedId === tile.id;
                    const displayLabel = getTileLabel(tile);
                    const displaySub = getTileSubtitle(tile);

                    const tileVisualStyle: React.CSSProperties = isActive
                      ? {
                          background: activeInfo.isRainbow ? undefined : activeInfo.background,
                          color: activeInfo.textColor,
                          boxShadow:
                            config.showShadow && !config.flatCleanMode
                              ? `0 6px 16px ${activeInfo.glowColor}`
                              : config.showShadow
                                ? '0 3px 10px rgba(0,0,0,0.2)'
                                : 'none',
                        }
                      : {
                          backgroundColor: config.inactiveColor,
                          color: isLight ? '#18181b' : '#f4f4f5',
                        };

                    if (config.tileShape === 'pill') {
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => handleTilePress(tile)}
                          className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[52px] rounded-2xl transition-all duration-150 active:scale-95 text-left ${
                            isActive && activeInfo.isRainbow ? 'rainbow-animated' : ''
                          } ${tapped ? 'anim-tile-tap' : ''}`}
                          style={tileVisualStyle}
                        >
                          <span className="shrink-0 flex items-center justify-center">
                            <TileIcon
                              icon={tile.icon}
                              soundMode={config.soundMode}
                              className="w-4 h-4"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[11px] font-semibold leading-tight truncate">
                              {displayLabel}
                            </span>
                            {displaySub && (
                              <span className="block text-[10px] opacity-75 leading-tight truncate">
                                {displaySub}
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => handleTilePress(tile)}
                        className="group flex flex-col items-center gap-1.5 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded-xl"
                      >
                        <div
                          className={`${iconBoxSizeClass} ${shapeRadiusClass} flex items-center justify-center transition-all duration-150 active:scale-90 ${
                            isActive && activeInfo.isRainbow ? 'rainbow-animated' : ''
                          } ${tapped ? 'anim-tile-tap' : ''}`}
                          style={tileVisualStyle}
                        >
                          <TileIcon
                            icon={tile.icon}
                            soundMode={config.soundMode}
                            className={config.tileSize === 'lg' ? 'w-6 h-6' : 'w-5 h-5'}
                          />
                        </div>
                        <span
                          className={`text-[10.5px] font-medium leading-tight text-center truncate w-full px-0.5 ${
                            isLight ? 'text-zinc-900' : 'text-zinc-100'
                          }`}
                        >
                          {displayLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sliders Card: Brightness & Volume */}
            <div className={`p-3.5 space-y-3.5 ${cardRadiusClass}`} style={cardSurfaceStyle}>
              {/* Brightness */}
              <div>
                <div
                  className={`flex items-center justify-between mb-1.5 text-[11px] font-medium ${
                    isLight ? 'text-zinc-800' : 'text-zinc-200'
                  }`}
                >
                  <span>Brillo</span>
                  <span className="font-mono-tabular opacity-80">{config.brightnessLevel}%</span>
                </div>
                <div
                  className={`relative h-8 w-full overflow-hidden ${
                    config.borderStyle === 'square' ? 'rounded-md' : 'rounded-full'
                  } ${isLight ? 'bg-zinc-900/12' : 'bg-white/14'}`}
                >
                  <div
                    className="absolute inset-y-0 left-0 transition-[width] duration-100 rounded-full"
                    style={{
                      width: `${Math.max(8, config.brightnessLevel)}%`,
                      ...sliderTrackFill(),
                    }}
                  />
                  <Sun className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white drop-shadow" />
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={config.brightnessLevel}
                    onChange={(e) => onChangeBrightness(Number(e.target.value))}
                    aria-label="Brillo de la vista previa"
                    className="panel-slider-input relative z-10 w-full h-full"
                  />
                </div>
              </div>

              {/* Volume */}
              <div>
                <div
                  className={`flex items-center justify-between mb-1.5 text-[11px] font-medium ${
                    isLight ? 'text-zinc-800' : 'text-zinc-200'
                  }`}
                >
                  <span>Volumen</span>
                  <span className="font-mono-tabular opacity-80">
                    {config.soundMode === 'silent' ? 'Silencio' : `${config.volumeLevel}%`}
                  </span>
                </div>
                <div
                  className={`relative h-8 w-full overflow-hidden ${
                    config.borderStyle === 'square' ? 'rounded-md' : 'rounded-full'
                  } ${isLight ? 'bg-zinc-900/12' : 'bg-white/14'}`}
                >
                  <div
                    className="absolute inset-y-0 left-0 transition-[width] duration-100 rounded-full"
                    style={{
                      width: `${config.soundMode === 'silent' ? 0 : Math.max(8, config.volumeLevel)}%`,
                      ...sliderTrackFill(),
                    }}
                  />
                  {config.soundMode === 'silent' || config.volumeLevel === 0 ? (
                    <VolumeX className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-200 drop-shadow" />
                  ) : (
                    <Volume2 className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white drop-shadow" />
                  )}
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={config.soundMode === 'silent' ? 0 : config.volumeLevel}
                    onChange={(e) => onChangeVolume(Number(e.target.value))}
                    aria-label="Volumen multimedia"
                    className="panel-slider-input relative z-10 w-full h-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Swipe up handle */}
          <div
            className="pt-3 flex flex-col items-center cursor-grab active:cursor-grabbing shrink-0"
            onPointerDown={onPointerDownShade}
            onClick={triggerClose}
            role="button"
            tabIndex={0}
            aria-label="Deslizar para cerrar el panel"
          >
            <div className={`w-16 h-1.5 rounded-full ${isLight ? 'bg-zinc-900/35' : 'bg-white/45'}`} />
          </div>
        </div>
      )}

      {/* Screenshot shutter flash */}
      {shutterFlash && (
        <div className="pointer-events-none absolute inset-0 z-40 bg-white anim-shutter" />
      )}
    </div>
  );
}
