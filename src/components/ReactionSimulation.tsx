import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Layers, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';

type SurfaceMode = 'bongkahan' | 'sedang' | 'serbuk';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: 'A' | 'B' | 'AB';
  flash: number;
}

interface CurvePoint {
  t: number;
  pct: number;
}

const CANVAS_W = 560;
const CANVAS_H = 340;
const INITIAL_PARTICLES = 28;

export const ReactionSimulation: React.FC = () => {
  const [temperature, setTemperature] = useState<number>(30); // 10 - 80 C
  const [concentration, setConcentration] = useState<number>(1.0); // 0.5 - 2.0 M
  const [surfaceMode, setSurfaceMode] = useState<SurfaceMode>('sedang');
  const [catalyst, setCatalyst] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);

  const [elapsed, setElapsed] = useState<number>(0);
  const [totalCollisions, setTotalCollisions] = useState<number>(0);
  const [effectiveCollisions, setEffectiveCollisions] = useState<number>(0);
  const [reactedPct, setReactedPct] = useState<number>(0);
  const [curvePoints, setCurvePoints] = useState<CurvePoint[]>([{ t: 0, pct: 0 }]);
  const [finishedTime, setFinishedTime] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const statsRef = useRef({
    elapsed: 0,
    totalCollisions: 0,
    effectiveCollisions: 0,
    lastSampleT: 0,
    finished: false,
  });

  // Activation threshold and effective probability derived from chemistry parameters
  const chemistryModel = useMemo(() => {
    const surfaceFactor =
      surfaceMode === 'serbuk' ? 1.55 : surfaceMode === 'sedang' ? 1.0 : 0.55;
    const eaThreshold = catalyst ? 35 : 65; // conceptual kJ/mol
    const speedScale = 0.75 + ((temperature - 10) / 70) * 1.9;
    const tempEnergyProb = Math.min(0.92, 0.14 + ((temperature - 10) / 70) * 0.58);
    const catalystBoost = catalyst ? 1.7 : 1.0;
    const effectiveProb = Math.min(0.95, tempEnergyProb * surfaceFactor * catalystBoost * 0.45);
    const totalB = Math.round(INITIAL_PARTICLES * concentration);
    return {
      surfaceFactor,
      eaThreshold,
      speedScale,
      effectiveProb,
      totalB,
    };
  }, [temperature, concentration, surfaceMode, catalyst]);

  const initParticles = React.useCallback(() => {
    const list: Particle[] = [];
    const speedBase = 1.15 * chemistryModel.speedScale;

    // Solid/reactant A clusters based on surface area mode
    const aCount =
      surfaceMode === 'serbuk' ? 24 : surfaceMode === 'sedang' ? 16 : 10;
    const aRadius = surfaceMode === 'serbuk' ? 5.5 : surfaceMode === 'sedang' ? 8 : 12;

    for (let i = 0; i < aCount; i++) {
      let x = 80 + Math.random() * 140;
      let y = 80 + Math.random() * (CANVAS_H - 160);
      if (surfaceMode === 'bongkahan') {
        const col = i % 2;
        const row = Math.floor(i / 2);
        x = 95 + col * 24;
        y = 115 + row * 24;
      } else if (surfaceMode === 'sedang') {
        const cluster = i % 4;
        const cx = cluster < 2 ? 95 : 165;
        const cy = cluster % 2 === 0 ? 115 : 220;
        x = cx + (Math.random() - 0.5) * 28;
        y = cy + (Math.random() - 0.5) * 28;
      }
      const angle = Math.random() * Math.PI * 2;
      const spd = surfaceMode === 'bongkahan' ? speedBase * 0.22 : speedBase * 0.65;
      list.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: aRadius,
        kind: 'A',
        flash: 0,
      });
    }

    // Solution reactant B particles proportional to concentration
    for (let i = 0; i < chemistryModel.totalB; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = speedBase * (0.85 + Math.random() * 0.45);
      list.push({
        x: 220 + Math.random() * (CANVAS_W - 250),
        y: 25 + Math.random() * (CANVAS_H - 50),
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: 6.5,
        kind: 'B',
        flash: 0,
      });
    }

    particlesRef.current = list;
    statsRef.current = {
      elapsed: 0,
      totalCollisions: 0,
      effectiveCollisions: 0,
      lastSampleT: 0,
      finished: false,
    };
    setElapsed(0);
    setTotalCollisions(0);
    setEffectiveCollisions(0);
    setReactedPct(0);
    setFinishedTime(null);
    setCurvePoints([{ t: 0, pct: 0 }]);
  }, [chemistryModel.speedScale, chemistryModel.totalB, surfaceMode]);

  useEffect(() => {
    setRunning(false);
    initParticles();
  }, [initParticles]);

  // Draw function
  const drawCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Background grid inside vessel
    ctx.fillStyle = '#f8fbfd';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.strokeStyle = '#e6eff5';
    ctx.lineWidth = 1;
    for (let x = 40; x < CANVAS_W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_H);
      ctx.stroke();
    }
    for (let y = 40; y < CANVAS_H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }

    if (catalyst) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.08)';
      ctx.fillRect(0, CANVAS_H - 22, CANVAS_W, 22);
      ctx.fillStyle = '#6d28d9';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Permukaan Katalis Aktif (Energi Aktivasi Ea Diturunkan)', 12, CANVAS_H - 7);
    }

    for (const p of particlesRef.current) {
      if (p.flash > 0) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      if (p.kind === 'A') {
        ctx.fillStyle = '#087f77';
      } else if (p.kind === 'B') {
        ctx.fillStyle = '#d97706';
      } else {
        ctx.fillStyle = '#132d4e';
      }
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, [catalyst]);

  // Initial render
  useEffect(() => {
    drawCanvas();
  }, [drawCanvas, surfaceMode, concentration, temperature]);

  // Physics loop
  useEffect(() => {
    if (!running) return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const list = particlesRef.current;
      const s = statsRef.current;
      s.elapsed += dt;

      const speedFactor = 0.75 + ((temperature - 10) / 70) * 1.9;

      for (const p of list) {
        if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 3);
        p.x += p.vx * (dt * 60) * (speedFactor / chemistryModel.speedScale);
        p.y += p.vy * (dt * 60) * (speedFactor / chemistryModel.speedScale);

        if (p.x - p.r < 4) {
          p.x = 4 + p.r;
          p.vx = Math.abs(p.vx);
        } else if (p.x + p.r > CANVAS_W - 4) {
          p.x = CANVAS_W - 4 - p.r;
          p.vx = -Math.abs(p.vx);
        }

        const bottomLimit = catalyst ? CANVAS_H - 24 : CANVAS_H - 4;
        if (p.y - p.r < 4) {
          p.y = 4 + p.r;
          p.vy = Math.abs(p.vy);
        } else if (p.y + p.r > bottomLimit) {
          p.y = bottomLimit - p.r;
          p.vy = -Math.abs(p.vy);
        }
      }

      // Pairwise collision check
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const p1 = list[i];
          const p2 = list[j];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const minDist = p1.r + p2.r;
          const distSq = dx * dx + dy * dy;

          if (distSq < minDist * minDist && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;

            // Elastic separation
            const overlap = (minDist - dist) * 0.5;
            p1.x -= nx * overlap;
            p1.y -= ny * overlap;
            p2.x += nx * overlap;
            p2.y += ny * overlap;

            const dvx = p1.vx - p2.vx;
            const dvy = p1.vy - p2.vy;
            const dot = dvx * nx + dvy * ny;
            if (dot > 0) {
              p1.vx -= dot * nx;
              p1.vy -= dot * ny;
              p2.vx += dot * nx;
              p2.vy += dot * ny;
            }

            if (
              (p1.kind === 'A' && p2.kind === 'B') ||
              (p1.kind === 'B' && p2.kind === 'A')
            ) {
              s.totalCollisions += 1;
              if (Math.random() < chemistryModel.effectiveProb * 0.25) {
                s.effectiveCollisions += 1;
                p1.kind = 'AB';
                p2.kind = 'AB';
                p1.flash = 1;
                p2.flash = 1;
              }
            }
          }
        }
      }

      const activeReactants = list.filter((p) => p.kind === 'A' || p.kind === 'B').length;
      const productCount = list.length - activeReactants;
      const pct = list.length > 0 ? Math.round((productCount / list.length) * 100) : 0;

      if (s.elapsed - s.lastSampleT >= 0.4) {
        s.lastSampleT = s.elapsed;
        setCurvePoints((prev) => [...prev.slice(-39), { t: Number(s.elapsed.toFixed(1)), pct }]);
      }

      setElapsed(s.elapsed);
      setTotalCollisions(s.totalCollisions);
      setEffectiveCollisions(s.effectiveCollisions);
      setReactedPct(pct);

      const hasRemainingA = list.some((p) => p.kind === 'A');
      const hasRemainingB = list.some((p) => p.kind === 'B');
      if ((!hasRemainingA || !hasRemainingB || pct >= 90) && !s.finished) {
        s.finished = true;
        setFinishedTime(s.elapsed);
        setRunning(false);
        drawCanvas();
        return;
      }

      drawCanvas();
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [running, temperature, catalyst, chemistryModel, drawCanvas]);

  const applyPreset = (preset: 'dingin' | 'panas' | 'bongkahan' | 'serbuk') => {
    setRunning(false);
    if (preset === 'dingin') {
      setTemperature(15);
      setConcentration(1.0);
      setSurfaceMode('sedang');
      setCatalyst(false);
    } else if (preset === 'panas') {
      setTemperature(70);
      setConcentration(1.0);
      setSurfaceMode('sedang');
      setCatalyst(false);
    } else if (preset === 'bongkahan') {
      setTemperature(30);
      setConcentration(1.0);
      setSurfaceMode('bongkahan');
      setCatalyst(false);
    } else {
      setTemperature(30);
      setConcentration(1.0);
      setSurfaceMode('serbuk');
      setCatalyst(false);
    }
  };

  const maxCurveT = Math.max(10, curvePoints[curvePoints.length - 1]?.t ?? 10);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
          Laboratorium virtual
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
          Simulasi Laju Reaksi &amp; Teori Tumbukan
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#3e5871]">
          Amati pengaruh suhu, konsentrasi, luas permukaan padatan, dan katalis terhadap frekuensi tumbukan efektif dan waktu pencapaian produk.
        </p>
      </div>

      {/* Preset Experiments */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#dbe6ee] bg-[#f8fbfd] p-3">
        <span className="text-xs font-bold text-[#132d4e]">Uji Cepat Proyek:</span>
        <button
          type="button"
          onClick={() => applyPreset('dingin')}
          className="rounded-lg border border-[#c7d7e3] bg-white px-3 py-1.5 text-xs font-semibold text-[#164263] hover:bg-[#edf5fa]"
        >
          Air Dingin (15 °C)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('panas')}
          className="rounded-lg border border-[#c7d7e3] bg-white px-3 py-1.5 text-xs font-semibold text-[#164263] hover:bg-[#edf5fa]"
        >
          Air Hangat/Panas (70 °C)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('bongkahan')}
          className="rounded-lg border border-[#c7d7e3] bg-white px-3 py-1.5 text-xs font-semibold text-[#164263] hover:bg-[#edf5fa]"
        >
          Tablet Utuh (Bongkahan)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('serbuk')}
          className="rounded-lg border border-[#c7d7e3] bg-white px-3 py-1.5 text-xs font-semibold text-[#164263] hover:bg-[#edf5fa]"
        >
          Tablet Gerus (Serbuk)
        </button>
      </div>

      {/* Two-Zone Interactive Sandbox */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.25fr_0.95fr]">
        {/* Left Zone: Interactive Particle Stage + Live Curve */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-[#cfdce6] bg-white p-3">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3 font-medium text-[#334e68]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#087f77]" />
                  Pereaksi A (Padatan)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#d97706]" />
                  Pereaksi B (Larutan)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#132d4e]" />
                  Produk AB
                </span>
              </div>
              <span className="font-mono font-semibold text-[#087f77]">
                {running
                  ? '● REAKSI BERJALAN'
                  : finishedTime !== null
                    ? '✓ TITIK AKHIR TERCAPAI'
                    : '■ SIAP DIUJI'}
              </span>
            </div>

            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="h-auto w-full rounded-lg border border-[#dbe6ee]"
            />

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (finishedTime !== null) {
                    initParticles();
                    setRunning(true);
                  } else {
                    setRunning((prev) => !prev);
                  }
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#087f77] px-4 py-2 text-xs font-bold text-white hover:bg-[#066963]"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? 'Jeda Simulasi' : finishedTime !== null ? 'Ulangi Simulasi' : 'Mulai Reaksi'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  initParticles();
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#c7d7e3] bg-[#f4f8fb] px-4 py-2 text-xs font-semibold text-[#164263] hover:bg-[#e7f0f6]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Live Curve [Produk] vs Time */}
          <div className="rounded-xl border border-[#dbe6ee] bg-[#fafcfe] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#132d4e]">
                Kurva Pembentukan Produk (% vs Waktu)
              </h3>
              <span className="font-mono text-xs tabular-nums text-[#52657a]">
                Ambang Eₐ: {chemistryModel.eaThreshold} kJ/mol
              </span>
            </div>
            <svg
              className="mt-2.5 h-36 w-full rounded-lg border border-[#e3ecf2] bg-white"
              viewBox="0 0 440 130"
              role="img"
              aria-label="Grafik pembentukan produk terhadap waktu"
            >
              <line x1="40" y1="15" x2="40" y2="105" stroke="#cbd5e1" strokeWidth="1.5" />
              <line x1="40" y1="105" x2="420" y2="105" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="10" y="20" fontSize="10" fill="#64748b">100%</text>
              <text x="16" y="106" fontSize="10" fill="#64748b">0%</text>
              <text x="395" y="120" fontSize="10" fill="#64748b">{maxCurveT.toFixed(0)} s</text>

              {curvePoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#087f77"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={curvePoints
                    .map((pt) => {
                      const px = 40 + (pt.t / maxCurveT) * 375;
                      const py = 105 - (pt.pct / 100) * 88;
                      return `${px.toFixed(1)},${py.toFixed(1)}`;
                    })
                    .join(' ')}
                />
              )}
            </svg>
          </div>
        </div>

        {/* Right Zone: Controls + Readout Metrics */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[#dbe6ee] bg-white p-4 space-y-4">
            <h3 className="text-sm font-bold text-[#132d4e]">Kontrol Variabel Percobaan</h3>

            {/* Temperature Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#203249]">
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-[#d97706]" />
                  Suhu Larutan
                </span>
                <span className="font-mono tabular-nums text-[#087f77]">{temperature} °C</span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                step={5}
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#087f77]"
                aria-label="Suhu Larutan"
              />
              <div className="flex justify-between font-mono text-[10px] text-[#64748b]">
                <span>10 °C</span>
                <span>45 °C</span>
                <span>80 °C</span>
              </div>
            </div>

            {/* Concentration Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#203249]">
                <span>Konsentrasi Pereaksi B</span>
                <span className="font-mono tabular-nums text-[#087f77]">
                  {concentration.toFixed(1)} M
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.5}
                value={concentration}
                onChange={(e) => setConcentration(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#087f77]"
                aria-label="Konsentrasi Pereaksi B"
              />
              <div className="flex justify-between font-mono text-[10px] text-[#64748b]">
                <span>0.5 M</span>
                <span>1.0 M</span>
                <span>1.5 M</span>
                <span>2.0 M</span>
              </div>
            </div>

            {/* Surface Area Mode */}
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#203249]">
                <Layers className="h-3.5 w-3.5 text-[#176c9b]" />
                Luas Permukaan Padatan A
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['bongkahan', 'Bongkahan'],
                    ['sedang', 'Sedang'],
                    ['serbuk', 'Serbuk'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSurfaceMode(mode)}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors ${
                      surfaceMode === mode
                        ? 'border-[#087f77] bg-[#dff3f1] text-[#075f59]'
                        : 'border-[#dbe6ee] bg-[#fafcfe] text-[#3e5871] hover:bg-[#eff6f8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Catalyst Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-[#e3ecf2] bg-[#f8fbfd] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#203249]">
                <Sparkles className="h-4 w-4 text-[#6d28d9]" />
                <div>
                  <div>Katalis</div>
                  <div className="text-[11px] font-normal text-[#52657a]">
                    Menurunkan energi aktivasi Eₐ
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCatalyst((prev) => !prev)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  catalyst
                    ? 'bg-[#6d28d9] text-white'
                    : 'border border-[#cbd9e4] bg-white text-[#334e68]'
                }`}
              >
                {catalyst ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
          </div>

          {/* Live Readout Table */}
          <div className="grid grid-cols-2 gap-2.5">
            <MetricCard
              label="Waktu Pengamatan (t)"
              value={`${elapsed.toFixed(1)} s`}
            />
            <MetricCard
              label="Indikator Kecepatan (1/t)"
              value={finishedTime && finishedTime > 0 ? `${(1 / finishedTime).toFixed(4)} s⁻¹` : elapsed > 0.5 ? `${(1 / elapsed).toFixed(4)} s⁻¹*` : '—'}
              accent
            />
            <MetricCard
              label="Tumbukan Efektif"
              value={`${effectiveCollisions} / ${totalCollisions}`}
            />
            <MetricCard
              label="Konversi Produk"
              value={`${reactedPct}%`}
            />
          </div>

          <div className="rounded-xl border border-[#ebd3a0] bg-[#fff9ed] p-3.5 text-xs leading-relaxed text-[#4a3712]">
            <strong>Catatan Simulasi:</strong> Model partikel ini membantu memvisualisasikan teori tumbukan. Untuk mengisi tabel penyelidikan di <em>PjBL 4 · Eksperimen</em>, gunakan data hasil pengamatan praktikum nyata bersama guru.
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string; accent?: boolean }> = ({
  label,
  value,
  accent = false,
}) => (
  <div className="rounded-xl border border-[#dbe6ee] bg-white p-3">
    <div className="text-[11px] font-medium text-[#52657a]">{label}</div>
    <div
      className={`mt-1 font-mono text-lg font-bold tabular-nums ${
        accent ? 'text-[#087f77]' : 'text-[#132d4e]'
      }`}
    >
      {value}
    </div>
  </div>
);
