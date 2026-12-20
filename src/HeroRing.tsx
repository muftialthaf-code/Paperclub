import { useEffect, useRef } from 'react';

/**
 * The home hero's glowing ring: 196 curled fins drawn live on a canvas and cropped by the top of the hero, in the Paperclub
 * palette. Adapted from the "Verra" MotionSites hero (free design) and recoloured. Decorative only (aria-hidden).
 * Honors prefers-reduced-motion (one still frame), pauses when the tab or the hero is off screen, and uses fewer fins on phones.
 */
const BODY = [[0, '#2e2a8c'], [0.12, '#4a22a8'], [0.4, '#6d1fb5'], [0.7, '#9b1aa8'], [0.9, '#b8185f'], [1, '#d6204a']] as const;
const EDGE = [[0, 'rgba(165,180,252,.85)'], [0.08, 'rgba(167,139,250,.95)'], [0.28, 'rgba(232,121,249,.95)'], [0.55, 'rgba(251,113,133,.95)'], [0.8, 'rgba(253,164,175,.95)'], [0.94, 'rgba(254,205,211,.95)'], [1, 'rgba(255,228,230,1)']] as const;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function HeroRing() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Decorative only: quietly do nothing where canvas or the observers are missing (old browsers, simulated test browsers).
    if (typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const canvas = ref.current!, host = canvas.parentElement!, ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bloom = document.createElement('canvas'), bctx = bloom.getContext('2d')!;
    const still = !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let W = 0, H = 0, dpr = 1, u = 1, raf = 0, visible = true, onScreen = true, px = 0, py = 0, tx = 0, ty = 0, lite = false, lastT = 0, acc = 0, frames = 0;
    const start = performance.now();
    const resize = () => {
      const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
      dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, W < 768 ? 1.5 : 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      bloom.width = Math.round(W * dpr * 0.32); bloom.height = Math.round(H * dpr * 0.32);
      u = W <= 768 ? W / 600 : Math.min(1, W / 1052); // the same scale the hero text uses (see --u in style.css)
      draw(still ? 2.2 : (performance.now() - start) / 1000);
    };
    function draw(t: number) {
      const F = 0.88, N = lite ? 96 : W < 768 ? 120 : 196, M = 41, ri = 435 * F * u, ro = 652 * F * u, vs = 1.03;
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      const cx = W / 2 + 34 * u + px * 14 * u, cy = -212 * F * u + py * 10 * u;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0); ctx!.clearRect(0, 0, W, H); ctx!.globalCompositeOperation = 'source-over';
      const radial = (c: CanvasRenderingContext2D, stops: readonly (readonly [number, string])[]) => { const g = c.createRadialGradient(cx, cy, ri, cx, cy, ro); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
      // ambient fill and outer halo
      const amb = ctx!.createRadialGradient(cx, cy, ri, cx, cy, ro); amb.addColorStop(0, 'rgba(79,70,229,.35)'); amb.addColorStop(.5, 'rgba(124,58,237,.4)'); amb.addColorStop(1, 'rgba(190,24,93,.4)');
      ctx!.save(); ctx!.translate(cx, cy); ctx!.scale(1, vs); ctx!.translate(-cx, -cy); ctx!.beginPath(); ctx!.arc(cx, cy, ro, 0, Math.PI * 2); ctx!.arc(cx, cy, ri, 0, Math.PI * 2, true); ctx!.fillStyle = amb; ctx!.fill('evenodd'); ctx!.restore();
      const halo = ctx!.createRadialGradient(cx, cy, ro - 16 * u, cx, cy, ro + 70 * u); halo.addColorStop(0, 'rgba(232,121,249,0)'); halo.addColorStop(.25, 'rgba(232,121,249,.42)'); halo.addColorStop(1, 'rgba(232,121,249,0)');
      ctx!.save(); ctx!.translate(cx, cy); ctx!.scale(1, vs); ctx!.translate(-cx, -cy); ctx!.fillStyle = halo; ctx!.beginPath(); ctx!.arc(cx, cy, ro + 70 * u, 0, Math.PI * 2); ctx!.fill(); ctx!.restore();
      const body = radial(ctx!, BODY), edge = radial(ctx!, EDGE);
      const spin = 0.06 * t, k = 0.42 * (1 + 0.12 * Math.sin(0.55 * t));
      const first = ((Math.ceil(((-Math.PI / 2 - spin) * N) / (Math.PI * 2)) % N) + N) % N; // draw in angular order from the (hidden) top
      bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, bloom.width, bloom.height); bctx.setTransform(dpr * 0.32, 0, 0, dpr * 0.32, 0, 0); bctx.globalCompositeOperation = 'lighter';
      const L = new Float32Array(M * 2), R = new Float32Array(M * 2);
      for (let m = 0; m < N; m++) {
        const i = (first + m) % N, ui = (2 * Math.PI * i) / N + spin;
        let prevX = 0, prevY = 0;
        const cxs: number[] = [], cys: number[] = [], hws: number[] = [];
        for (let j = 0; j < M; j++) {
          const q = j / (M - 1), r = ri + (ro - ri) * q;
          const th = ui + k * Math.pow(1 - q, 4.2) + 0.05 * k * q * q + 0.02 * Math.sin(Math.PI * q) * Math.sin(3 * ui + 0.4 * t);
          const x = cx + r * Math.cos(th), y = cy + r * Math.sin(th) * vs;
          cxs.push(x); cys.push(y); hws.push((0.15 + 3.3 * smooth(0, 0.28, q) * (1 - 0.25 * q)) * u); prevX = x; prevY = y;
        }
        void prevX; void prevY;
        for (let j = 0; j < M; j++) {
          const a = Math.max(0, j - 1), b = Math.min(M - 1, j + 1), dx = cxs[b] - cxs[a], dy = cys[b] - cys[a], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
          L[j * 2] = cxs[j] + nx * hws[j]; L[j * 2 + 1] = cys[j] + ny * hws[j]; R[j * 2] = cxs[j] - nx * hws[j]; R[j * 2 + 1] = cys[j] - ny * hws[j];
        }
        ctx!.globalCompositeOperation = 'source-over'; ctx!.beginPath(); ctx!.moveTo(L[0], L[1]);
        for (let j = 1; j < M; j++) ctx!.lineTo(L[j * 2], L[j * 2 + 1]);
        for (let j = M - 1; j >= 0; j--) ctx!.lineTo(R[j * 2], R[j * 2 + 1]);
        ctx!.closePath(); ctx!.fillStyle = body; ctx!.fill();
        // bright leading edge
        ctx!.globalCompositeOperation = 'lighter'; ctx!.beginPath(); ctx!.moveTo(L[0], L[1]); for (let j = 1; j < M; j++) ctx!.lineTo(L[j * 2], L[j * 2 + 1]);
        ctx!.strokeStyle = edge; ctx!.lineWidth = 1.45 * u; ctx!.stroke();
        if (m % 2 === 0) { bctx.beginPath(); bctx.moveTo(L[0], L[1]); for (let j = 1; j < M; j++) bctx.lineTo(L[j * 2], L[j * 2 + 1]); bctx.strokeStyle = 'rgba(244,114,182,.7)'; bctx.lineWidth = 5.3 * u; bctx.stroke(); }
      }
      // soft bloom: the low-resolution edge layer, upscaled and blended on top
      ctx!.globalCompositeOperation = 'lighter'; ctx!.imageSmoothingQuality = 'high';
      try { ctx!.filter = `blur(${Math.round(8 * u)}px)`; } catch { /* older Safari: the upscale alone is soft enough */ }
      ctx!.drawImage(bloom, 0, 0, W, H); ctx!.filter = 'none'; ctx!.globalCompositeOperation = 'source-over';
    }
    // Lite mode: if the first 60 frames average slower than ~33 fps, drop to fewer fins at 1x resolution.
    const loop = () => { const now = performance.now(); if (visible && onScreen) { if (lastT) { acc += now - lastT; if (++frames === 60) { if (!lite && acc / frames > 30) { lite = true; resize(); } acc = 0; frames = 0; } } lastT = now; draw((now - start) / 1000); } else lastT = 0; raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    const onMove = (e: PointerEvent) => { const r = host.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
    const onVis = () => { visible = !document.hidden; };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    if (!still) { window.addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('visibilitychange', onVis); io.observe(host); raf = requestAnimationFrame(loop); }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); };
  }, []);
  return <canvas ref={ref} className="hero-ring" aria-hidden="true" />;
}
