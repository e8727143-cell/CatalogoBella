// language: TSX, file: src/components/Christmas.tsx
// Decoración de diciembre: nieve, guirnalda, Papá Noel, cuenta regresiva y marcos.
// Solo capas visuales: no toca datos ni lógica del catálogo.
import { useEffect, useMemo, useRef } from 'react';

type Flake = { x: number; y: number; r: number; vy: number; vx: number; a: number; p: number };

const GOLD = '#D4AF37';
const PINE = '#0B3D2E';
const PINE_LIGHT = '#14532D';
const RED = '#B3261E';

// ---------------------------------------------------------------- nieve

// Nieve en canvas: se apaga con prefers-reduced-motion y con la pestaña en segundo plano
export function Snowfall({ density = 1 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes: Flake[] = [];
    let frame = 0;
    let t = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const total = Math.min(Math.round(((w * h) / 26000) * density), 150);
      flakes = Array.from({ length: total }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.5,
        vy: 0.25 + Math.random() * 0.9,
        vx: -0.18 + Math.random() * 0.36,
        a: 0.22 + Math.random() * 0.55,
        p: Math.random() * Math.PI * 2
      }));
    };

    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (document.hidden) return;

      t += 0.006;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#FFFFFF';

      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.p) * 0.35;
        if (f.y - f.r > h) {
          f.y = -f.r * 2;
          f.x = Math.random() * w;
        }
        if (f.x < -f.r * 2) f.x = w + f.r;
        if (f.x > w + f.r * 2) f.x = -f.r;

        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [density]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[40]" />;
}

// ---------------------------------------------------------------- luces

const CORD_COLORS = ['#FFD86B', '#FF6B6B', '#7FE7A1', '#FFF6DA', '#FFB86B'];

