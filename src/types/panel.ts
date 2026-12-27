export type PanelThemeMode = 'dark' | 'light' | 'amoled';

export type BackgroundSourceType =
  | 'preset'
  | 'upload_image'
  | 'upload_video'
  | 'home_wallpaper'
  | 'lock_wallpaper'
  | 'live_wallpaper'
  | 'solid'
  | 'gradient';

export type PresetWallpaperId = 'anime' | 'galaxia' | 'playa' | 'ciudad_neon' | 'minimalista';

export type LiveWallpaperId = 'aurora' | 'ondas_crimson' | 'galaxia_viva' | 'neon_liquido';

export type GradientPresetId = 'rainbow' | 'crimson' | 'morado' | 'azul' | 'rosa';

export type ActiveColorPreset =
  | 'rojo'
  | 'azul'
  | 'amarillo'
  | 'rainbow'
  | 'rosa'
  | 'verde'
  | 'morado'
  | 'personalizado';

export type TileShape = 'round' | 'square' | 'pill';

export type TileSize = 'sm' | 'md' | 'lg';

export type BorderStyle = 'rounded' | 'square' | 'none';

export type SliderStyle = 'solid' | 'gradient' | 'neon' | 'flat';

export type BlurLevel = 'none' | 'soft' | 'strong';

export type PanelAnimation = 'none' | 'suave' | 'rebote' | 'fade';

export type ClockFontId =
  | 'Outfit'
  | 'Plus Jakarta Sans'
  | 'JetBrains Mono'
  | 'Bricolage Grotesque'
  | 'DM Sans'
  | 'Playfair Display';

export type SoundMode = 'sound' | 'vibrate' | 'silent';

export type TileIconId =
  | 'wifi'
  | 'bluetooth'
  | 'mobile_data'
  | 'airplane'
  | 'flashlight'
  | 'sound'
  | 'dnd'
  | 'rotation'
  | 'location'
  | 'auto_brightness'
  | 'battery_saver'
  | 'screenshot'
  | 'hotspot'
  | 'nfc'
  | 'dark_mode'
  | 'eye_comfort'
  | 'music'
  | 'alarm'
  | 'camera'
  | 'star';

export interface QuickTile {
  id: string;
  label: string;
  subtitle?: string;
  icon: TileIconId;
  active: boolean;
  visible: boolean;
  isCustom?: boolean;
}

export interface BackgroundSettings {
  sourceType: BackgroundSourceType;
  presetId: PresetWallpaperId;
  liveId: LiveWallpaperId;
  gradientId: GradientPresetId;
  solidColor: string;
  /** ID of the blob stored in IndexedDB for upload_image / upload_video */
  mediaAssetId: string | null;
  mediaMimeType: string | null;
  mediaName: string | null;
  /** Video settings: audio is always forced off / muted */
  videoPlaying: boolean;
  videoMutedForced: true;
  /** 0 to 100 */
  opacity: number;
  /** 0 to 24 px */
  blurPx: number;
  /** 30 to 150 (%) */
  brightness: number;
  /** Syncs panel background when the user updates their "Mi fondo actual" slot */
  syncWithHomeWallpaper: boolean;
}

export interface PanelConfig {
  themeMode: PanelThemeMode;
  background: BackgroundSettings;
  activeColorPreset: ActiveColorPreset;
  activeCustomColor: string;
  inactiveColor: string;
  tileShape: TileShape;
  tileSize: TileSize;
  borderStyle: BorderStyle;
  showShadow: boolean;
  sliderColor: string;
  sliderStyle: SliderStyle;
  clockFont: ClockFontId;
  clockSize: number; // 28 to 56
  clockColor: string;
  dateColor: string;
  flatCleanMode: boolean; // "Quitar neon / Quitar rainbow"
  panelOpacity: number; // 0 to 100
  panelBlur: BlurLevel;
  animation: PanelAnimation;
  brightnessLevel: number; // 15 to 100
  volumeLevel: number; // 0 to 100
  soundMode: SoundMode;
  tiles: QuickTile[];
}

export interface DeviceSlotMeta {
  slot: 'home_wallpaper' | 'lock_wallpaper' | 'live_wallpaper';
  assetId: string;
  mimeType: string;
  name: string;
  isVideo: boolean;
  updatedAt: number;
}

export interface SavedDesign {
  id: string;
  name: string;
  createdAt: number;
  config: PanelConfig;
}
