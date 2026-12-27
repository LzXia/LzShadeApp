import {useCallback, useEffect, useState} from 'react';
import {
  CheckCircle2,
  Layers,
  Play,
  RefreshCw,
  Sliders,
  Square,
  VolumeX,
} from 'lucide-react';
import {
  getNativePlugin,
  isNativeAndroid,
  NativePermissionStatus,
  syncConfigToNative,
  TriggerPosition,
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
  const [triggerPos, setTriggerPos] = useState<TriggerPosition>(() => {
    try {
      const saved = localStorage.getItem('lzshade_trigger_pos');
      if (saved === 'top' || saved === 'top_right' || saved === 'edge_right') return saved;
    } catch {
      // ignore
    }
    return 'edge_right';
  });

  const changeTriggerPos = async (next: TriggerPosition) => {
    setTriggerPos(next);
    try {
      localStorage.setItem('lzshade_trigger_pos', next);
    } catch {
      // ignore
    }
    if (native) {
      await syncConfigToNative(config, mediaUrl, mediaIsVideo, next);
      onNotify(
        next === 'edge_right'
          ? 'Barra puesta en el borde derecho'
          : next === 'top_right'
            ? 'Barra puesta arriba a la derecha'
            : 'Barra puesta arriba al centro'
      );
    }
  };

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
      const ok = await syncConfigToNative(config, mediaUrl, mediaIsVideo, triggerPos);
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
        await syncConfigToNative(config, mediaUrl, mediaIsVideo, triggerPos);
        await plugin.startOverlay();
        onNotify('Barra LzShade activa fuera de la app');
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
      await syncConfigToNative(config, mediaUrl, mediaIsVideo, triggerPos);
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
          El APK de <strong>LzShade</strong> incluye el servicio nativo de <strong>Mostrar sobre otras apps</strong> (sin accesibilidad restringida para evitar bloqueos al instalar) para abrir tu panel deslizando desde arriba. Aquí en el navegador solo ves la vista previa.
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

      {/* Position of floating pull bar outside the app */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
          Dónde aparece la barra fuera de la app
        </span>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800">
          {(
            [
              {id: 'edge_right', label: 'Borde der.'},
              {id: 'top_right', label: 'Arriba der.'},
              {id: 'top', label: 'Arriba'},
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => changeTriggerPos(opt.id)}
              className={`min-h-[34px] rounded-lg text-[11px] font-semibold transition-colors ${
                triggerPos === opt.id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
          Sal de la app y desliza o toca la barra de color para abrir LzShade sobre cualquier app.
        </p>
      </div>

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
          onClick={() => getNativePlugin()?.requestWriteSettingsPermission()}
          className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-left"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Sliders className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
              2. Brillo y rotación real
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
              3. Silencio / No Molestar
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
