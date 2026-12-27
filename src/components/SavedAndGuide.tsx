import {useState} from 'react';
import {
  BookmarkPlus,
  Download,
  ExternalLink,
  RotateCcw,
  Share2,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {PanelConfig, SavedDesign} from '../types/panel';
import {NativeOverlayPanel} from './NativeOverlayPanel';
import {PWAInstallButton} from './PWAInstallButton';

interface SavedAndGuideProps {
  config: PanelConfig;
  mediaUrl: string | null;
  mediaIsVideo: boolean;
  onNotify: (msg: string) => void;
  savedDesigns: SavedDesign[];
  onSaveDesign: (name: string) => void;
  onLoadDesign: (design: SavedDesign) => void;
  onDeleteDesign: (id: string) => void;
  onShareImage: () => void;
  onDownloadImage: () => void;
  onReset: () => void;
  isExporting: boolean;
}

export function SavedAndGuide({
  config,
  mediaUrl,
  mediaIsVideo,
  onNotify,
  savedDesigns,
  onSaveDesign,
  onLoadDesign,
  onDeleteDesign,
  onShareImage,
  onDownloadImage,
  onReset,
  isExporting,
}: SavedAndGuideProps) {
  const [designName, setDesignName] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = designName.trim() || `Mi diseño ${savedDesigns.length + 1}`;
    onSaveDesign(cleaned);
    setDesignName('');
  };

  return (
    <div className="space-y-6">
      {/* Native Android overlay activation */}
      <NativeOverlayPanel
        config={config}
        mediaUrl={mediaUrl}
        mediaIsVideo={mediaIsVideo}
        onNotify={onNotify}
      />

      {/* Export / Share / Reset Actions */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Compartir y exportar
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onShareImage}
            disabled={isExporting}
            className="flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-medium transition-colors"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{isExporting ? 'Generando...' : 'Compartir panel'}</span>
          </button>
          <button
            type="button"
            onClick={onDownloadImage}
            disabled={isExporting}
            className="flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 disabled:opacity-50 text-white text-sm font-medium border border-zinc-700 transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="truncate">Descargar PNG</span>
          </button>
        </div>
        <PWAInstallButton fullWidth />
      </section>

      {/* Save Current Design */}
      <section className="space-y-3 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Guardar mi diseño
        </h3>
        <form onSubmit={handleSave} className="flex gap-2">
          <input
            type="text"
            value={designName}
            onChange={(e) => setDesignName(e.target.value)}
            maxLength={32}
            placeholder="Nombre de tu diseño (ej: Crimson Pro)"
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>Guardar</span>
          </button>
        </form>
      </section>

      {/* Mis diseños guardados */}
      <section className="space-y-3 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-baseline justify-between">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Mis diseños guardados
          </h3>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono-tabular">
            {savedDesigns.length}
          </span>
        </div>

        {savedDesigns.length === 0 ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 py-4 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-900/60 border border-dashed border-zinc-300 dark:border-zinc-800 text-center">
            Aún no has guardado diseños. Tu configuración actual se guarda automáticamente en todo momento.
          </p>
        ) : (
          <div className="space-y-2">
            {savedDesigns.map((design) => (
              <div
                key={design.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {design.name}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {new Date(design.createdAt).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                    })}{' '}
                    · {design.config.themeMode.toUpperCase()} · {design.config.tileShape === 'round' ? 'Redondos' : design.config.tileShape === 'square' ? 'Cuadrados' : 'Píldora'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadDesign(design)}
                    className="px-3 min-h-[36px] rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium"
                  >
                    Aplicar
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDesign(design.id)}
                    className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-zinc-500 hover:text-red-500 hover:bg-red-500/10"
                    aria-label={`Eliminar ${design.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* How to apply on a real phone */}
      <section className="space-y-3 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-red-500 shrink-0" />
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Cómo ponerlo en tu celular de verdad
          </h3>
        </div>

        <div className="space-y-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
          <p>
            En <strong>Samsung Galaxy (One UI)</strong> puedes aplicar los colores, la transparencia y el fondo del panel rápido real con las herramientas oficiales de Samsung:
          </p>

          <ol className="space-y-2 list-decimal list-inside marker:text-red-500 marker:font-semibold">
            <li>
              Abre <strong>Galaxy Store</strong> y descarga <strong>Good Lock</strong>.
            </li>
            <li>
              Dentro de Good Lock, instala los módulos <strong>QuickStar</strong> y <strong>Theme Park</strong>.
            </li>
            <li>
              En <strong>QuickStar</strong>, activa <em>Coloring</em> / <em>Style your own Quick Panel</em> para elegir el color de los botones activos, apagados, opacidad y desenfoque iguales a tu diseño de LzShade.
            </li>
            <li>
              En <strong>Theme Park</strong> &rarr; <em>Quick Panel</em>, puedes combinar la paleta de colores con tu imagen favorita (o descargar la vista previa PNG de LzShade como referencia).
            </li>
            <li>
              Pulsa <strong>Aplicar</strong> y baja la barra de notificaciones para ver tu panel real personalizado.
            </li>
          </ol>

          <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start gap-2">
            <ExternalLink className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
              Para otros Android (Xiaomi, Motorola, Pixel), el fondo real del sistema solo cambia mediante temas del fabricante o apps de personalización con permiso de accesibilidad. Con LzShade puedes diseñar, probar y compartir tu estilo antes de aplicarlo.
            </p>
          </div>
        </div>
      </section>

      {/* Reset section */}
      <section className="pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-sm font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restablecer diseño por defecto</span>
          </button>
        ) : (
          <div className="p-3 rounded-xl border border-red-500/40 bg-red-500/10 space-y-2.5">
            <p className="text-xs font-medium text-red-600 dark:text-red-300 text-center">
              ¿Seguro que quieres volver al diseño inicial con el fondo Anime?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-lg bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-xs font-medium border border-zinc-300 dark:border-zinc-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium"
              >
                Sí, restablecer
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
