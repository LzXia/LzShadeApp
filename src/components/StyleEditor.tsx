import {Eraser} from 'lucide-react';
import {ACTIVE_COLOR_OPTIONS, CLOCK_FONTS, INACTIVE_COLOR_PRESETS} from '../lib/presets';
import {
  BlurLevel,
  BorderStyle,
  PanelAnimation,
  PanelConfig,
  PanelThemeMode,
  SliderStyle,
  TileShape,
  TileSize,
} from '../types/panel';

interface StyleEditorProps {
  config: PanelConfig;
  onChange: (patch: Partial<PanelConfig>) => void;
  onFlatClean: () => void;
}

function Segmented<T extends string>({
  options,
  value,
  onSelect,
}: {
  options: {id: T; label: string}[];
  value: T;
  onSelect: (val: T) => void;
}) {
  return (
    <div className="grid gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800" style={{gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`}}>
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            className={`min-h-[38px] px-2 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap truncate ${
              active
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function StyleEditor({config, onChange, onFlatClean}: StyleEditorProps) {
  const themeOptions: {id: PanelThemeMode; label: string}[] = [
    {id: 'light', label: 'Claro'},
    {id: 'dark', label: 'Oscuro'},
    {id: 'amoled', label: 'AMOLED'},
  ];

  const shapeOptions: {id: TileShape; label: string}[] = [
    {id: 'round', label: 'Redondos'},
    {id: 'square', label: 'Cuadrados'},
    {id: 'pill', label: 'Píldora'},
  ];

  const sizeOptions: {id: TileSize; label: string}[] = [
    {id: 'sm', label: 'Pequeños'},
    {id: 'md', label: 'Medianos'},
    {id: 'lg', label: 'Grandes'},
  ];

  const borderOptions: {id: BorderStyle; label: string}[] = [
    {id: 'rounded', label: 'Redondeados'},
    {id: 'square', label: 'Cuadrados'},
    {id: 'none', label: 'Sin bordes'},
  ];

  const blurOptions: {id: BlurLevel; label: string}[] = [
    {id: 'none', label: 'Sin blur'},
    {id: 'soft', label: 'Suave'},
    {id: 'strong', label: 'Fuerte'},
  ];

  const sliderStyleOptions: {id: SliderStyle; label: string}[] = [
    {id: 'solid', label: 'Sólido'},
    {id: 'gradient', label: 'Degradado'},
    {id: 'neon', label: 'Neón'},
    {id: 'flat', label: 'Plano'},
  ];

  const animOptions: {id: PanelAnimation; label: string}[] = [
    {id: 'none', label: 'Ninguna'},
    {id: 'suave', label: 'Suave'},
    {id: 'rebote', label: 'Rebote'},
    {id: 'fade', label: 'Fade'},
  ];

  return (
    <div className="space-y-6">
      {/* Quick strip neon / rainbow action */}
      <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Estilo plano y limpio
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {config.flatCleanMode
              ? 'Modo limpio activo (sin neon ni rainbow).'
              : 'Quita resplandor neon y efectos rainbow de un toque.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onFlatClean}
          className={`flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            config.flatCleanMode
              ? 'bg-red-600 text-white hover:bg-red-500'
              : 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700'
          }`}
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>{config.flatCleanMode ? 'Activar efectos' : 'Quitar neon'}</span>
        </button>
      </div>

      {/* Theme Mode & Panel Surface */}
      <section className="space-y-4">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Apariencia del panel
        </h3>
        <div className="space-y-1.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Tema del panel</span>
          <Segmented
            options={themeOptions}
            value={config.themeMode}
            onSelect={(themeMode) =>
              onChange({
                themeMode,
                clockColor: themeMode === 'light' ? '#18181b' : '#ffffff',
                dateColor:
                  themeMode === 'light'
                    ? 'rgba(24,24,27,0.75)'
                    : 'rgba(244,244,245,0.85)',
              })
            }
          />
        </div>

        <label className="block">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-zinc-700 dark:text-zinc-300 font-medium">Opacidad del panel</span>
            <span className="font-mono-tabular text-zinc-500 dark:text-zinc-400">
              {config.panelOpacity}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={config.panelOpacity}
            onChange={(e) => onChange({panelOpacity: Number(e.target.value)})}
            className="studio-slider w-full"
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Desenfoque (Blur) del panel</span>
          <Segmented
            options={blurOptions}
            value={config.panelBlur}
            onSelect={(panelBlur) => onChange({panelBlur})}
          />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Animación al abrir / cerrar</span>
          <Segmented
            options={animOptions}
            value={config.animation}
            onSelect={(animation) => onChange({animation})}
          />
        </div>
      </section>

      {/* Active & Inactive Button Colors */}
      <section className="space-y-4 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Colores de los botones
        </h3>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Botones activos</span>
            <label className="flex items-center gap-1.5 cursor-pointer text-zinc-700 dark:text-zinc-300">
              <span>Color propio</span>
              <input
                type="color"
                value={config.activeCustomColor}
                onChange={(e) =>
                  onChange({
                    activeColorPreset: 'personalizado',
                    activeCustomColor: e.target.value,
                  })
                }
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {ACTIVE_COLOR_OPTIONS.map((opt) => {
              const selected = config.activeColorPreset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      activeColorPreset: opt.id,
                      flatCleanMode: opt.isRainbow ? false : config.flatCleanMode,
                    })
                  }
                  className={`flex items-center gap-2 px-2.5 py-2 min-h-[42px] rounded-xl border text-left transition-colors ${
                    selected
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:border-zinc-400 dark:hover:border-zinc-700'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full shrink-0 ${
                      opt.isRainbow ? 'rainbow-animated' : ''
                    }`}
                    style={{
                      background:
                        opt.id === 'personalizado'
                          ? config.activeCustomColor
                          : opt.isRainbow
                            ? undefined
                            : opt.hex,
                    }}
                  />
                  <span className="text-[11px] font-medium text-zinc-800 dark:text-zinc-200 truncate">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Botones apagados</span>
          <div className="grid grid-cols-3 gap-2">
            {INACTIVE_COLOR_PRESETS.map((preset) => {
              const selected = config.inactiveColor === preset.hex;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange({inactiveColor: preset.hex})}
                  className={`flex items-center gap-2 px-2.5 py-2 min-h-[40px] rounded-xl border text-left transition-colors ${
                    selected
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full shrink-0 ring-1 ring-white/20"
                    style={{backgroundColor: preset.hex}}
                  />
                  <span className="text-[11px] font-medium text-zinc-800 dark:text-zinc-200 truncate">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shapes, Sizes, Borders, Shadows */}
      <section className="space-y-4 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Forma, tamaño y bordes
        </h3>
        <div className="space-y-1.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Forma de los botones</span>
          <Segmented
            options={shapeOptions}
            value={config.tileShape}
            onSelect={(tileShape) => onChange({tileShape})}
          />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Tamaño de los botones</span>
          <Segmented
            options={sizeOptions}
            value={config.tileSize}
            onSelect={(tileSize) => onChange({tileSize})}
          />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Bordes de las tarjetas</span>
          <Segmented
            options={borderOptions}
            value={config.borderStyle}
            onSelect={(borderStyle) => onChange({borderStyle})}
          />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Sombra</span>
          <Segmented
            options={[
              {id: 'yes', label: 'Con sombra'},
              {id: 'no', label: 'Sin sombra'},
            ]}
            value={config.showShadow ? 'yes' : 'no'}
            onSelect={(val) => onChange({showShadow: val === 'yes'})}
          />
        </div>
      </section>

      {/* Sliders Style */}
      <section className="space-y-4 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Sliders de brillo y volumen
          </h3>
          <label className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer">
            <span>Color</span>
            <input
              type="color"
              value={config.sliderColor}
              onChange={(e) => onChange({sliderColor: e.target.value})}
              className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
            />
          </label>
        </div>
        <Segmented
          options={sliderStyleOptions}
          value={config.sliderStyle}
          onSelect={(sliderStyle) => onChange({sliderStyle})}
        />
        <div className="flex flex-wrap gap-2">
          {['#ef4444', '#3b82f6', '#a855f7', '#ec4899', '#22c55e', '#facc15', '#ffffff'].map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onChange({sliderColor: hex})}
              className={`w-8 h-8 rounded-full transition-transform active:scale-90 ${
                config.sliderColor.toLowerCase() === hex.toLowerCase()
                  ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-white dark:ring-offset-zinc-950'
                  : 'ring-1 ring-zinc-300 dark:ring-zinc-700'
              }`}
              style={{backgroundColor: hex}}
              aria-label={`Color slider ${hex}`}
            />
          ))}
        </div>
      </section>

      {/* Clock & Date Typography */}
      <section className="space-y-4 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Reloj y fecha
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {CLOCK_FONTS.map((font) => {
            const active = config.clockFont === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => onChange({clockFont: font.id})}
                className={`p-2.5 rounded-xl border text-left transition-colors ${
                  active
                    ? 'border-red-500 bg-red-500/10'
                    : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50'
                }`}
              >
                <span
                  className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate"
                  style={{fontFamily: `"${font.id}", sans-serif`}}
                >
                  21:45
                </span>
                <span className="block text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {font.label}
                </span>
              </button>
            );
          })}
        </div>

        <label className="block">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-zinc-700 dark:text-zinc-300 font-medium">Tamaño del reloj</span>
            <span className="font-mono-tabular text-zinc-500 dark:text-zinc-400">
              {config.clockSize} px
            </span>
          </div>
          <input
            type="range"
            min={28}
            max={56}
            value={config.clockSize}
            onChange={(e) => onChange({clockSize: Number(e.target.value)})}
            className="studio-slider w-full"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 cursor-pointer">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Color del reloj
            </span>
            <input
              type="color"
              value={config.clockColor.startsWith('#') ? config.clockColor : '#ffffff'}
              onChange={(e) => onChange({clockColor: e.target.value})}
              className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
            />
          </label>
          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 cursor-pointer">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Color de la fecha
            </span>
            <input
              type="color"
              value={config.dateColor.startsWith('#') ? config.dateColor : '#e4e4e7'}
              onChange={(e) => onChange({dateColor: e.target.value})}
              className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
