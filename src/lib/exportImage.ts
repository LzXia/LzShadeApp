import {GRADIENT_PRESETS, resolveActiveTileColor, DEFAULT_WHATSAPP_WALLPAPER} from './presets';
import {PanelConfig} from '../types/panel';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLVideoElement,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number
) {
  if (!srcW || !srcH) return;
  const scale = Math.max(dstW / srcW, dstH / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const dx = (dstW - drawW) / 2;
  const dy = (dstH - drawH) / 2;
  ctx.drawImage(source, dx, dy, drawW, drawH);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function drawPresetBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, presetId: string) {
  if (presetId === 'galaxia') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#050816');
    g.addColorStop(1, '#0b1026');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const n1 = ctx.createRadialGradient(w * 0.25, h * 0.25, 20, w * 0.25, h * 0.25, w * 0.7);
    n1.addColorStop(0, 'rgba(99, 102, 241, 0.75)');
    n1.addColorStop(1, 'rgba(99, 102, 241, 0)');
    ctx.fillStyle = n1;
    ctx.fillRect(0, 0, w, h);

    const n2 = ctx.createRadialGradient(w * 0.8, h * 0.68, 20, w * 0.8, h * 0.68, w * 0.7);
    n2.addColorStop(0, 'rgba(236, 72, 153, 0.65)');
    n2.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = n2;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 120; i++) {
      const sx = ((i * 197) % 100) * 0.01 * w;
      const sy = ((i * 353) % 100) * 0.01 * h;
      const sr = (i % 3) + 1;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (presetId === 'playa') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1e1b4b');
    g.addColorStop(0.35, '#c2410c');
    g.addColorStop(0.56, '#fb923c');
    g.addColorStop(0.6, '#0c4a6e');
    g.addColorStop(1, '#022c22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const sun = ctx.createRadialGradient(w * 0.5, h * 0.49, 10, w * 0.5, h * 0.49, 160);
    sun.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    sun.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (presetId === 'ciudad_neon') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#09090b');
    g.addColorStop(0.55, '#1e1b4b');
    g.addColorStop(1, '#020617');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.62, 10, w * 0.5, h * 0.62, 420);
    glow.addColorStop(0, 'rgba(239, 68, 68, 0.65)');
    glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#27272a');
  g.addColorStop(1, '#09090b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export async function renderPanelToBlob(
  config: PanelConfig,
  mediaUrl: string | null,
  videoElement: HTMLVideoElement | null
): Promise<Blob> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // Base background
  ctx.fillStyle = config.themeMode === 'light' ? '#f4f4f5' : '#09090b';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, config.background.opacity / 100));
  const filters = [];
  if (config.background.blurPx > 0) filters.push(`blur(${config.background.blurPx * 2}px)`);
  filters.push(`brightness(${config.background.brightness}%)`);
  ctx.filter = filters.join(' ');

  const bgType = config.background.sourceType;
  if (bgType === 'solid') {
    ctx.fillStyle = config.background.solidColor;
    ctx.fillRect(0, 0, width, height);
  } else if (bgType === 'gradient') {
    const preset = GRADIENT_PRESETS.find((g) => g.id === config.background.gradientId);
    const grad = ctx.createLinearGradient(0, 0, width, height);
    const stops = preset?.stops || ['#09090b', '#b91c1c'];
    stops.forEach((c, idx) => grad.addColorStop(idx / Math.max(1, stops.length - 1), c));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (
    (bgType === 'upload_video' ||
      ((bgType === 'live_wallpaper' ||
        bgType === 'home_wallpaper' ||
        bgType === 'lock_wallpaper') &&
        videoElement)) &&
    videoElement &&
    videoElement.videoWidth > 0
  ) {
    drawCover(ctx, videoElement, videoElement.videoWidth, videoElement.videoHeight, width, height);
  } else if (
    (bgType === 'upload_image' ||
      bgType === 'home_wallpaper' ||
      bgType === 'lock_wallpaper' ||
      (bgType === 'preset' && config.background.presetId === 'anime')) &&
    (mediaUrl || bgType === 'preset')
  ) {
    try {
      const targetUrl =
        bgType === 'preset' && config.background.presetId === 'anime'
          ? DEFAULT_WHATSAPP_WALLPAPER
          : mediaUrl!;
      const img = await loadImage(targetUrl);
      drawCover(ctx, img, img.naturalWidth, img.naturalHeight, width, height);
    } catch {
      drawPresetBackdrop(ctx, width, height, 'minimalista');
    }
  } else if (bgType === 'preset') {
    drawPresetBackdrop(ctx, width, height, config.background.presetId);
  } else {
    drawPresetBackdrop(ctx, width, height, 'galaxia');
  }
  ctx.restore();

  // Panel tint overlay matching themeMode + panelOpacity
  const overlayAlpha = config.panelOpacity / 100;
  ctx.fillStyle =
    config.themeMode === 'light'
      ? `rgba(244, 244, 245, ${overlayAlpha})`
      : config.themeMode === 'amoled'
        ? `rgba(0, 0, 0, ${overlayAlpha})`
        : `rgba(9, 9, 11, ${overlayAlpha})`;
  ctx.fillRect(0, 0, width, height);

  // Scrim for legibility
  const topScrim = ctx.createLinearGradient(0, 0, 0, 420);
  topScrim.addColorStop(0, config.themeMode === 'light' ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.45)');
  topScrim.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, width, 420);

  // Status bar text
  const now = new Date();
  const timeStr = now.toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'});
  const dateStr = now.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  ctx.fillStyle = config.clockColor;
  ctx.font = `600 32px "${config.clockFont}", "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(timeStr, 64, 78);

  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('5G   84%', width - 64, 78);
  ctx.textAlign = 'left';

  // Hero clock & date
  ctx.fillStyle = config.clockColor;
  ctx.font = `700 ${Math.round(config.clockSize * 2.7)}px "${config.clockFont}", sans-serif`;
  ctx.fillText(timeStr, 64, 240);

  ctx.fillStyle = config.dateColor;
  ctx.font = `500 36px "${config.clockFont}", "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(dateStr.charAt(0).toUpperCase() + dateStr.slice(1), 68, 298);

  // Tiles card area
  const visibleTiles = config.tiles.filter((t) => t.visible);
  const cols = config.tileShape === 'pill' ? 2 : 4;
  const padX = 56;
  const cardPad = 36;
  const cardTop = 390;
  const gapX = 28;
  const gapY = 36;
  const cellW = (width - padX * 2 - cardPad * 2 - gapX * (cols - 1)) / cols;
  const cellH = config.tileShape === 'pill' ? 128 : 184;
  const rows = Math.max(1, Math.ceil(visibleTiles.length / cols));
  const cardH = cardPad * 2 + rows * cellH + (rows - 1) * gapY;

  const cardRadius =
    config.borderStyle === 'square' ? 12 : config.borderStyle === 'none' ? 24 : 52;
  roundRectPath(ctx, padX, cardTop, width - padX * 2, cardH, cardRadius);
  ctx.fillStyle =
    config.themeMode === 'light'
      ? 'rgba(255, 255, 255, 0.56)'
      : config.themeMode === 'amoled'
        ? 'rgba(0, 0, 0, 0.72)'
        : 'rgba(18, 18, 22, 0.52)';
  ctx.fill();
  if (config.borderStyle !== 'none') {
    ctx.strokeStyle =
      config.themeMode === 'light' ? 'rgba(24,24,27,0.1)' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  const activeInfo = resolveActiveTileColor(config);
  visibleTiles.forEach((tile, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + cardPad + col * (cellW + gapX);
    const y = cardTop + cardPad + row * (cellH + gapY);

    if (config.tileShape === 'pill') {
      const r = config.borderStyle === 'square' ? 16 : 64;
      roundRectPath(ctx, x, y, cellW, cellH, r);
      if (tile.active) {
        if (activeInfo.isRainbow) {
          const rg = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
          rg.addColorStop(0, '#ff3b6b');
          rg.addColorStop(0.35, '#facc15');
          rg.addColorStop(0.65, '#06b6d4');
          rg.addColorStop(1, '#8b5cf6');
          ctx.fillStyle = rg;
        } else {
          ctx.fillStyle = activeInfo.background;
        }
      } else {
        ctx.fillStyle = config.inactiveColor;
      }
      ctx.fill();

      ctx.fillStyle = tile.active ? activeInfo.textColor : '#f4f4f5';
      ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tile.label, x + 36, y + cellH / 2 + 10);
    } else {
      const iconSize = config.tileSize === 'sm' ? 104 : config.tileSize === 'lg' ? 136 : 120;
      const bx = x + (cellW - iconSize) / 2;
      const by = y;
      const r = config.tileShape === 'round' ? iconSize / 2 : 28;
      roundRectPath(ctx, bx, by, iconSize, iconSize, r);
      if (tile.active) {
        if (activeInfo.isRainbow) {
          const rg = ctx.createLinearGradient(bx, by, bx + iconSize, by + iconSize);
          rg.addColorStop(0, '#ff3b6b');
          rg.addColorStop(0.5, '#22c55e');
          rg.addColorStop(1, '#6366f1');
          ctx.fillStyle = rg;
        } else {
          ctx.fillStyle = activeInfo.background;
        }
      } else {
        ctx.fillStyle = config.inactiveColor;
      }
      ctx.fill();

      ctx.fillStyle = tile.active ? activeInfo.textColor : '#f4f4f5';
      ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tile.label.slice(0, 2).toUpperCase(), bx + iconSize / 2, by + iconSize / 2 + 14);

      ctx.fillStyle = config.themeMode === 'light' ? '#18181b' : '#f4f4f5';
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        tile.label.length > 11 ? tile.label.slice(0, 10) + '…' : tile.label,
        x + cellW / 2,
        by + iconSize + 40
      );
      ctx.textAlign = 'left';
    }
  });

  // Sliders container
  const slidersTop = cardTop + cardH + 36;
  const slidersH = 260;
  roundRectPath(ctx, padX, slidersTop, width - padX * 2, slidersH, cardRadius);
  ctx.fillStyle =
    config.themeMode === 'light' ? 'rgba(255,255,255,0.56)' : 'rgba(18,18,22,0.52)';
  ctx.fill();

  const drawSlider = (label: string, value: number, sy: number) => {
    const sx = padX + 44;
    const sw = width - padX * 2 - 88;
    const sh = 54;
    ctx.fillStyle = config.themeMode === 'light' ? '#27272a' : '#e4e4e7';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${label}  ${value}%`, sx, sy - 16);

    roundRectPath(ctx, sx, sy, sw, sh, 27);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fill();

    const fillW = Math.max(54, (sw * value) / 100);
    roundRectPath(ctx, sx, sy, fillW, sh, 27);
    if (config.sliderStyle === 'gradient' && !config.flatCleanMode) {
      const sg = ctx.createLinearGradient(sx, sy, sx + fillW, sy);
      sg.addColorStop(0, config.sliderColor);
      sg.addColorStop(1, '#60a5fa');
      ctx.fillStyle = sg;
    } else {
      ctx.fillStyle = config.sliderColor;
    }
    ctx.fill();
  };

  drawSlider('Brillo', config.brightnessLevel, slidersTop + 62);
  drawSlider('Volumen', config.volumeLevel, slidersTop + 168);

  // Subtle signature
  ctx.fillStyle = config.themeMode === 'light' ? 'rgba(24,24,27,0.6)' : 'rgba(255,255,255,0.6)';
  ctx.font = '600 28px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LzShade', width / 2, height - 64);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('No se pudo generar la imagen'));
      },
      'image/png',
      0.95
    );
  });
}