// Guirnalda colgante: cable con caída real y bombillas que titilan
export function FairyLights({ bulbs = 44 }: { bulbs?: number }) {
  const { cord, points } = useMemo(() => {
    const steps = 60;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * 1200;
      const y = 3 + Math.sin((i / steps) * Math.PI * 5) * 2.2;
      pts.push({ x, y });
    }
    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    const drops = Array.from({ length: bulbs }, (_, i) => {
      const ratio = (i + 0.5) / bulbs;
      const x = ratio * 1200;
      const y = 3 + Math.sin(ratio * Math.PI * 5) * 2.2;
      return { x, y, color: CORD_COLORS[i % CORD_COLORS.length], delay: (i % 9) * 0.28 };
    });

    return { cord: path, points: drops };
  }, [bulbs]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-5 overflow-visible">
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-5 w-full"
      >
        <path d={cord} fill="none" stroke="#4a2410" strokeWidth="1.5" opacity="0.7" />
      </svg>

      {points.map((p, i) => (
        <span
          key={i}
          className="absolute -translate-x-1/2"
          style={{ left: `${(p.x / 1200) * 100}%`, top: p.y - 2 }}
        >
          {/* cable que baja hasta la bombilla */}
          <span className="mx-auto block h-[4px] w-[2px] rounded-b bg-[#3f1e0a]/80" />
          {/* casquillo metálico */}
          <span
            className="mx-auto block rounded-t-[2px] rounded-b-[1px]"
            style={{ width: 4, height: 2, background: 'linear-gradient(to right, #6b4a12, #d8b25a, #6b4a12)' }}
          />
          {/* bombilla */}
          <span
            className="xmas-bulb relative block"
            style={{
              width: 8,
              height: 9,
              color: p.color,
              backgroundColor: p.color,
              borderRadius: '50% 50% 44% 44% / 40% 40% 62% 62%',
              animationDelay: `${p.delay}s`,
              animationDuration: `${2.1 + (i % 5) * 0.22}s`
            }}
          >
            <span className="absolute left-[1.5px] top-[1.5px] block h-[3px] w-[1.5px] rounded-full bg-white/65" />
          </span>
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- papá noel

// Trineo con Papá Noel cruzando la barra de Navidad
const DEER = '#F3E5BD';
const SLEIGH = '#C0322A';

export function SantaSleigh() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div className="xmas-sleigh absolute left-0 top-0 flex h-full items-center">
        <div className="xmas-float">
          <svg viewBox="0 0 240 76" className="h-8 w-auto drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]" fill="none">
            {/* estela de estrellas */}
            <g fill={GOLD}>
              <circle cx="10" cy="44" r="2.2" opacity="0.9" />
              <circle cx="26" cy="58" r="1.5" opacity="0.65" />
              <circle cx="38" cy="34" r="1.8" opacity="0.75" />
              <circle cx="52" cy="54" r="1.2" opacity="0.55" />
              <circle cx="64" cy="28" r="1" opacity="0.45" />
            </g>

            {/* riendas */}
            <path d="M74 50 Q112 58 144 38" stroke={GOLD} strokeWidth="1.6" opacity="0.9" />

            {/* patas */}
            <g stroke={DEER} strokeWidth="3.4" strokeLinecap="round">
              <path d="M152 48 L147 68" />
              <path d="M161 50 L160 70" />
              <path d="M171 49 L175 67" />
              <path d="M177 47 L184 66" />
            </g>

            {/* cuerpo del reno */}
            <ellipse cx="166" cy="41" rx="18" ry="9.2" fill={DEER} />
            <path d="M146 37 l-8 -4" stroke={DEER} strokeWidth="3" strokeLinecap="round" />
            <path d="M178 35 L186 20 L193 21 L186 41 Z" fill={DEER} />
            <ellipse cx="193" cy="19" rx="8" ry="5" transform="rotate(-12 193 19)" fill={DEER} />
            <circle cx="198" cy="18" r="1.5" fill={GOLD} />
            {/* astas */}
            <g stroke={DEER} strokeWidth="2.2" strokeLinecap="round">
              <path d="M191 13 l-1.5 -7" />
              <path d="M190 8 l-4.5 -2.5" />
              <path d="M191 13 l4.8 -6" />
              <path d="M195 8.5 l4.5 -1.5" />
            </g>
            {/* collar y ojo */}
            <path d="M181 34 l2.6 8" stroke={RED} strokeWidth="3.4" strokeLinecap="round" />

            {/* trineo */}
            <path d="M10 66 C32 71 64 71 88 64 C96 61 99 55 92 52" stroke={GOLD} strokeWidth="3.6" strokeLinecap="round" />
            <path d="M20 63 C14 49 24 40 40 37 L74 34 C85 33 92 40 92 48 L92 52 L26 58 Z" fill={SLEIGH} />
            <path d="M20 63 C13 55 15 45 22 39" stroke={GOLD} strokeWidth="3.6" strokeLinecap="round" />
            <path d="M40 37 L74 34" stroke={GOLD} strokeWidth="1.5" opacity="0.85" />

            {/* saco */}
            <ellipse cx="30" cy="42" rx="9" ry="11" fill="#6B3410" />
            <path d="M24 34 C27 30 34 30 36 34" stroke={GOLD} strokeWidth="1.7" strokeLinecap="round" />

            {/* papá noel */}
            <ellipse cx="51" cy="44" rx="9.5" ry="9.8" fill={RED} />
            <circle cx="54" cy="30" r="6" fill="#EFC3A1" />
            <path d="M48.5 32 C48.5 39 59.5 39 59.5 32 Z" fill="#FFF7EC" />
            <path d="M46 27 C47 19 60 18 61 25 L61 29 Z" fill={RED} />
            <rect x="45" y="27.5" width="17" height="3" rx="1.5" fill="#FFF7EC" />
            <circle cx="61.5" cy="19" r="3.2" fill="#FFF7EC" />
            <path d="M46 41 Q64 45 70 52" stroke="#8E1B16" strokeWidth="4.6" strokeLinecap="round" />
            <circle cx="54" cy="31" r="1.1" fill="#3A2418" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- adornos

// Bolas colgando del borde superior del banner
export function HangingOrnaments({ side }: { side: 'left' | 'right' }) {
  const items = [
    { len: 22, size: 26, color: GOLD, delay: 0, glossy: true },
    { len: 44, size: 20, color: RED, delay: 0.9, glossy: true },
    { len: 14, size: 15, color: '#F3D48A', delay: 1.7, glossy: false }
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 z-[2] hidden sm:flex gap-3.5 ${side === 'left' ? 'left-4' : 'right-4'}`}
    >
      {items.map((o, i) => (
        <div key={i} className="flex flex-col items-center" style={{ ['--xmas-delay' as string]: `${o.delay}s` }}>
          <span className="xmas-swing" style={{ transformOrigin: 'top center', animationDelay: `${o.delay}s` }}>
            {/* hilo */}
            <span
              className="mx-auto block w-px"
              style={{ height: o.len, background: 'linear-gradient(to bottom, #ffffff88, #ffffff44)' }}
            />
            {/* gancho dorado */}
            <span
              className="mx-auto block rounded-full border"
              style={{
                width: 5,
                height: 5,
                borderColor: GOLD,
                borderWidth: 1.5,
                marginBottom: -1,
                background: 'transparent'
              }}
            />
            {/* casquete */}
            <span
              className="mx-auto block"
              style={{
                width: o.size * 0.44,
                height: 4,
                borderRadius: '2px 2px 0 0',
                background: `linear-gradient(to right, #8a6b16, ${GOLD}, #f3d48a, ${GOLD}, #8a6b16)`
              }}
            />
            {/* bola */}
            <span
              className="block rounded-full"
              style={{
                width: o.size,
                height: o.size,
                background: `radial-gradient(circle at 30% 24%, #ffffffdd 0 9%, ${o.color} 46%, #00000055 100%)`,
                boxShadow: `0 3px 7px #0000003d, inset 0 -2px 4px #00000038, inset 2px 2px 5px #ffffff26`
              }}
            />
            {o.glossy && (
              <span
                className="block rounded-full"
                style={{
                  width: o.size * 0.24,
                  height: o.size * 0.42,
                  marginTop: -o.size * 0.72,
                  marginLeft: o.size * 0.2,
                  background: 'linear-gradient(to bottom, #ffffffb8, #ffffff00)',
                  transform: 'rotate(18deg)'
                }}
              />
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- barra

// Acebo para los detalles chicos
export function Holly({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 16" className={className} fill="none">
      <path d="M9 8 C4 8 1 5 1 2 C5 1 9 3 9 8 Z" fill="#14532D" />
      <path d="M14 8 C19 8 22 5 22 2 C18 1 14 3 14 8 Z" fill="#14532D" />
      <circle cx="10" cy="11" r="2" fill="#B3261E" />
      <circle cx="14" cy="12.6" r="1.7" fill="#C0322A" />
      <circle cx="12.6" cy="9.4" r="1.4" fill="#8E1B16" />
    </svg>
  );
}

// Gorro de Papá Noel para el logo
export function SantaHat({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 52" className={className} fill="none">
      {/* copa caída hacia la derecha */}
      <path d="M7 33 C9 15 23 3 37 5 C47 6 51 15 47 23 C42 32 26 36 14 37 Z" fill="#C0322A" />
      <path d="M16 28 C18 16 28 9 37 11" stroke="#E4574C" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
      {/* pompón */}
      <circle cx="50" cy="9" r="7" fill="#FFF7EC" />
      <circle cx="47.6" cy="6.6" r="2.4" fill="#E6D7C4" opacity="0.9" />
      {/* franja de piel */}
      <path d="M4 32 C14 28 26 28 35 34 C27 41 13 41 4 36 Z" fill="#FFF7EC" />
      <path d="M4 32 C14 28 26 28 35 34" stroke="#E8DCCB" strokeWidth="1.1" />
    </svg>
  );
}

// Barra de diciembre: título con tipografía festiva e iconos
export function ChristmasBar() {
  return (
    <div className="relative z-10 overflow-hidden bg-[linear-gradient(90deg,#07281D_0%,#14532D_28%,#1B6B3C_50%,#14532D_72%,#07281D_100%)] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-25 bg-[radial-gradient(ellipse_at_20%_120%,#D4AF37,transparent_55%),radial-gradient(ellipse_at_80%_120%,#D4AF37,transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-transparent" />

      <SantaSleigh />

      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-center gap-1.5 sm:gap-4">
        <OrnamentIcon className="hidden sm:block h-6 w-6 shrink-0" />

        <p className="xmas-script text-[1.3rem] leading-none text-[#F7DFA0] drop-shadow-[0_1px_0_rgba(0,0,0,0.35)] whitespace-nowrap sm:text-4xl">
          Navidad con Bella
        </p>

        <StarIcon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
      </div>
    </div>
  );
}

function OrnamentIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none">
      <path d="M12 2v3" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M10.4 6h3.2" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="12" cy="14.5" r="6.4" fill={RED} />
      <ellipse cx="9.8" cy="12.4" rx="1.7" ry="2.6" fill="#ffffff" opacity="0.35" transform="rotate(-22 9.8 12.4)" />
      <path d="M12 8.1v12.8" stroke="#00000022" strokeWidth="1" />
    </svg>
  );
}

function StarIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none">
      <path
        d="M12 2.6l2.5 6.2 6.6.5-5 4.3 1.5 6.5L12 16.6l-5.6 3.5L7.9 13.6l-5-4.3 6.6-.5L12 2.6z"
        fill={GOLD}
      />
    </svg>
  );
}

// ---------------------------------------------------------------- copos y ramas

// Gradientes compartidos por las esferas del marco (se monta una sola vez)
export function XmasDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="esfera-roja" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="35%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <radialGradient id="esfera-dorada" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="40%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#854d0e" />
        </radialGradient>
      </defs>
    </svg>
  );
}

// Marco de diciembre para la foto del calzado: hielo con copos o rama con esferas
export function ProductFrame({ variant }: { variant: 'copos' | 'esferas' }) {
  if (variant === 'copos') {
    return (
      <>
        <div className="marco-copos" aria-hidden="true" />
        <div className="brillo-hielo" aria-hidden="true" />

        <svg className="copo c-si" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round">
          <path d="M24 4V44M4 24H44M10 10L38 38M38 10L10 38" />
          <path d="M19 8L24 13L29 8M19 40L24 35L29 40M8 19L13 24L8 29M40 19L35 24L40 29" />
          <circle cx="24" cy="24" r="3.5" fill="#bae6fd" />
        </svg>

        <svg className="copo c-sd" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#bae6fd" strokeWidth="2.2" strokeLinecap="round">
          <path d="M24 6V42M6 24H42M11 11L37 37M37 11L11 37" />
          <circle cx="24" cy="24" r="3" fill="#e0f2fe" />
        </svg>

        <svg className="copo c-id" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round">
          <path d="M24 4V44M4 24H44M10 10L38 38M38 10L10 38" />
          <path d="M19 8L24 13L29 8M19 40L24 35L29 40M8 19L13 24L8 29M40 19L35 24L40 29" />
          <circle cx="24" cy="24" r="3.5" fill="#bae6fd" />
        </svg>

        <svg className="copo c-ii" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#bae6fd" strokeWidth="2.2" strokeLinecap="round">
          <path d="M24 6V42M6 24H42M11 11L37 37M37 11L11 37" />
          <circle cx="24" cy="24" r="3" fill="#e0f2fe" />
        </svg>
      </>
    );
  }

  return (
    <>
      <div className="marco-esferas" aria-hidden="true" />

      <svg className="esfera e-izq" aria-hidden="true" viewBox="0 0 40 72" fill="none">
        <line x1="20" y1="0" x2="20" y2="28" stroke="#fde047" strokeWidth="1.5" />
        <rect x="15" y="26" width="10" height="5" rx="1.5" fill="#eab308" />
        <circle cx="20" cy="46" r="15" fill="url(#esfera-roja)" stroke="rgba(253,224,71,0.5)" strokeWidth="1" />
        <path d="M8 46 Q20 53 32 46" stroke="#fde047" strokeWidth="1.4" fill="none" opacity="0.8" />
        <ellipse cx="14" cy="40" rx="3.2" ry="5" transform="rotate(-25 14 40)" fill="rgba(255,255,255,0.45)" />
      </svg>

      <svg className="esfera e-der" aria-hidden="true" viewBox="0 0 40 72" fill="none">
        <line x1="20" y1="0" x2="20" y2="24" stroke="#fde047" strokeWidth="1.5" />
        <rect x="15" y="22" width="10" height="5" rx="1.5" fill="#cbd5e1" />
        <circle cx="20" cy="42" r="14" fill="url(#esfera-dorada)" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
        <ellipse cx="14" cy="36" rx="3" ry="4.5" transform="rotate(-25 14 36)" fill="rgba(255,255,255,0.55)" />
      </svg>
    </>
  );
}
// Copo de agua para las tarjetas del catálogo
export function CardSnowflake() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="pointer-events-none absolute right-2 top-2 z-[3] h-6 w-6 text-white opacity-80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10" />
      <path d="M12 5.5 9.8 3.6M12 5.5l2.2-1.9M12 18.5l-2.2 1.9M12 18.5l2.2 1.9M5.6 9.2 3 9.6M5.6 14.8 3 14.4M18.4 9.2 21 9.6M18.4 14.8 21 14.4" />
    </svg>
  );
}

