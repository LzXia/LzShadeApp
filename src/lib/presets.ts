import {
  ActiveColorPreset,
  ClockFontId,
  GradientPresetId,
  LiveWallpaperId,
  PanelConfig,
  PresetWallpaperId,
  QuickTile,
  TileIconId,
} from '../types/panel';

export const DEFAULT_WHATSAPP_WALLPAPER =
  '/assets/aistudio/WhatsApp_Image_2026-12-26_at_9.19.58_PM_d7847cbb.jpeg';

export const ACTIVE_COLOR_OPTIONS: {
  id: ActiveColorPreset;
  label: string;
  hex: string;
  textOnActive: string;
  isRainbow?: boolean;
}[] = [
  {id: 'rojo', label: 'Rojo', hex: '#ef4444', textOnActive: '#ffffff'},
  {id: 'azul', label: 'Azul', hex: '#3b82f6', textOnActive: '#ffffff'},
  {id: 'amarillo', label: 'Amarillo', hex: '#facc15', textOnActive: '#18181b'},
  {
    id: 'rainbow',
    label: 'Neon Rainbow',
    hex: 'linear-gradient(120deg,#ff3b6b,#facc15,#22c55e,#06b6d4,#6366f1,#ec4899)',
    textOnActive: '#ffffff',
    isRainbow: true,
  },
  {id: 'rosa', label: 'Rosa', hex: '#ec4899', textOnActive: '#ffffff'},
  {id: 'verde', label: 'Verde', hex: '#22c55e', textOnActive: '#052e16'},
  {id: 'morado', label: 'Morado', hex: '#a855f7', textOnActive: '#ffffff'},
  {id: 'personalizado', label: 'Personalizado', hex: '#60a5fa', textOnActive: '#ffffff'},
];

export const INACTIVE_COLOR_PRESETS = [
  {label: 'Carbón', hex: 'rgba(39, 39, 42, 0.72)'},
  {label: 'Cristal oscuro', hex: 'rgba(15, 23, 42, 0.56)'},
  {label: 'Cristal claro', hex: 'rgba(255, 255, 255, 0.24)'},
  {label: 'Obsidiana', hex: 'rgba(9, 9, 11, 0.88)'},
  {label: 'Humo', hex: 'rgba(82, 82, 91, 0.58)'},
  {label: 'Blanco suave', hex: 'rgba(244, 244, 245, 0.82)'},
];

export const SOLID_COLOR_PRESETS = [
  '#09090b',
  '#18181b',
  '#1e1b4b',
  '#450a0a',
  '#0c4a6e',
  '#064e3b',
  '#581c87',
  '#831843',
  '#f4f4f5',
];

export const GRADIENT_PRESETS: {
  id: GradientPresetId;
  label: string;
  css: string;
  stops: string[];
  animated?: boolean;
}[] = [
  {
    id: 'rainbow',
    label: 'Neon Rainbow',
    css: 'linear-gradient(135deg, #ff3b6b 0%, #f97316 20%, #facc15 40%, #22c55e 60%, #06b6d4 80%, #8b5cf6 100%)',
    stops: ['#ff3b6b', '#facc15', '#22c55e', '#06b6d4', '#8b5cf6'],
    animated: true,
  },
  {
    id: 'crimson',
    label: 'Crimson Noche',
    css: 'linear-gradient(160deg, #09090b 0%, #450a0a 45%, #b91c1c 80%, #172554 100%)',
    stops: ['#09090b', '#450a0a', '#b91c1c', '#172554'],
  },
  {
    id: 'morado',
    label: 'Morado',
    css: 'linear-gradient(160deg, #1e1b4b 0%, #581c87 48%, #9333ea 100%)',
    stops: ['#1e1b4b', '#581c87', '#9333ea'],
  },
  {
    id: 'azul',
    label: 'Azul',
    css: 'linear-gradient(160deg, #020617 0%, #0c4a6e 50%, #2563eb 100%)',
    stops: ['#020617', '#0c4a6e', '#2563eb'],
  },
  {
    id: 'rosa',
    label: 'Rosa',
    css: 'linear-gradient(160deg, #2e1065 0%, #9d174d 55%, #f472b6 100%)',
    stops: ['#2e1065', '#9d174d', '#f472b6'],
  },
];

