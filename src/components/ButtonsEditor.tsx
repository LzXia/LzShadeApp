import {useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import {CUSTOM_ICON_CHOICES} from '../lib/presets';
import {QuickTile, TileIconId} from '../types/panel';
import {TileIcon} from './TileIcon';

interface ButtonsEditorProps {
  tiles: QuickTile[];
  onChangeTiles: (nextTiles: QuickTile[]) => void;
  onAddCustomTile: (label: string, icon: TileIconId) => void;
  onRemoveCustomTile: (tileId: string) => void;
}

export function ButtonsEditor({
  tiles,
  onChangeTiles,
  onAddCustomTile,
  onRemoveCustomTile,
}: ButtonsEditorProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [newLabel, setNewLabel] = useState('');
  const [newIcon, setNewIcon] = useState<TileIconId>('hotspot');

  const moveTile = (from: number, to: number) => {
    if (to < 0 || to >= tiles.length || from === to) return;
    const copy = [...tiles];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onChangeTiles(copy);
  };

  const toggleVisible = (tileId: string) => {
    onChangeTiles(
      tiles.map((t) => (t.id === tileId ? {...t, visible: !t.visible} : t))
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newLabel.trim();
    if (!cleaned) return;
    onAddCustomTile(cleaned, newIcon);
    setNewLabel('');
  };

  return (
    <div className="space-y-6">
      {/* Add Custom Button */}
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Agregar botón personalizado
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Crea accesos rápidos propios para tu panel.
          </p>
        </div>

        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              maxLength={18}
              placeholder="Ej: Zona WiFi, NFC, Juego..."
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              disabled={!newLabel.trim()}
              className="flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-45 text-white text-sm font-medium transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CUSTOM_ICON_CHOICES.map((choice) => {
              const selected = newIcon === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => setNewIcon(choice.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg border text-xs transition-colors ${
                    selected
                      ? 'border-red-500 bg-red-500/10 text-red-600 dark:text-red-400'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <TileIcon icon={choice.id} className="w-3.5 h-3.5" />
                  <span>{choice.label}</span>
                </button>
              );
            })}
          </div>
        </form>
      </section>

      {/* Reorder & Show/Hide */}
      <section className="space-y-3 pt-5 border-t border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Ordenar y mostrar botones
          </h3>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono-tabular">
            {tiles.filter((t) => t.visible).length}/{tiles.length} visibles
          </span>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Arrastra cada fila para reordenar, o usa las flechas en celular.
        </p>

        <div className="space-y-2">
          {tiles.map((tile, index) => (
            <div
              key={tile.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => {
                e.preventDefault();
                setOverIndex(index);
              }}
              onDragLeave={() => {
                if (overIndex === index) setOverIndex(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null) moveTile(dragIndex, index);
                setDragIndex(null);
                setOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
              className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-all ${
                overIndex === index && dragIndex !== index
                  ? 'border-red-500 bg-red-500/10'
                  : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50'
              } ${!tile.visible ? 'opacity-60' : ''}`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span
                  className="text-zinc-400 cursor-grab active:cursor-grabbing shrink-0 p-1"
                  aria-label="Arrastrar"
                >
                  <GripVertical className="w-4 h-4" />
                </span>
                <span className="w-9 h-9 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-800 dark:text-zinc-200 shrink-0">
                  <TileIcon icon={tile.icon} className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {tile.label}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {tile.isCustom ? 'Personalizado' : tile.active ? 'Encendido' : 'Apagado'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => moveTile(index, index - 1)}
                  disabled={index === 0}
                  className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30"
                  aria-label={`Subir ${tile.label}`}
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveTile(index, index + 1)}
                  disabled={index === tiles.length - 1}
                  className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30"
                  aria-label={`Bajar ${tile.label}`}
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleVisible(tile.id)}
                  className={`min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center transition-colors ${
                    tile.visible
                      ? 'text-red-500 hover:bg-red-500/10'
                      : 'text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                  aria-label={tile.visible ? `Ocultar ${tile.label}` : `Mostrar ${tile.label}`}
                >
                  {tile.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                {tile.isCustom && (
                  <button
                    type="button"
                    onClick={() => onRemoveCustomTile(tile.id)}
                    className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-zinc-500 hover:text-red-500 hover:bg-red-500/10"
                    aria-label={`Eliminar ${tile.label}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
