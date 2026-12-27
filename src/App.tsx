import {useCallback, useEffect, useRef, useState} from 'react';
import {
  Bookmark,
  Grid2x2,
  Image as ImageIcon,
  Maximize2,
  Palette,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import {BackgroundEditor} from './components/BackgroundEditor';
import {ButtonsEditor} from './components/ButtonsEditor';
import {PWAInstallButton} from './components/PWAInstallButton';
import {QuickPanelPreview} from './components/QuickPanelPreview';
import {SavedAndGuide} from './components/SavedAndGuide';
import {StyleEditor} from './components/StyleEditor';
import {renderPanelToBlob} from './lib/exportImage';
import {isNativeAndroid} from './lib/nativeOverlay';
import {DEFAULT_WHATSAPP_WALLPAPER} from './lib/presets';
import {
  cloneDefaultConfig,
  getMediaBlob,
  loadConfig,
  loadSavedDesigns,
  loadSlotsMeta,
  persistSavedDesigns,
  persistSlotsMeta,
  saveConfig,
  saveMediaBlob,
} from './lib/storage';
import {
  BackgroundSettings,
  DeviceSlotMeta,
  PanelConfig,
  SavedDesign,
  TileIconId,
} from './types/panel';

type StudioTab = 'fondo' | 'estilo' | 'botones' | 'mas';
type MobileTab = 'panel' | StudioTab;

export default function App() {
  const [config, setConfig] = useState<PanelConfig>(() => loadConfig());
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() => loadSavedDesigns());
  const [deviceSlots, setDeviceSlots] = useState<Record<string, DeviceSlotMeta>>(() =>
    loadSlotsMeta()
  );
  const [desktopTab, setDesktopTab] = useState<StudioTab>('fondo');
  const [mobileTab, setMobileTab] = useState<MobileTab>('panel');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaIsVideo, setMediaIsVideo] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [nativeAvailable, setNativeAvailable] = useState(() => isNativeAndroid());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setNativeAvailable(isNativeAndroid());
    const t = window.setTimeout(() => setNativeAvailable(isNativeAndroid()), 300);
    return () => window.clearTimeout(t);
  }, []);

  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Auto-save configuration to localStorage
  useEffect(() => {
    saveConfig(config);
  }, [config]);

  // Sync root dark/light class with panel themeMode
  useEffect(() => {
    const root = document.documentElement;
    if (config.themeMode === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [config.themeMode]);

  // Resolve active media blob URL from IndexedDB whenever background mediaAssetId changes
  useEffect(() => {
    let cancelled = false;
    const assetId = config.background.mediaAssetId;
    const needsBlob =
      config.background.sourceType === 'upload_image' ||
      config.background.sourceType === 'upload_video' ||
      config.background.sourceType === 'home_wallpaper' ||
      config.background.sourceType === 'lock_wallpaper' ||
      (config.background.sourceType === 'live_wallpaper' && Boolean(assetId));

    const clearOld = () => {
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
        activeObjectUrlRef.current = null;
      }
    };

    if (!needsBlob || !assetId) {
      clearOld();
      setMediaUrl(null);
      setMediaIsVideo(false);
      return;
    }

    getMediaBlob(assetId).then((blob) => {
      if (cancelled) return;
      if (!blob) {
        clearOld();
        setMediaUrl(null);
        setMediaIsVideo(false);
        return;
      }
      clearOld();
      const url = URL.createObjectURL(blob);
      activeObjectUrlRef.current = url;
      setMediaUrl(url);
      setMediaIsVideo(blob.type.startsWith('video/') || config.background.sourceType === 'upload_video');
    });

    return () => {
      cancelled = true;
    };
  }, [config.background.mediaAssetId, config.background.sourceType]);

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
      }
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const updateConfig = useCallback((patch: Partial<PanelConfig>) => {
    setConfig((prev) => ({...prev, ...patch}));
  }, []);

  const updateBackground = useCallback((patch: Partial<BackgroundSettings>) => {
    setConfig((prev) => ({
      ...prev,
      background: {
        ...prev.background,
        ...patch,
        videoMutedForced: true,
      },
    }));
  }, []);

  // Upload image or video directly from phone
  const handleUploadMedia = useCallback(
    async (file: File, kind: 'image' | 'video') => {
      const isVid = kind === 'video' || file.type.startsWith('video/');
      const assetId = `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      await saveMediaBlob(assetId, file);

      updateBackground({
        sourceType: isVid ? 'upload_video' : 'upload_image',
        mediaAssetId: assetId,
        mediaMimeType: file.type || (isVid ? 'video/mp4' : 'image/jpeg'),
        mediaName: file.name,
        videoPlaying: true,
      });

      showToast(
        isVid
          ? 'Video cargado en bucle y sin audio'
          : 'Imagen aplicada al fondo del panel'
      );
    },
    [showToast, updateBackground]
  );

  // Upload into device slots (home / lock / live wallpaper)
  const handleUploadDeviceSlot = useCallback(
    async (
      slot: 'home_wallpaper' | 'lock_wallpaper' | 'live_wallpaper',
      file: File
    ) => {
      const isVid = file.type.startsWith('video/');
      const assetId = `slot_${slot}_${Date.now()}`;
      await saveMediaBlob(assetId, file);

      const nextMeta: DeviceSlotMeta = {
        slot,
        assetId,
        mimeType: file.type || (isVid ? 'video/mp4' : 'image/jpeg'),
        name: file.name,
        isVideo: isVid,
        updatedAt: Date.now(),
      };

      const nextSlots = {...deviceSlots, [slot]: nextMeta};
      setDeviceSlots(nextSlots);
      persistSlotsMeta(nextSlots);

      const hadExistingHome = Boolean(deviceSlots.home_wallpaper);
      const shouldAutoApply =
        slot !== 'home_wallpaper' ||
        config.background.syncWithHomeWallpaper ||
        !hadExistingHome;

      if (shouldAutoApply) {
        updateBackground({
          sourceType: slot,
          mediaAssetId: assetId,
          mediaMimeType: nextMeta.mimeType,
          mediaName: file.name,
          videoPlaying: true,
        });
      }

      if (slot === 'home_wallpaper') {
        showToast(
          shouldAutoApply
            ? config.background.syncWithHomeWallpaper
              ? 'Fondo sincronizado con tu panel'
              : 'Fondo de pantalla guardado y aplicado'
            : 'Fondo actual guardado (sincronización desactivada)'
        );
      } else if (slot === 'lock_wallpaper') {
        showToast('Fondo de bloqueo guardado y aplicado');
      } else {
        showToast('Fondo animado guardado sin audio');
      }
    },
    [config.background.syncWithHomeWallpaper, deviceSlots, showToast, updateBackground]
  );

  const handleActivateDeviceSlot = useCallback(
    (slot: 'home_wallpaper' | 'lock_wallpaper' | 'live_wallpaper') => {
      const meta = deviceSlots[slot];
      if (!meta) return;
      updateBackground({
        sourceType: slot,
        mediaAssetId: meta.assetId,
        mediaMimeType: meta.mimeType,
        mediaName: meta.name,
        videoPlaying: true,
      });
      showToast(`Usando ${slot === 'home_wallpaper' ? 'tu fondo actual' : slot === 'lock_wallpaper' ? 'tu fondo de bloqueo' : 'tu fondo animado'}`);
    },
    [deviceSlots, showToast, updateBackground]
  );

  // Real interactive Quick Tile toggling
  const handleToggleTile = useCallback(
    (tileId: string) => {
      setConfig((prev) => {
        if (tileId === 'sound') {
          const nextMode =
            prev.soundMode === 'sound'
              ? 'vibrate'
              : prev.soundMode === 'vibrate'
                ? 'silent'
                : 'sound';
          return {
            ...prev,
            soundMode: nextMode,
            tiles: prev.tiles.map((t) =>
              t.id === 'sound' ? {...t, active: nextMode !== 'silent'} : t
            ),
          };
        }

        const target = prev.tiles.find((t) => t.id === tileId);
        if (!target) return prev;
        const nextActive = !target.active;

        let nextBrightness = prev.brightnessLevel;
        if (tileId === 'auto_brightness' && nextActive) {
          nextBrightness = 68;
        }

        const nextTiles = prev.tiles.map((t) => {
          if (t.id === tileId) return {...t, active: nextActive};
          // Realistic Airplane Mode turns off Wi-Fi and Mobile Data visually
          if (tileId === 'airplane' && nextActive && (t.id === 'wifi' || t.id === 'mobile_data')) {
            return {...t, active: false};
          }
          return t;
        });

        return {
          ...prev,
          brightnessLevel: nextBrightness,
          tiles: nextTiles,
        };
      });
    },
    []
  );

  const handleChangeBrightness = useCallback((value: number) => {
    setConfig((prev) => ({
      ...prev,
      brightnessLevel: value,
      tiles: prev.tiles.map((t) =>
        t.id === 'auto_brightness' ? {...t, active: false} : t
      ),
    }));
  }, []);

  const handleChangeVolume = useCallback((value: number) => {
    setConfig((prev) => ({
      ...prev,
      volumeLevel: value,
      soundMode: value === 0 ? 'silent' : prev.soundMode === 'silent' ? 'sound' : prev.soundMode,
      tiles: prev.tiles.map((t) =>
        t.id === 'sound' ? {...t, active: value > 0} : t
      ),
    }));
  }, []);

  const handleAddCustomTile = useCallback(
    (label: string, icon: TileIconId) => {
      const id = `custom_${Date.now()}`;
      setConfig((prev) => ({
        ...prev,
        tiles: [
          ...prev.tiles,
          {id, label, subtitle: 'Activo', icon, active: true, visible: true, isCustom: true},
        ],
      }));
      showToast(`Botón "${label}" agregado`);
    },
    [showToast]
  );

  const handleRemoveCustomTile = useCallback(
    (tileId: string) => {
      setConfig((prev) => ({
        ...prev,
        tiles: prev.tiles.filter((t) => t.id !== tileId),
      }));
      showToast('Botón personalizado eliminado');
    },
    [showToast]
  );

  const handleFlatCleanToggle = useCallback(() => {
    setConfig((prev) => {
      const nextFlat = !prev.flatCleanMode;
      return {
        ...prev,
        flatCleanMode: nextFlat,
        activeColorPreset:
          nextFlat && prev.activeColorPreset === 'rainbow' ? 'azul' : prev.activeColorPreset,
        sliderStyle: nextFlat ? 'flat' : prev.sliderStyle,
      };
    });
    showToast('Estilo actualizado');
  }, [showToast]);

  const handleSaveDesign = useCallback(
    (name: string) => {
      const design: SavedDesign = {
        id: `design_${Date.now()}`,
        name,
        createdAt: Date.now(),
        config: {
          ...config,
          background: {...config.background},
          tiles: config.tiles.map((t) => ({...t})),
        },
      };
      const next = [design, ...savedDesigns];
      setSavedDesigns(next);
      persistSavedDesigns(next);
      showToast(`"${name}" guardado`);
    },
    [config, savedDesigns, showToast]
  );

  const handleLoadDesign = useCallback(
    (design: SavedDesign) => {
      setConfig({
        ...design.config,
        background: {...design.config.background, videoMutedForced: true},
        tiles: design.config.tiles.map((t) => ({...t})),
      });
      showToast(`Diseño "${design.name}" aplicado`);
    },
    [showToast]
  );

  const handleDeleteDesign = useCallback(
    (id: string) => {
      const next = savedDesigns.filter((d) => d.id !== id);
      setSavedDesigns(next);
      persistSavedDesigns(next);
      showToast('Diseño eliminado');
    },
    [savedDesigns, showToast]
  );

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadImage = useCallback(async () => {
    setIsExporting(true);
    try {
      const blob = await renderPanelToBlob(config, mediaUrl, previewVideoRef.current);
      downloadBlob(blob, 'lzshade-panel.png');
      showToast('Imagen PNG descargada');
    } catch {
      showToast('No se pudo exportar la imagen');
    } finally {
      setIsExporting(false);
    }
  }, [config, mediaUrl, showToast]);

  const handleShareImage = useCallback(async () => {
    setIsExporting(true);
    try {
      const blob = await renderPanelToBlob(config, mediaUrl, previewVideoRef.current);
      const file = new File([blob], 'lzshade-panel.png', {type: 'image/png'});

      if (navigator.canShare && navigator.canShare({files: [file]}) && navigator.share) {
        try {
          await navigator.share({
            title: 'Mi panel rápido — LzShade',
            text: 'Diseñé mi panel rápido con LzShade',
            files: [file],
          });
          showToast('Panel compartido');
        } catch {
          // User canceled share sheet
        }
      } else {
        downloadBlob(blob, 'lzshade-panel.png');
        showToast('Imagen guardada para compartir');
      }
    } catch {
      showToast('No se pudo generar la imagen');
    } finally {
      setIsExporting(false);
    }
  }, [config, mediaUrl, showToast]);

  const handleReset = useCallback(() => {
    const fresh = cloneDefaultConfig();
    setConfig(fresh);
    showToast('Diseño restablecido');
  }, [showToast]);

  const goToBackgroundTab = () => {
    setDesktopTab('fondo');
    setMobileTab('fondo');
  };

  const studioNavItems: {id: StudioTab; label: string}[] = [
    {id: 'fondo', label: 'Fondo'},
    {id: 'estilo', label: 'Estilo'},
    {id: 'botones', label: 'Botones'},
    {id: 'mas', label: 'Diseños y guía'},
  ];

  const renderEditorContent = (tab: StudioTab) => {
    if (tab === 'fondo') {
      return (
        <BackgroundEditor
          background={config.background}
          deviceSlots={deviceSlots}
          onChange={updateBackground}
          onUploadMedia={handleUploadMedia}
          onUploadDeviceSlot={handleUploadDeviceSlot}
          onActivateDeviceSlot={handleActivateDeviceSlot}
        />
      );
    }
    if (tab === 'estilo') {
      return (
        <StyleEditor
          config={config}
          onChange={updateConfig}
          onFlatClean={handleFlatCleanToggle}
        />
      );
    }
    if (tab === 'botones') {
      return (
        <ButtonsEditor
          tiles={config.tiles}
          onChangeTiles={(tiles) => updateConfig({tiles})}
          onAddCustomTile={handleAddCustomTile}
          onRemoveCustomTile={handleRemoveCustomTile}
        />
      );
    }
    return (
      <SavedAndGuide
        config={config}
        mediaUrl={mediaUrl}
        mediaIsVideo={mediaIsVideo}
        onNotify={showToast}
        savedDesigns={savedDesigns}
        onSaveDesign={handleSaveDesign}
        onLoadDesign={handleLoadDesign}
        onDeleteDesign={handleDeleteDesign}
        onShareImage={handleShareImage}
        onDownloadImage={handleDownloadImage}
        onReset={handleReset}
        isExporting={isExporting}
      />
    );
  };

  return (
    <div className="relative min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Subtle full-app WhatsApp anime backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src={DEFAULT_WHATSAPP_WALLPAPER}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-20 dark:opacity-28 blur-3xl scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-100/85 via-zinc-100/90 to-zinc-100/95 dark:from-zinc-950/75 dark:via-zinc-950/88 dark:to-zinc-950/96" />
      </div>

      {/* Top Bar (3-zone contract, <=56px) */}
      <header className="sticky top-0 z-30 h-14 px-4 lg:px-8 flex items-center justify-between gap-8 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-zinc-950/75 backdrop-blur-md">
        <span className="font-display text-xl font-bold tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0">
          LzShade
        </span>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Secciones del editor">
          {studioNavItems.map((item) => {
            const active = desktopTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDesktopTab(item.id)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                  active
                    ? 'text-zinc-900 dark:text-white border-red-500'
                    : 'text-zinc-500 dark:text-zinc-400 border-transparent hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setFullscreenOpen(true)}
          className="flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 active:scale-[0.98]"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Vista previa en vivo</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 pt-5 pb-24 lg:pb-12">
        {/* Desktop 2-column studio */}
        <div className="hidden lg:grid lg:grid-cols-[440px_1fr] lg:gap-10 items-start">
          {/* Left sticky interactive phone preview */}
          <div className="sticky top-20 flex flex-col items-center gap-4">
            <QuickPanelPreview
              config={config}
              mediaUrl={mediaUrl}
              mediaIsVideo={mediaIsVideo}
              onToggleTile={handleToggleTile}
              onChangeBrightness={handleChangeBrightness}
              onChangeVolume={handleChangeVolume}
              onScreenshot={() => showToast('Captura de vista previa realizada')}
              videoRef={previewVideoRef}
            />

            <div className="w-full max-w-[390px] grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={goToBackgroundTab}
                className="col-span-2 flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold shadow-lg shadow-red-600/20 transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Cambiar fondo del panel</span>
              </button>
            </div>
          </div>

          {/* Right customization workspace */}
          <section className="rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/70 backdrop-blur-xl p-7 shadow-xl">
            <div className="flex items-baseline justify-between gap-4 pb-5 mb-6 border-b border-zinc-200 dark:border-zinc-800/80">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  {studioNavItems.find((i) => i.id === desktopTab)?.label}
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Los cambios se aplican al instante y se guardan automáticamente.
                </p>
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
                Guardado automático
              </span>
            </div>

            {renderEditorContent(desktopTab)}
          </section>
        </div>

        {/* Mobile single-column thumb-first view */}
        <div className="lg:hidden">
          {mobileTab === 'panel' ? (
            <div className="flex flex-col items-center gap-4">
              <QuickPanelPreview
                config={config}
                mediaUrl={mediaUrl}
                mediaIsVideo={mediaIsVideo}
                onToggleTile={handleToggleTile}
                onChangeBrightness={handleChangeBrightness}
                onChangeVolume={handleChangeVolume}
                onScreenshot={() => showToast('Captura de vista previa realizada')}
                videoRef={previewVideoRef}
              />

              <button
                type="button"
                onClick={goToBackgroundTab}
                className="w-full max-w-[390px] flex items-center justify-center gap-2 min-h-[50px] px-5 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold shadow-lg shadow-red-600/25 transition-colors active:scale-[0.98]"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Cambiar fondo del panel</span>
              </button>
              {nativeAvailable && (
                <button
                  type="button"
                  onClick={() => setMobileTab('mas')}
                  className="w-full max-w-[390px] flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-2xl bg-zinc-900 dark:bg-zinc-800 border border-red-500/60 text-white text-sm font-semibold transition-colors active:scale-[0.98]"
                >
                  <span>Activar fuera de la app</span>
                </button>
              )}
              <div className="w-full max-w-[390px]">
                <PWAInstallButton fullWidth />
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-zinc-950/78 backdrop-blur-xl p-4 sm:p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800/80">
                <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                  {mobileTab === 'fondo'
                    ? 'Cambiar fondo del panel'
                    : mobileTab === 'estilo'
                      ? 'Estilo y colores'
                      : mobileTab === 'botones'
                        ? 'Botones rápidos'
                        : 'Diseños y guía'}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileTab('panel')}
                  className="text-xs font-medium text-red-500 whitespace-nowrap shrink-0 min-h-[36px] px-2"
                >
                  Ver panel
                </button>
              </div>
              {renderEditorContent(mobileTab)}
            </div>
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (<=64px, fits 15% sticky cap) */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 pb-safe grid grid-cols-5 items-center border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md"
      >
        {(
          [
            {id: 'panel', label: 'Panel', Icon: Smartphone},
            {id: 'fondo', label: 'Fondo', Icon: ImageIcon},
            {id: 'estilo', label: 'Estilo', Icon: Palette},
            {id: 'botones', label: 'Botones', Icon: Grid2x2},
            {id: 'mas', label: 'Más', Icon: Bookmark},
          ] as const
        ).map(({id, label, Icon}) => {
          const active = mobileTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setMobileTab(id)}
              className={`flex flex-col items-center justify-center h-full min-h-[48px] transition-colors ${
                active
                  ? 'text-red-500'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
              <span className="text-[10px] font-medium tracking-tight mt-0.5">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Full-screen Live Preview Modal */}
      {fullscreenOpen && (
        <div className="fixed inset-0 z-50 bg-black">
          <QuickPanelPreview
            config={config}
            mediaUrl={mediaUrl}
            mediaIsVideo={mediaIsVideo}
            onToggleTile={handleToggleTile}
            onChangeBrightness={handleChangeBrightness}
            onChangeVolume={handleChangeVolume}
            onScreenshot={() => showToast('Captura de vista previa realizada')}
            isFullscreen
            onCloseFullscreen={() => setFullscreenOpen(false)}
          />
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-20 lg:bottom-6 z-[60] px-4 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-medium shadow-xl border border-white/10 whitespace-nowrap"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-red-400" />
            {toast}
          </span>
        </div>
      )}
    </div>
  );
}