export const WALLPAPER_PRESETS: {
  id: PresetWallpaperId;
  label: string;
  description: string;
  previewCss: string;
  imageUrl?: string;
}[] = [
  {
    id: 'anime',
    label: 'Anime',
    description: 'Tu imagen de WhatsApp',
    previewCss: '#18181b',
    imageUrl: DEFAULT_WHATSAPP_WALLPAPER,
  },
  {
    id: 'galaxia',
    label: 'Galaxia',
    description: 'Nebulosa y estrellas',
    previewCss:
      'radial-gradient(ellipse at 25% 25%, #6366f1 0%, transparent 45%), radial-gradient(ellipse at 80% 70%, #ec4899 0%, transparent 48%), linear-gradient(180deg, #050816 0%, #0b1026 100%)',
  },
  {
    id: 'playa',
    label: 'Playa',
    description: 'Atardecer en el océano',
    previewCss:
      'linear-gradient(180deg, #1e1b4b 0%, #c2410c 36%, #fb923c 56%, #0c4a6e 60%, #022c22 100%)',
  },
  {
    id: 'ciudad_neon',
    label: 'Ciudad neon',
    description: 'Horizonte nocturno',
    previewCss:
      'radial-gradient(circle at 50% 62%, #ef4444 0%, transparent 42%), linear-gradient(180deg, #09090b 0%, #1e1b4b 58%, #020617 100%)',
  },
  {
    id: 'minimalista',
    label: 'Minimalista',
    description: 'Curvas obsidiana',
    previewCss:
      'radial-gradient(circle at 80% 20%, #3f3f46 0%, transparent 45%), linear-gradient(160deg, #18181b 0%, #09090b 100%)',
  },
];

export const LIVE_WALLPAPERS: {
  id: LiveWallpaperId;
  label: string;
  description: string;
  previewCss: string;
}[] = [
  {
    id: 'ondas_crimson',
    label: 'Ondas Crimson',
    description: 'Rojo y azul hielo fluido',
    previewCss: 'linear-gradient(135deg, #09090b 0%, #b91c1c 50%, #2563eb 100%)',
  },
  {
    id: 'aurora',
    label: 'Aurora Fluida',
    description: 'Cortinas de luz suaves',
    previewCss: 'linear-gradient(135deg, #022c22 0%, #06b6d4 52%, #7c3aed 100%)',
  },
  {
    id: 'galaxia_viva',
    label: 'Partículas Galaxia',
    description: 'Estrellas en movimiento',
    previewCss: 'linear-gradient(160deg, #020617 0%, #312e81 55%, #be185d 100%)',
  },
  {
    id: 'neon_liquido',
    label: 'Neon Líquido',
    description: 'Orbes arcoíris vivos',
    previewCss: 'linear-gradient(125deg, #ec4899 0%, #eab308 45%, #06b6d4 100%)',
  },
];

export const CLOCK_FONTS: {id: ClockFontId; label: string; sample: string}[] = [
  {id: 'Outfit', label: 'Outfit', sample: 'Moderna'},
  {id: 'Plus Jakarta Sans', label: 'Jakarta', sample: 'Limpia'},
  {id: 'JetBrains Mono', label: 'Mono', sample: 'Digital'},
  {id: 'Bricolage Grotesque', label: 'Bricolage', sample: 'Expresiva'},
  {id: 'DM Sans', label: 'DM Sans', sample: 'Suave'},
  {id: 'Playfair Display', label: 'Playfair', sample: 'Editorial'},
];

export const CUSTOM_ICON_CHOICES: {id: TileIconId; label: string}[] = [
  {id: 'hotspot', label: 'Zona WiFi'},
  {id: 'nfc', label: 'NFC'},
  {id: 'dark_mode', label: 'Modo Oscuro'},
  {id: 'eye_comfort', label: 'Protector vista'},
  {id: 'music', label: 'Música'},
  {id: 'alarm', label: 'Alarma'},
  {id: 'camera', label: 'Cámara'},
  {id: 'star', label: 'Favorito'},
];

