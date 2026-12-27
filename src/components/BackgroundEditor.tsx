import {useRef} from 'react';
import {
  Camera,
  FolderOpen,
  Image as ImageIcon,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Smartphone,
  Video,
  VolumeX,
  Wand2,
} from 'lucide-react';
import {
  GRADIENT_PRESETS,
  LIVE_WALLPAPERS,
  SOLID_COLOR_PRESETS,
  WALLPAPER_PRESETS,
} from '../lib/presets';
import {BackgroundSettings, DeviceSlotMeta} from '../types/panel';

interface BackgroundEditorProps {
  background: BackgroundSettings;
  deviceSlots: Record<string, DeviceSlotMeta>;
  onChange: (patch: Partial<BackgroundSettings>) => void;
  onUploadMedia: (file: File, kind: 'image' | 'video') => void;
  onUploadDeviceSlot: (
    slot: 'home_wallpaper' | 'lock_wallpaper' | 'live_wallpaper',
    file: File
  ) => void;
  onActivateDeviceSlot: (slot: 'home_wallpaper' | 'lock_wallpaper' | 'live_wallpaper') => void;
}

export function BackgroundEditor({
  background,
  deviceSlots,
  onChange,
  onUploadMedia,
  onUploadDeviceSlot,
  onActivateDeviceSlot,
}: BackgroundEditorProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const filesInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const homeSlotInputRef = useRef<HTMLInputElement | null>(null);
  const lockSlotInputRef = useRef<HTMLInputElement | null>(null);
  const liveSlotInputRef = useRef<HTMLInputElement | null>(null);

  const isVideoActive =
    background.sourceType === 'upload_video' ||
    background.sourceType === 'live_wallpaper' ||
    (background.sourceType === 'home_wallpaper' && deviceSlots.home_wallpaper?.isVideo) ||
    (background.sourceType === 'lock_wallpaper' && deviceSlots.lock_wallpaper?.isVideo);

  const handleFilePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    cb: (file: File) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) cb(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Hidden real file inputs for mobile gallery, files, camera, and video */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFilePick(e, (f) => onUploadMedia(f, 'image'))}
      />
      <input
        ref={filesInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFilePick(e, (f) => onUploadMedia(f, 'image'))}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFilePick(e, (f) => onUploadMedia(f, 'image'))}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/*"
        className="hidden"
        onChange={(e) => handleFilePick(e, (f) => onUploadMedia(f, 'video'))}
      />
      <input
        ref={homeSlotInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
        className="hidden"
        onChange={(e) => handleFilePick(e, (f) => onUploadDeviceSlot('home_wallpaper', f))}
      />
      <input
        ref={lockSlotInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
        className="hidden"
        onChange={(e) => handleFilePick(e, (f) => onUploadDeviceSlot('lock_wallpaper', f))}
      />
      <input
        ref={liveSlotInputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/*"
        className="hidden"
        onChange={(e) => handleFilePick(e, (f) => onUploadDeviceSlot('live_wallpaper', f))}
      />

      {/* Upload directly from phone */}
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Subir desde tu celular
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Imagen JPG, PNG, WEBP o video MP4 / MOV en bucle sin audio.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors active:scale-[0.98]"
          >
            <ImageIcon className="w-4 h-4 shrink-0" />
            <span className="truncate">Subir imagen</span>
          </button>

          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className="flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white text-sm font-medium border border-zinc-700/70 transition-colors active:scale-[0.98]"
          >
            <Video className="w-4 h-4 shrink-0 text-red-400" />
            <span className="truncate">Subir video</span>
          </button>

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium border border-zinc-200 dark:border-zinc-800 transition-colors"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>Cámara</span>
          </button>

          <button
            type="button"
            onClick={() => filesInputRef.current?.click()}
            className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium border border-zinc-200 dark:border-zinc-800 transition-colors"
          >
            <FolderOpen className="w-4 h-4 shrink-0" />
            <span>Archivos / Descargas</span>
          </button>
        </div>

        {background.mediaName &&
          (background.sourceType === 'upload_image' || background.sourceType === 'upload_video') && (
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pt-1">
              <span className="truncate">Activo: {background.mediaName}</span>
              <span>{background.sourceType === 'upload_video' ? 'Video sin audio' : 'Imagen'}</span>
            </div>
          )}
      </section>

      {/* Phone wallpaper slots & Sync toggle */}
      <section className="space-y-3 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Fondos de tu teléfono
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            El navegador no lee el fondo del sistema por privacidad. Asigna aquí una vez tus fondos para usarlos con un toque.
          </p>
        </div>

        <div className="space-y-2">
          {/* Home Wallpaper */}
          <div
            className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
              background.sourceType === 'home_wallpaper'
                ? 'border-red-500 bg-red-500/8'
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60'
            }`}
          >
            <button
              type="button"
              onClick={() =>
                deviceSlots.home_wallpaper
                  ? onActivateDeviceSlot('home_wallpaper')
                  : homeSlotInputRef.current?.click()
              }
              className="flex items-center gap-3 min-w-0 flex-1 text-left"
            >
              <Smartphone className="w-5 h-5 text-red-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                  Usar mi fondo de pantalla actual
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {deviceSlots.home_wallpaper ? deviceSlots.home_wallpaper.name : 'Toca para seleccionar tu fondo'}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => homeSlotInputRef.current?.click()}
              className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              {deviceSlots.home_wallpaper ? 'Cambiar' : 'Elegir'}
            </button>
          </div>

          {/* Lock Wallpaper */}
          <div
            className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
              background.sourceType === 'lock_wallpaper'
                ? 'border-red-500 bg-red-500/8'
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60'
            }`}
          >
            <button
              type="button"
              onClick={() =>
                deviceSlots.lock_wallpaper
                  ? onActivateDeviceSlot('lock_wallpaper')
                  : lockSlotInputRef.current?.click()
              }
              className="flex items-center gap-3 min-w-0 flex-1 text-left"
            >
              <Lock className="w-5 h-5 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                  Usar mi fondo de bloqueo
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {deviceSlots.lock_wallpaper ? deviceSlots.lock_wallpaper.name : 'Toca para asignar tu bloqueo'}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => lockSlotInputRef.current?.click()}
              className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              {deviceSlots.lock_wallpaper ? 'Cambiar' : 'Elegir'}
            </button>
          </div>

          {/* Live Wallpaper Video Slot */}
          <div
            className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
              background.sourceType === 'live_wallpaper' && deviceSlots.live_wallpaper
                ? 'border-red-500 bg-red-500/8'
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60'
            }`}
          >
            <button
              type="button"
              onClick={() =>
                deviceSlots.live_wallpaper
                  ? onActivateDeviceSlot('live_wallpaper')
                  : liveSlotInputRef.current?.click()
              }
              className="flex items-center gap-3 min-w-0 flex-1 text-left"
            >
              <Wand2 className="w-5 h-5 text-purple-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                  Elegir fondo animado propio
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {deviceSlots.live_wallpaper ? deviceSlots.live_wallpaper.name : 'Tu video Live Wallpaper (sin audio)'}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => liveSlotInputRef.current?.click()}
              className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              {deviceSlots.live_wallpaper ? 'Cambiar' : 'Elegir'}
            </button>
          </div>
        </div>

        {/* Sync with home wallpaper toggle */}
        <button
          type="button"
          onClick={() => onChange({syncWithHomeWallpaper: !background.syncWithHomeWallpaper})}
          className="w-full flex items-center justify-between gap-3 py-2.5 text-left"
          role="switch"
          aria-checked={background.syncWithHomeWallpaper}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <RefreshCw className="w-4 h-4 text-zinc-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Sincronizar con mi fondo
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Al actualizar tu fondo actual, el panel se actualiza solo.
              </p>
            </div>
          </div>
          <span
            className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
              background.syncWithHomeWallpaper ? 'bg-red-600' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                background.syncWithHomeWallpaper ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </span>
        </button>
      </section>

      {/* Preset Wallpapers */}
      <section className="space-y-3 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Fondos predefinidos
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {WALLPAPER_PRESETS.map((preset) => {
            const active =
              background.sourceType === 'preset' && background.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({sourceType: 'preset', presetId: preset.id})}
                className="flex flex-col items-center gap-1.5 group focus:outline-none"
              >
                <div
                  className={`relative w-full aspect-[9/14] rounded-xl overflow-hidden transition-transform active:scale-95 ${
                    active
                      ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-white dark:ring-offset-zinc-950'
                      : 'ring-1 ring-zinc-300 dark:ring-zinc-700'
                  }`}
                  style={{background: preset.previewCss}}
                >
                  {preset.imageUrl && (
                    <img
                      src={preset.imageUrl}
                      alt={preset.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 truncate w-full text-center">
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Built-in Live Wallpapers */}
      <section className="space-y-3 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Live Wallpapers integrados
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {LIVE_WALLPAPERS.map((live) => {
            const active =
              background.sourceType === 'live_wallpaper' &&
              background.liveId === live.id &&
              !background.mediaAssetId;
            return (
              <button
                key={live.id}
                type="button"
                onClick={() =>
                  onChange({
                    sourceType: 'live_wallpaper',
                    liveId: live.id,
                    mediaAssetId: null,
                    mediaMimeType: null,
                    videoPlaying: true,
                  })
                }
                className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors ${
                  active
                    ? 'border-red-500 bg-red-500/10'
                    : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:border-zinc-400 dark:hover:border-zinc-700'
                }`}
              >
                <span
                  className="w-10 h-12 rounded-lg shrink-0"
                  style={{background: live.previewCss}}
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {live.label}
                  </span>
                  <span className="block text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                    {live.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Solid Color & Gradients */}
      <section className="space-y-4 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Colores y degradados
        </h3>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Degradados</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {GRADIENT_PRESETS.map((g) => {
              const active =
                background.sourceType === 'gradient' && background.gradientId === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onChange({sourceType: 'gradient', gradientId: g.id})}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={`w-full h-11 rounded-xl ${
                      active
                        ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-white dark:ring-offset-zinc-950'
                        : 'ring-1 ring-zinc-300 dark:ring-zinc-700'
                    }`}
                    style={{background: g.css}}
                  />
                  <span className="text-[10.5px] text-zinc-600 dark:text-zinc-400 truncate w-full text-center">
                    {g.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Color sólido</span>
            <label className="flex items-center gap-1.5 cursor-pointer text-zinc-700 dark:text-zinc-300">
              <span>Elegir</span>
              <input
                type="color"
                value={background.solidColor}
                onChange={(e) => onChange({sourceType: 'solid', solidColor: e.target.value})}
                className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {SOLID_COLOR_PRESETS.map((hex) => {
              const active =
                background.sourceType === 'solid' &&
                background.solidColor.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onChange({sourceType: 'solid', solidColor: hex})}
                  className={`w-9 h-9 rounded-full transition-transform active:scale-90 ${
                    active
                      ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-white dark:ring-offset-zinc-950'
                      : 'ring-1 ring-zinc-300 dark:ring-zinc-700'
                  }`}
                  style={{backgroundColor: hex}}
                  aria-label={`Color sólido ${hex}`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Background Adjustments */}
      <section className="space-y-4 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Ajustes del fondo
          </h3>
          {isVideoActive && (
            <button
              type="button"
              onClick={() => onChange({videoPlaying: !background.videoPlaying})}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors"
            >
              {background.videoPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pausar video</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Reproducir</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Always-muted indicator for video */}
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300">
          <VolumeX className="w-4 h-4 text-red-500 shrink-0" />
          <span>Audio del video silenciado siempre (mute forzado y bucle automático).</span>
        </div>

        <div className="space-y-3.5">
          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-zinc-700 dark:text-zinc-300 font-medium">Opacidad del fondo</span>
              <span className="font-mono-tabular text-zinc-500 dark:text-zinc-400">
                {background.opacity}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={background.opacity}
              onChange={(e) => onChange({opacity: Number(e.target.value)})}
              className="studio-slider w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-zinc-700 dark:text-zinc-300 font-medium">Desenfoque (Blur)</span>
              <span className="font-mono-tabular text-zinc-500 dark:text-zinc-400">
                {background.blurPx} px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={24}
              value={background.blurPx}
              onChange={(e) => onChange({blurPx: Number(e.target.value)})}
              className="studio-slider w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-zinc-700 dark:text-zinc-300 font-medium">Brillo del fondo</span>
              <span className="font-mono-tabular text-zinc-500 dark:text-zinc-400">
                {background.brightness}%
              </span>
            </div>
            <input
              type="range"
              min={30}
              max={140}
              value={background.brightness}
              onChange={(e) => onChange({brightness: Number(e.target.value)})}
              className="studio-slider w-full"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
