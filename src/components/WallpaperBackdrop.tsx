import {useEffect, useRef, useState} from 'react';
import {DEFAULT_WHATSAPP_WALLPAPER, GRADIENT_PRESETS} from '../lib/presets';
import {BackgroundSettings, LiveWallpaperId, PresetWallpaperId} from '../types/panel';

interface WallpaperBackdropProps {
  background: BackgroundSettings;
  mediaUrl: string | null;
  mediaIsVideo: boolean;
  flatCleanMode?: boolean;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
  className?: string;
}

function LiveWallpaperCanvas({
  liveId,
  playing,
}: {
  liveId: LiveWallpaperId;
  playing: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };

    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({length: 65}, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: (i % 3) + 0.9,
      speed: 0.00018 + (i % 5) * 0.00009,
    }));

    const renderFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (liveId === 'ondas_crimson') {
        const base = ctx.createLinearGradient(0, 0, 0, h);
        base.addColorStop(0, '#09090b');
        base.addColorStop(1, '#111827');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, w, h);

        const orbs = [
          {x: 0.3 + Math.sin(t * 0.7) * 0.2, y: 0.35 + Math.cos(t * 0.5) * 0.14, r: 0.6, c: 'rgba(239,68,68,0.58)'},
          {x: 0.72 + Math.cos(t * 0.6) * 0.18, y: 0.42 + Math.sin(t * 0.8) * 0.18, r: 0.55, c: 'rgba(96,165,250,0.42)'},
          {x: 0.5 + Math.sin(t * 0.4) * 0.22, y: 0.78 + Math.cos(t * 0.6) * 0.1, r: 0.58, c: 'rgba(185,28,28,0.45)'},
        ];
        orbs.forEach((o) => {
          const g = ctx.createRadialGradient(o.x * w, o.y * h, 0, o.x * w, o.y * h, o.r * Math.max(w, h));
          g.addColorStop(0, o.c);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        });
      } else if (liveId === 'aurora') {
        const base = ctx.createLinearGradient(0, 0, 0, h);
        base.addColorStop(0, '#020617');
        base.addColorStop(1, '#042f2e');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, w, h);

        const bands = [
          {phase: 0, color: 'rgba(34,211,238,0.34)', yBase: 0.34},
          {phase: 1.8, color: 'rgba(16,185,129,0.32)', yBase: 0.48},
          {phase: 3.1, color: 'rgba(139,92,246,0.30)', yBase: 0.62},
        ];
        bands.forEach((b) => {
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += Math.max(12, w / 28)) {
            const nx = x / w;
            const y =
              (b.yBase + Math.sin(nx * 4.5 + t * 0.7 + b.phase) * 0.08 + Math.cos(nx * 2.2 - t * 0.4) * 0.04) *
              h;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fillStyle = b.color;
          ctx.fill();
        });
      } else if (liveId === 'galaxia_viva') {
        const base = ctx.createLinearGradient(0, 0, w, h);
        base.addColorStop(0, '#030712');
        base.addColorStop(0.5, '#1e1b4b');
        base.addColorStop(1, '#4a044e');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, w, h);

        const neb = ctx.createRadialGradient(
          (0.5 + Math.sin(t * 0.25) * 0.12) * w,
          (0.45 + Math.cos(t * 0.2) * 0.1) * h,
          0,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.6
        );
        neb.addColorStop(0, 'rgba(236,72,153,0.4)');
        neb.addColorStop(0.5, 'rgba(99,102,241,0.22)');
        neb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = neb;
        ctx.fillRect(0, 0, w, h);

        stars.forEach((s, i) => {
          const sy = (s.y + t * s.speed * 18) % 1;
          const twinkle = 0.45 + 0.55 * Math.sin(t * 2 + i);
          ctx.fillStyle = `rgba(255,255,255,${twinkle.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * w, sy * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // neon_liquido
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, w, h);
        const blobs = [
          {x: 0.28 + Math.sin(t * 0.8) * 0.22, y: 0.28 + Math.cos(t * 0.5) * 0.16, c: 'rgba(236,72,153,0.62)'},
          {x: 0.72 + Math.cos(t * 0.65) * 0.2, y: 0.35 + Math.sin(t * 0.75) * 0.18, c: 'rgba(6,182,212,0.58)'},
          {x: 0.42 + Math.sin(t * 0.55) * 0.24, y: 0.72 + Math.cos(t * 0.7) * 0.16, c: 'rgba(250,204,21,0.48)'},
          {x: 0.65 + Math.cos(t * 0.5) * 0.18, y: 0.78 + Math.sin(t * 0.6) * 0.12, c: 'rgba(139,92,246,0.56)'},
        ];
        blobs.forEach((b) => {
          const g = ctx.createRadialGradient(b.x * w, b.y * h, 0, b.x * w, b.y * h, Math.max(w, h) * 0.48);
          g.addColorStop(0, b.c);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        });
      }

      if (playing && !prefersReduced) {
        t += 0.02;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [liveId, playing]);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
}

function PresetArtwork({presetId}: {presetId: PresetWallpaperId}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (presetId === 'anime') {
    if (imgFailed) {
      return (
        <div
          className="w-full h-full"
          style={{
            background:
              'radial-gradient(circle at 32% 38%, rgba(239,68,68,0.55), transparent 45%), radial-gradient(circle at 68% 38%, rgba(96,165,250,0.45), transparent 42%), #09090b',
          }}
        />
      );
    }
    return (
      <img
        src={DEFAULT_WHATSAPP_WALLPAPER}
        alt="Fondo Anime LzShade"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover object-center select-none"
        draggable={false}
      />
    );
  }

  if (presetId === 'galaxia') {
    return (
      <div
        className="relative w-full h-full overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse at 22% 28%, rgba(99,102,241,0.75) 0%, transparent 48%), radial-gradient(ellipse at 82% 66%, rgba(236,72,153,0.62) 0%, transparent 50%), radial-gradient(ellipse at 52% 45%, rgba(14,165,233,0.3) 0%, transparent 58%), linear-gradient(180deg, #040714 0%, #0b1026 100%)',
        }}
      >
        <svg viewBox="0 0 400 800" className="w-full h-full opacity-90" preserveAspectRatio="xMidYMid slice">
          {Array.from({length: 70}, (_, i) => {
            const cx = (i * 197 + 23) % 400;
            const cy = (i * 353 + 17) % 800;
            const r = (i % 3) * 0.65 + 0.6;
            return <circle key={i} cx={cx} cy={cy} r={r} fill="white" opacity={0.35 + (i % 5) * 0.14} />;
          })}
          <circle cx="295" cy="190" r="38" fill="rgba(224,231,255,0.16)" />
          <circle cx="295" cy="190" r="24" fill="rgba(165,180,252,0.32)" />
        </svg>
      </div>
    );
  }

  if (presetId === 'playa') {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <svg viewBox="0 0 400 800" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="skyBeach" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="32%" stopColor="#9a3412" />
              <stop offset="52%" stopColor="#fb923c" />
              <stop offset="60%" stopColor="#fde68a" />
            </linearGradient>
            <linearGradient id="oceanBeach" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f766e" />
              <stop offset="40%" stopColor="#0c4a6e" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>
          </defs>
          <rect width="400" height="480" fill="url(#skyBeach)" />
          <circle cx="200" cy="405" r="56" fill="#fef08a" opacity="0.92" />
          <rect y="455" width="400" height="345" fill="url(#oceanBeach)" />
          <path d="M0 490 Q100 475 200 490 T400 490 L400 520 L0 520 Z" fill="rgba(253,230,138,0.22)" />
          <path d="M0 545 Q120 532 220 548 T400 540 L400 580 L0 580 Z" fill="rgba(251,146,60,0.16)" />
          <ellipse cx="200" cy="472" rx="90" ry="6" fill="rgba(254,240,138,0.55)" />
          <ellipse cx="200" cy="492" rx="64" ry="4" fill="rgba(254,240,138,0.35)" />
          <ellipse cx="200" cy="516" rx="44" ry="3" fill="rgba(254,240,138,0.22)" />
        </svg>
      </div>
    );
  }

  if (presetId === 'ciudad_neon') {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <svg viewBox="0 0 400 800" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="citySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#09090b" />
              <stop offset="55%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#450a0a" />
            </linearGradient>
          </defs>
          <rect width="400" height="800" fill="url(#citySky)" />
          <circle cx="200" cy="470" r="145" fill="rgba(239,68,68,0.32)" />
          <rect x="18" y="340" width="54" height="460" fill="#09090b" />
          <rect x="82" y="260" width="66" height="540" fill="#0f172a" />
          <rect x="160" y="210" width="76" height="590" fill="#09090b" />
          <rect x="248" y="300" width="62" height="500" fill="#111827" />
          <rect x="320" y="370" width="68" height="430" fill="#09090b" />
          <rect x="98" y="290" width="34" height="4" fill="#60a5fa" opacity="0.85" />
          <rect x="176" y="242" width="44" height="4" fill="#ef4444" opacity="0.9" />
          <rect x="176" y="322" width="44" height="3" fill="#ec4899" opacity="0.7" />
          <rect x="262" y="330" width="34" height="3" fill="#38bdf8" opacity="0.8" />
          <rect x="32" y="390" width="26" height="3" fill="#f43f5e" opacity="0.75" />
          <path d="M0 640 L400 640" stroke="rgba(239,68,68,0.35)" strokeWidth="2" />
          <path d="M0 680 L400 680" stroke="rgba(96,165,250,0.28)" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  // minimalista
  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, #18181b 0%, #09090b 65%, #111114 100%)',
      }}
    >
      <svg viewBox="0 0 400 800" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <path
          d="M-40 240 C120 150, 260 320, 440 200 L440 820 L-40 820 Z"
          fill="rgba(255,255,255,0.04)"
        />
        <path
          d="M-40 420 C140 310, 280 510, 440 390 L440 820 L-40 820 Z"
          fill="rgba(239,68,68,0.08)"
        />
        <path
          d="M-40 600 C160 520, 260 660, 440 560 L440 820 L-40 820 Z"
          fill="rgba(255,255,255,0.035)"
        />
      </svg>
    </div>
  );
}

export function WallpaperBackdrop({
  background,
  mediaUrl,
  mediaIsVideo,
  flatCleanMode = false,
  videoRef,
  className = '',
}: WallpaperBackdropProps) {
  const internalVideoRef = useRef<HTMLVideoElement | null>(null);
  const resolvedVideoRef = videoRef ?? internalVideoRef;

  // Enforce mute strictly and sync play/pause state
  useEffect(() => {
    const vid = resolvedVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.volume = 0;

    if (background.videoPlaying) {
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Autoplay might be blocked briefly until user gesture
        });
      }
    } else {
      vid.pause();
    }
  }, [background.videoPlaying, mediaUrl, resolvedVideoRef]);

  const filterStyle: React.CSSProperties = {
    opacity: Math.max(0, Math.min(1, background.opacity / 100)),
    filter: `blur(${background.blurPx}px) brightness(${background.brightness}%)`,
    transform: background.blurPx > 0 ? 'scale(1.06)' : undefined,
  };

  const renderLayer = () => {
    const type = background.sourceType;

    if (type === 'solid') {
      return <div className="w-full h-full" style={{backgroundColor: background.solidColor}} />;
    }

    if (type === 'gradient') {
      const g = GRADIENT_PRESETS.find((item) => item.id === background.gradientId) || GRADIENT_PRESETS[0];
      const useAnimatedRainbow = g.animated && !flatCleanMode;
      return (
        <div
          className={`w-full h-full ${useAnimatedRainbow ? 'rainbow-animated' : ''}`}
          style={{background: useAnimatedRainbow ? undefined : g.css}}
        />
      );
    }

    if (type === 'upload_video' && mediaUrl) {
      return (
        <video
          ref={resolvedVideoRef}
          src={mediaUrl}
          muted
          loop
          playsInline
          autoPlay
          controls={false}
          disablePictureInPicture
          onVolumeChange={(e) => {
            // Hard mute guard
            const v = e.currentTarget;
            if (!v.muted || v.volume > 0) {
              v.muted = true;
              v.volume = 0;
            }
          }}
          className="w-full h-full object-cover object-center"
        />
      );
    }

    if ((type === 'home_wallpaper' || type === 'lock_wallpaper' || type === 'upload_image') && mediaUrl) {
      if (mediaIsVideo) {
        return (
          <video
            ref={resolvedVideoRef}
            src={mediaUrl}
            muted
            loop
            playsInline
            autoPlay
            controls={false}
            onVolumeChange={(e) => {
              const v = e.currentTarget;
              if (!v.muted || v.volume > 0) {
                v.muted = true;
                v.volume = 0;
              }
            }}
            className="w-full h-full object-cover object-center"
          />
        );
      }
      return (
        <img
          src={mediaUrl}
          alt="Fondo del panel"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center select-none"
          draggable={false}
        />
      );
    }

    if (type === 'live_wallpaper') {
      if (mediaUrl && mediaIsVideo) {
        return (
          <video
            ref={resolvedVideoRef}
            src={mediaUrl}
            muted
            loop
            playsInline
            autoPlay
            controls={false}
            className="w-full h-full object-cover object-center"
          />
        );
      }
      return <LiveWallpaperCanvas liveId={background.liveId} playing={background.videoPlaying} />;
    }

    // Default: preset (or fallback to Anime WhatsApp image if custom slot empty)
    return <PresetArtwork presetId={background.presetId || 'anime'} />;
  };

  return (
    <div className={`absolute inset-0 overflow-hidden bg-zinc-950 ${className}`}>
      <div className="w-full h-full transition-[filter,opacity] duration-200" style={filterStyle}>
        {renderLayer()}
      </div>
    </div>
  );
}
