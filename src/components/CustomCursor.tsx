import React, { useEffect, useState, useRef } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  rotation: number;
  vRot: number;
  shape?: 'spark' | 'flame' | 'ember';
}

interface FireRing {
  id: number;
  x: number;
  y: number;
  size: number;
  maxSize: number;
  alpha: number;
  color?: string;
}

interface HitMarker {
  id: number;
  x: number;
  y: number;
  alpha: number;
  scale: number;
}

export const CustomCursor: React.FC = () => {
  const scopeRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [hoverText, setHoverText] = useState('TARGET AIM');
  const [isClicking, setIsClicking] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [fireRings, setFireRings] = useState<FireRing[]>([]);
  const [hitMarkers, setHitMarkers] = useState<HitMarker[]>([]);
  const [muzzleFlash, setMuzzleFlash] = useState<{ x: number; y: number } | null>(null);

  const requestRef = useRef<number | null>(null);
  const nextParticleId = useRef(0);
  const posRef = useRef({ x: -100, y: -100 });

  const isHoveredRef = useRef(false);
  const hoverTextRef = useRef('TARGET AIM');

  useEffect(() => {
    // Ultra-fast direct DOM update for 1:1 hardware responsiveness
    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      posRef.current = { x, y };

      // Instant 0ms latency hardware translation
      if (scopeRef.current) {
        scopeRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }

      // Fast target element inspection without redundant state changes
      const target = e.target as HTMLElement;
      if (target) {
        const interactive = Boolean(
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.closest('button') ||
          target.closest('a') ||
          target.closest('select') ||
          target.closest('[role="button"]') ||
          target.getAttribute('role') === 'button' ||
          target.classList.contains('cursor-pointer') ||
          target.onclick !== null
        );

        if (interactive) {
          const btnText =
            target.innerText ||
            target.getAttribute('aria-label') ||
            target.getAttribute('title') ||
            target.getAttribute('value') ||
            'OPTION LOCK';
          const cleanText = btnText.trim().split('\n')[0].substring(0, 14);
          const newText = cleanText ? `AIM: ${cleanText.toUpperCase()}` : 'TARGET LOCKED';

          if (!isHoveredRef.current || hoverTextRef.current !== newText) {
            isHoveredRef.current = true;
            hoverTextRef.current = newText;
            setIsHovered(true);
            setHoverText(newText);
          }
        } else {
          if (isHoveredRef.current) {
            isHoveredRef.current = false;
            setIsHovered(false);
          }
        }
      }
    };

    const isOptionElement = (target: HTMLElement | null): boolean => {
      if (!target) return false;
      return Boolean(
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.tagName === 'OPTION' ||
        target.closest('button') ||
        target.closest('a') ||
        target.closest('select') ||
        target.closest('option') ||
        target.closest('[role="button"]') ||
        target.closest('[role="option"]') ||
        target.closest('[role="tab"]') ||
        target.closest('[role="menuitem"]') ||
        target.closest('[role="checkbox"]') ||
        target.closest('.cursor-pointer') ||
        target.getAttribute('role') === 'button' ||
        target.classList.contains('cursor-pointer') ||
        target.onclick !== null ||
        isHoveredRef.current
      );
    };

    const handleMouseDown = (e: MouseEvent) => {
      setIsClicking(true);
      const target = e.target as HTMLElement;
      if (isOptionElement(target)) {
        spawnShootFireBurst(e.clientX, e.clientY);
      }
    };

    const handleMouseUp = () => {
      setIsClicking(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // High-velocity shoot fire burst generator
  const spawnShootFireBurst = (x: number, y: number) => {
    const flameColors = [
      '#ff1100', // Crimson fire
      '#ff5500', // Intense orange flame
      '#ffaa00', // Bright gold heat
      '#ffee00', // Yellow core spark
      '#ffffff', // White hot flash
      '#ff0055', // Neon fire red
      '#ff3300', // Muzzle discharge red
    ];

    const newParticles: Particle[] = [];
    const particleCount = 42; // Hyper-dense high-velocity shoot fire explosion

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.8;
      // High speed fire projection
      const speed = 6.0 + Math.random() * 14.0;
      const shapeType = i % 3 === 0 ? 'spark' : i % 2 === 0 ? 'flame' : 'ember';

      newParticles.push({
        id: nextParticleId.current++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (3.0 + Math.random() * 4.0),
        size: shapeType === 'spark' ? 3 + Math.random() * 4 : 6 + Math.random() * 14,
        color: flameColors[Math.floor(Math.random() * flameColors.length)],
        alpha: 1.0,
        decay: 0.035 + Math.random() * 0.04,
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 25,
        shape: shapeType,
      });
    }

    setParticles((prev) => [...prev, ...newParticles].slice(-160));

    // Rapid expanding shockwave fire rings
    setFireRings((prev) => [
      ...prev,
      {
        id: nextParticleId.current++,
        x,
        y,
        size: 10,
        maxSize: 110 + Math.random() * 40,
        alpha: 1.0,
        color: '#ff4500',
      },
      {
        id: nextParticleId.current++,
        x,
        y,
        size: 6,
        maxSize: 70 + Math.random() * 25,
        alpha: 1.0,
        color: '#ffee00',
      },
    ]);

    // Tactical hit marker crosshair flash
    setHitMarkers((prev) => [
      ...prev,
      {
        id: nextParticleId.current++,
        x,
        y,
        alpha: 1.0,
        scale: 1.0,
      },
    ]);

    // Instant Muzzle Flash rays
    setMuzzleFlash({ x, y });
    setTimeout(() => {
      setMuzzleFlash(null);
    }, 90);
  };

  // High-performance animation loop for particles & shockwaves
  useEffect(() => {
    const animate = () => {
      // Update high-speed shoot fire particles
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy - 0.15,
            vx: p.vx * 0.94,
            size: Math.max(0, p.size - 0.3),
            alpha: p.alpha - p.decay,
            rotation: p.rotation + p.vRot,
          }))
          .filter((p) => p.alpha > 0 && p.size > 0)
      );

      // Fast expanding fire shockwaves
      setFireRings((prev) =>
        prev
          .map((r) => ({
            ...r,
            size: r.size + (r.maxSize - r.size) * 0.35,
            alpha: r.alpha - 0.07,
          }))
          .filter((r) => r.alpha > 0)
      );

      // Fast hit markers decay
      setHitMarkers((prev) =>
        prev
          .map((h) => ({
            ...h,
            alpha: h.alpha - 0.12,
            scale: h.scale + 0.25,
          }))
          .filter((h) => h.alpha > 0)
      );

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[99999] overflow-hidden select-none">
      {/* 1. High-Speed Muzzle Flash Fire Rays on Click */}
      {muzzleFlash && (
        <div
          className="absolute transform pointer-events-none"
          style={{
            left: `${muzzleFlash.x}px`,
            top: `${muzzleFlash.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {/* Core Flash Burst */}
          <div className="w-24 h-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-amber-200 via-orange-500 to-red-600 blur-sm opacity-95 shadow-[0_0_60px_#ff4500] animate-ping" />
          {/* Radiant Muzzle Star Rays */}
          <div className="absolute inset-0 flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
            <div className="w-40 h-1.5 bg-amber-100 rotate-0 shadow-[0_0_20px_#fff]" />
            <div className="w-40 h-1.5 bg-amber-100 rotate-45 shadow-[0_0_20px_#fff]" />
            <div className="w-40 h-1.5 bg-amber-100 rotate-90 shadow-[0_0_20px_#fff]" />
            <div className="w-40 h-1.5 bg-amber-100 rotate-135 shadow-[0_0_20px_#fff]" />
          </div>
        </div>
      )}

      {/* 2. Tactical Hit Marker Crosshair Flashes */}
      {hitMarkers.map((h) => (
        <div
          key={h.id}
          className="absolute pointer-events-none flex items-center justify-center"
          style={{
            left: `${h.x}px`,
            top: `${h.y}px`,
            opacity: h.alpha,
            transform: `translate(-50%, -50%) scale(${h.scale})`,
          }}
        >
          <div className="relative w-14 h-14">
            <div className="absolute top-0 left-0 w-4 h-1 bg-red-500 shadow-[0_0_10px_#ff0000] rotate-45" />
            <div className="absolute top-0 right-0 w-4 h-1 bg-red-500 shadow-[0_0_10px_#ff0000] -rotate-45" />
            <div className="absolute bottom-0 left-0 w-4 h-1 bg-red-500 shadow-[0_0_10px_#ff0000] -rotate-45" />
            <div className="absolute bottom-0 right-0 w-4 h-1 bg-red-500 shadow-[0_0_10px_#ff0000] rotate-45" />
          </div>
        </div>
      ))}

      {/* 3. Fast Shoot Fire Particles & Flame Sparks */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            width: `${p.size}px`,
            height: p.shape === 'spark' ? `${p.size * 3}px` : `${p.size}px`,
            backgroundColor: p.color,
            opacity: p.alpha,
            transform: `translate(-50%, -50%) rotate(${p.rotation}deg)`,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}, 0 0 ${p.size * 5}px #ff4500`,
            borderRadius: p.shape === 'flame' ? '40% 60% 70% 30% / 40% 50% 60% 50%' : '50%',
            willChange: 'transform, opacity',
          }}
        />
      ))}

      {/* 4. Fire Shockwave Expansion Rings */}
      {fireRings.map((r) => (
        <div
          key={r.id}
          className="absolute rounded-full border-2 shadow-[0_0_35px_#ff4500]"
          style={{
            left: `${r.x}px`,
            top: `${r.y}px`,
            width: `${r.size}px`,
            height: `${r.size}px`,
            borderColor: r.color || '#ff4500',
            opacity: r.alpha,
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(circle, rgba(255,80,0,0.3) 0%, rgba(255,200,0,0.1) 60%, transparent 100%)',
            willChange: 'width, height, opacity',
          }}
        />
      ))}

      {/* 5. Tactical Aim Crosshair Mouse Cursor (Hardware-Accelerated 0ms Latency) */}
      <div
        ref={scopeRef}
        className="fixed top-0 left-0 w-0 h-0 pointer-events-none z-[99999] will-change-transform"
        style={{
          transform: `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`,
        }}
      >
        {/* Centered Scope Crosshair Reticle Wrapper */}
        <div
          className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-transform duration-100 pointer-events-none ${
            isClicking
              ? 'scale-90 text-amber-400'
              : isHovered
              ? 'scale-125 text-red-500'
              : 'scale-100 text-emerald-400'
          }`}
        >
          {/* Outer Scope Ring */}
          <div
            className={`relative flex items-center justify-center rounded-full border transition-all duration-150 ${
              isClicking
                ? 'w-12 h-12 border-amber-400 bg-amber-500/20 shadow-[0_0_30px_#ff9900] rotate-45'
                : isHovered
                ? 'w-14 h-14 border-red-500 bg-red-500/15 shadow-[0_0_25px_#ff0000] animate-pulse'
                : 'w-9 h-9 border-emerald-400/90 bg-emerald-500/5 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
            }`}
          >
            {/* Tactical Corner Brackets (Target Lock) */}
            {isHovered && (
              <>
                <div className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-red-500 shadow-[0_0_8px_#ff0000]" />
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-red-500 shadow-[0_0_8px_#ff0000]" />
                <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-red-500 shadow-[0_0_8px_#ff0000]" />
                <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-red-500 shadow-[0_0_8px_#ff0000]" />
              </>
            )}

            {/* Crosshair Reticle Ticks */}
            <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-0.5 h-1.5 bg-current" />
            <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-0.5 h-1.5 bg-current" />
            <div className="absolute left-0.5 top-1/2 -translate-y-1/2 w-1.5 h-0.5 bg-current" />
            <div className="absolute right-0.5 top-1/2 -translate-y-1/2 w-1.5 h-0.5 bg-current" />

            {/* Inner Spinning Target Ring when Hovered */}
            {isHovered && (
              <div className="absolute w-8 h-8 rounded-full border border-dashed border-amber-400 animate-spin" />
            )}

            {/* Tactical Target HUD Label */}
            {isHovered && (
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded bg-red-950/90 border border-red-500 text-[9px] font-mono font-bold text-red-300 tracking-wider shadow-[0_0_10px_#ff0000]">
                🎯 {hoverText}
              </div>
            )}

            {/* Precision Center Target Dot / Laser Pointer */}
            <div
              className={`absolute rounded-full transition-colors duration-75 ${
                isClicking
                  ? 'bg-amber-300 w-3.5 h-3.5 shadow-[0_0_20px_#ff6600]'
                  : isHovered
                  ? 'bg-red-500 w-2.5 h-2.5 shadow-[0_0_15px_#ff0000]'
                  : 'bg-emerald-400 w-2 h-2 shadow-[0_0_10px_#10b981]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};