// Rama de pino para las esquinas del banner
export function PineBranch({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 90" className={className} fill="none">
      <path d="M6 84C30 74 48 58 60 38" stroke={PINE} strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      {[0, 1, 2, 3, 4, 5].map(i => {
        const x = 12 + i * 8.6;
        const y = 78 - i * 7.4;
        return (
          <g key={i} stroke={PINE_LIGHT} strokeWidth="2" strokeLinecap="round" opacity={0.85 - i * 0.06}>
            <path d={`M${x} ${y} l-9 -7`} />
            <path d={`M${x} ${y} l-1 -11`} />
          </g>
        );
      })}
      <circle cx="60" cy="38" r="3" fill={GOLD} />
      <circle cx="30" cy="68" r="2" fill="#FF6B6B" />
      <circle cx="46" cy="52" r="2" fill={GOLD} />
    </svg>
  );
}

// Separador de diciembre: tres bolas colgando de un hilo dorado
export function GarlandDivider() {
  return (
    <div aria-hidden="true" className="relative flex items-center justify-center gap-3 py-2 sm:py-4">
      <span className="h-px w-full max-w-[32%] bg-gradient-to-r from-transparent via-[#D4AF37]/35 to-[#D4AF37]/80" />
      <svg viewBox="0 0 132 52" className="h-11 w-auto shrink-0 sm:h-14" fill="none">
        {/* hilo con caída */}
        <path d="M4 9 Q66 19 128 9" stroke={GOLD} strokeWidth="1.2" opacity="0.85" />

        {/* bola chica izquierda */}
        <path d="M38 12 v8" stroke={GOLD} strokeWidth="1" opacity="0.8" />
        <rect x="35.4" y="19" width="5.2" height="2.6" rx="1" fill={GOLD} />
        <circle cx="38" cy="31" r="7.4" fill="#C9A227" />
        <ellipse cx="35.8" cy="28.4" rx="1.8" ry="2.6" fill="#FFFFFF" opacity="0.42" transform="rotate(-22 35.8 28.4)" />

        {/* bola grande central */}
        <path d="M66 15 v14" stroke={GOLD} strokeWidth="1" opacity="0.8" />
        <rect x="63.2" y="28" width="5.6" height="2.8" rx="1" fill={GOLD} />
        <circle cx="66" cy="43" r="9.2" fill="#B3261E" />
        <ellipse cx="63.2" cy="39.6" rx="2.2" ry="3.2" fill="#FFFFFF" opacity="0.4" transform="rotate(-22 63.2 39.6)" />
        <path d="M66 34 v17" stroke="#00000022" strokeWidth="1" />

        {/* bola y lazo verde */}
        <path d="M94 12 v10" stroke={GOLD} strokeWidth="1" opacity="0.8" />
        <rect x="91.4" y="21" width="5.2" height="2.6" rx="1" fill={GOLD} />
        <circle cx="94" cy="33" r="8" fill="#0B3D2E" />
        <ellipse cx="91.6" cy="30.2" rx="1.9" ry="2.8" fill="#FFFFFF" opacity="0.34" transform="rotate(-22 91.6 30.2)" />
        <path d="M94 24.6 l-2.4 2.4 2.4 2.4 2.4 -2.4 z" fill={RED} opacity="0.9" />
      </svg>
      <span className="h-px w-full max-w-[32%] bg-gradient-to-l from-transparent via-[#D4AF37]/35 to-[#D4AF37]/80" />
    </div>
  );
}

// ---------------------------------------------------------------- pie

// Hilera de pinos para el borde del pie
export function PineFooterRow() {
  const trees = Array.from({ length: 22 }, (_, i) => 10 + ((i * 7) % 5));
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-end justify-center gap-1 overflow-hidden opacity-30 select-none">
      {trees.map((h, i) => (
        <svg key={i} viewBox="0 0 16 24" className="w-4 shrink-0" style={{ height: h + 6 }} fill="none">
          <path d="M8 1 L14 10 L11 10 L15 18 L9 18 L9 23 L7 23 L7 18 L1 18 L5 10 L2 10 Z" fill={PINE_LIGHT} />
        </svg>
      ))}
    </div>
  );
}

// Despedida de diciembre para el pie
export function ChristmasFooterLine() {
  return (
    <div className="flex items-center justify-center gap-2.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#14532D]">
      <StarIcon className="h-3 w-3" />
      <span>Feliz Navidad de parte de Bella</span>
      <StarIcon className="h-3 w-3" />
    </div>
  );
}
