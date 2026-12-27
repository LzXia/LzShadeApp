import {useCallback, useEffect, useState} from 'react';
import {
  CheckCircle2,
  Layers,
  Play,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Square,
  VolumeX,
} from 'lucide-react';
import {
  getNativePlugin,
  isNativeAndroid,
  NativePermissionStatus,
  syncConfigToNative,
} from '../lib/nativeOverlay';
import {PanelConfig} from '../types/panel';

interface NativeOverlayPanelProps {
  config: PanelConfig;
  mediaUrl: string | null;
  mediaIsVideo: boolean;
  onNotify: (msg: string) => void;
}

export function NativeOverlayPanel({
  config,
  mediaUrl,
  mediaIsVideo,
  onNotify,
}: NativeOverlayPanelProps) {
  const native = isNativeAndroid();
  const [status, setStatus] = useState<NativePermissionStatus>({
    overlay: false,
    accessibility: false,
    writeSettings: false,
    dnd: false,
    serviceRunning: false,
  });
  const [syncing, setSyncing] = useState(false);

  const refreshStatus = useCallback(async () => {
    const plugin = getNativePlugin();
    if (!plugin) return;
    try {
      const next = await plugin.getPermissionStatus();
      setStatus(next);
    } catch {
      // Ignore bridge error
    }
  }, []);

  useEffect(() => {
    if (!native) return;
    refreshStatus();
    const onFocus = () => refreshStatus();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [native, refreshStatus]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const ok = await syncConfigToNative(config, mediaUrl, mediaIsVideo);
      if (ok) onNotify('Diseño enviado al panel real del celular');
    } catch {
      onNotify('No se pudo sincronizar con el overlay');
    } finally {
      setSyncing(false);
    }
  };

  const handleToggleService = async () => {
    const plugin = getNativePlugin();
    if (!plugin) return;
    try {
      if (status.serviceRunning) {
        await plugin.stopOverlay();
        onNotify('Panel LzShade desactivado');
      } else {
        if (!status.overlay) {
          await plugin.requestOverlayPermission();
          onNotify('Activa "Mostrar sobre otras apps" para LzShade');
          return;
        }
        await syncConfigToNative(config, mediaUrl, mediaIsVideo);
        await plugin.startOverlay();
        onNotify('Panel LzShade activado encima de la pantalla');
      }
      window.setTimeout(refreshStatus, 450);
    } catch {
      onNotify('Primero concede el permiso "Mostrar sobre otras apps"');
    }
  };

  const handleOpenNow = async () => {
    const plugin = getNativePlugin();
    if (!plugin) return;
    try {
      if (!status.overlay) {
        await plugin.requestOverlayPermission();
        return;
      }
      await syncConfigToNative(config, mediaUrl, mediaIsVideo);
      await plugin.openOverlayNow();
      window.setTimeout(refreshStatus, 450);
    } catch {
      onNotify('Activa primero el permiso de superposición');
    }
  };

  if (!native) {
    return (
      <section className="space-y-2.5 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-red-500 shrink-0" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Activar sobre el panel real (Android APK)
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          El APK de <strong>LzShade</strong> incluye los servicios nativos de <strong>Mostrar sobre otras apps</strong> y <strong>Accesibilidad</strong> para aparecer en Ajustes de Android y abrirse deslizando desde arriba. Aquí en el navegador solo ves la vista previa.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4 p-4 rounded-2xl border border-red-500/35 bg-red-500/5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-red-500 shrink-0" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
            Activar sobre tu celular
          </h3>
        </div>
        <button
          type="button"
          onClick={refreshStatus}
          className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
          aria-label="Actualizar estado"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Primary toggle and quick test */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleToggleService}
          className={`flex items-center justify-center gap-2 min-h-[46px] px-3 rounded-xl text-xs font-semibold transition-colors ${
            status.serviceRunning
              ? 'bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700'
              : 'bg-red-600 hover:bg-red-500 text-white'
          }`}
        >
          {status.serviceRunning ? (
            <>
              <Square className="w-3.5 h-3.5" />
              <span>Desactivar</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>Activar panel</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleOpenNow}
          className="flex items-center justify-center gap-2 min-h-[46px] px-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs font-semibold"
        >
          <span>Probar ahora</span>
        </button>
      </div>

      <button
        type="button"
        onClick={handleSync}
        disabled={syncing}
        className="w-full min-h-[40px] rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 text-white text-xs font-medium disabled:opacity-50"
      >
        {syncing ? 'Sincronizando...' : 'Aplicar este diseño al panel real'}
      </button>

      {/* Permission rows */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={() => getNativePlugin()?.requestOverlayPermission()}
          className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-left"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Layers className="w-4 h-4 text-red-500 shrink-0" />
            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
              1. Mostrar sobre otras apps
            </span>
          </span>
          {status.overlay ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : (
            <span className="text-[11px] font-semibold text-red-500 shrink-0">Activar</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => getNativePlugin()?.openAccessibilitySettings()}
          className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-left"
        >
          <span className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
              2. Servicio de accesibilidad
            </span>
          </span>
          {status.accessibility ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : (
            <span className="text-[11px] font-semibold text-red-500 shrink-0">Activar</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => getNativePlugin()?.requestWriteSettingsPermission()}
          className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-left"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Sliders className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
              3. Brillo y rotación real
            </span>
          </span>
          {status.writeSettings ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : (
            <span className="text-[11px] font-semibold text-zinc-500 shrink-0">Opcional</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => getNativePlugin()?.openDndSettings()}
          className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-left"
        >
          <span className="flex items-center gap-2 min-w-0">
            <VolumeX className="w-4 h-4 text-purple-500 shrink-0" />
            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
              4. Silencio / No Molestar
            </span>
          </span>
          {status.dnd ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : (
            <span className="text-[11px] font-semibold text-zinc-500 shrink-0">Opcional</span>
          )}
        </button>
      </div>
    </section>
  );
}
