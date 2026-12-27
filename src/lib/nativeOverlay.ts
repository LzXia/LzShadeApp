import {resolveActiveTileColor} from './presets';
import {PanelConfig} from '../types/panel';

export interface NativePermissionStatus {
  overlay: boolean;
  accessibility: boolean;
  writeSettings: boolean;
  dnd: boolean;
  serviceRunning: boolean;
}

export type TriggerPosition = 'edge_right' | 'top_right' | 'top';

interface LzShadeNativePluginInterface {
  getPermissionStatus(): Promise<NativePermissionStatus>;
  requestOverlayPermission(): Promise<void>;
  openAccessibilitySettings(): Promise<void>;
  requestWriteSettingsPermission(): Promise<void>;
  openDndSettings(): Promise<void>;
  syncConfig(payload: {
    activeColorHex: string;
    clockColorHex: string;
    themeMode: string;
    tileShape: string;
    triggerPos: TriggerPosition;
    panelOpacity: number;
    bgBase64?: string | null;
  }): Promise<void>;
  startOverlay(): Promise<void>;
  stopOverlay(): Promise<void>;
  openOverlayNow(): Promise<void>;
}

declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
      Plugins?: {
        LzShadeNative?: LzShadeNativePluginInterface;
      };
    };
  }
}

export function getNativePlugin(): LzShadeNativePluginInterface | null {
  if (typeof window === 'undefined') return null;
  return window.Capacitor?.Plugins?.LzShadeNative ?? null;
}

export function isNativeAndroid(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(getNativePlugin());
}

function blobToJpegBase64(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function syncConfigToNative(
  config: PanelConfig,
  mediaUrl: string | null,
  mediaIsVideo: boolean,
  triggerPos: TriggerPosition = 'edge_right'
): Promise<boolean> {
  const plugin = getNativePlugin();
  if (!plugin) return false;

  const activeInfo = resolveActiveTileColor(config);
  const activeHex = activeInfo.isRainbow ? '#ef4444' : activeInfo.background;

  let bgBase64: string | null = null;
  if (
    mediaUrl &&
    !mediaIsVideo &&
    (config.background.sourceType === 'upload_image' ||
      config.background.sourceType === 'home_wallpaper' ||
      config.background.sourceType === 'lock_wallpaper')
  ) {
    bgBase64 = await blobToJpegBase64(mediaUrl);
  } else if (config.background.sourceType === 'preset' && config.background.presetId === 'anime') {
    bgBase64 = await blobToJpegBase64(
      '/assets/aistudio/WhatsApp_Image_2026-12-26_at_9.19.58_PM_d7847cbb.jpeg'
    );
  }

  await plugin.syncConfig({
    activeColorHex: activeHex,
    clockColorHex: config.clockColor.startsWith('#') ? config.clockColor : '#ffffff',
    themeMode: config.themeMode,
    tileShape: config.tileShape,
    triggerPos,
    panelOpacity: config.panelOpacity,
    bgBase64,
  });

  return true;
}