export const DEFAULT_TILES: QuickTile[] = [
  {id: 'wifi', label: 'Wi-Fi', subtitle: 'Casa 5G', icon: 'wifi', active: true, visible: true},
  {
    id: 'bluetooth',
    label: 'Bluetooth',
    subtitle: 'Activado',
    icon: 'bluetooth',
    active: true,
    visible: true,
  },
  {
    id: 'mobile_data',
    label: 'Datos móviles',
    subtitle: '5G',
    icon: 'mobile_data',
    active: true,
    visible: true,
  },
  {
    id: 'airplane',
    label: 'Modo Avión',
    subtitle: 'Desactivado',
    icon: 'airplane',
    active: false,
    visible: true,
  },
  {
    id: 'flashlight',
    label: 'Linterna',
    subtitle: 'Apagada',
    icon: 'flashlight',
    active: false,
    visible: true,
  },
  {
    id: 'sound',
    label: 'Sonido',
    subtitle: 'Timbre',
    icon: 'sound',
    active: true,
    visible: true,
  },
  {
    id: 'dnd',
    label: 'No Molestar',
    subtitle: 'Inactivo',
    icon: 'dnd',
    active: false,
    visible: true,
  },
  {
    id: 'rotation',
    label: 'Rotación',
    subtitle: 'Auto',
    icon: 'rotation',
    active: true,
    visible: true,
  },
  {
    id: 'location',
    label: 'Ubicación',
    subtitle: 'GPS',
    icon: 'location',
    active: true,
    visible: true,
  },
  {
    id: 'auto_brightness',
    label: 'Brillo auto',
    subtitle: 'Adaptativo',
    icon: 'auto_brightness',
    active: false,
    visible: true,
  },
  {
    id: 'battery_saver',
    label: 'Ahorro',
    subtitle: 'Batería',
    icon: 'battery_saver',
    active: false,
    visible: true,
  },
  {
    id: 'screenshot',
    label: 'Captura',
    subtitle: 'Pantalla',
    icon: 'screenshot',
    active: false,
    visible: true,
  },
];

export const DEFAULT_CONFIG: PanelConfig = {
  themeMode: 'dark',
  background: {
    sourceType: 'preset',
    presetId: 'anime',
    liveId: 'ondas_crimson',
    gradientId: 'crimson',
    solidColor: '#09090b',
    mediaAssetId: null,
    mediaMimeType: null,
    mediaName: null,
    videoPlaying: true,
    videoMutedForced: true,
    opacity: 100,
    blurPx: 2,
    brightness: 88,
    syncWithHomeWallpaper: false,
  },
  activeColorPreset: 'rojo',
  activeCustomColor: '#ef4444',
  inactiveColor: 'rgba(24, 24, 27, 0.72)',
  tileShape: 'round',
  tileSize: 'md',
  borderStyle: 'rounded',
  showShadow: true,
  sliderColor: '#ef4444',
  sliderStyle: 'solid',
  clockFont: 'Outfit',
  clockSize: 42,
  clockColor: '#ffffff',
  dateColor: 'rgba(244, 244, 245, 0.85)',
  flatCleanMode: false,
  panelOpacity: 32,
  panelBlur: 'soft',
  animation: 'suave',
  brightnessLevel: 82,
  volumeLevel: 68,
  soundMode: 'sound',
  tiles: DEFAULT_TILES.map((t) => ({...t})),
};

export function resolveActiveTileColor(config: PanelConfig): {
  background: string;
  textColor: string;
  glowColor: string;
  isRainbow: boolean;
} {
  if (config.activeColorPreset === 'rainbow' && !config.flatCleanMode) {
    return {
      background:
        'linear-gradient(120deg, #ff3b6b, #ff9f1c, #facc15, #22c55e, #06b6d4, #6366f1, #ec4899)',
      textColor: '#ffffff',
      glowColor: 'rgba(236, 72, 153, 0.45)',
      isRainbow: true,
    };
  }
  if (config.activeColorPreset === 'rainbow' && config.flatCleanMode) {
    return {
      background: '#3b82f6',
      textColor: '#ffffff',
      glowColor: 'transparent',
      isRainbow: false,
    };
  }
  if (config.activeColorPreset === 'personalizado') {
    const hex = config.activeCustomColor || '#ef4444';
    return {
      background: hex,
      textColor: getReadableTextColor(hex),
      glowColor: config.flatCleanMode ? 'transparent' : hexToRgba(hex, 0.45),
      isRainbow: false,
    };
  }
  const found = ACTIVE_COLOR_OPTIONS.find((o) => o.id === config.activeColorPreset);
  const hex = found?.hex || '#ef4444';
  return {
    background: hex,
    textColor: found?.textOnActive || '#ffffff',
    glowColor: config.flatCleanMode ? 'transparent' : hexToRgba(hex, 0.42),
    isRainbow: false,
  };
}

export function getReadableTextColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#18181b' : '#ffffff';
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(239, 68, 68, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
