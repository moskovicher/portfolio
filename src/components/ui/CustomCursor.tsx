'use client';

import { useEffect, useRef, useState } from 'react';

type Mode = 'default' | 'link' | 'view' | 'text';

/**
 * Desktop-only cursor. A small dot that grows into a ring over links and
 * buttons, and into a "View" circle over images and videos. It switches itself
 * off on touch devices, for people who prefer reduced motion, and over form fields.
 */
export function CustomCursor({ viewLabel }: { viewLabel: string }) {
  const dot = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || calm) return;
    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    let x = -100,
      y = -100,
      tx = -100,
      ty = -100,
      frame = 0;

    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);
      const target = e.target as Element | null;
      if (!target || !target.closest) return;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        setMode('text');
      } else if (target.closest('img, video, [data-cursor="view"]')) {
        setMode('view');
      } else if (target.closest('a, button, [role="button"], summary, label')) {
        setMode('link');
      } else {
        setMode('default');
      }
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, []);

  if (!enabled) return null;

  const size = mode === 'view' ? 84 : mode === 'link' ? 46 : 12;
  const hidden = !visible || mode === 'text';

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[100] pointer-events-none"
    >
      <div
        className={`-translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center text-[13px] font-semibold tracking-wide transition-[width,height,background-color,border-color,opacity] duration-200 ease-out ${
          mode === 'view'
            ? 'bg-accent text-white'
            : mode === 'link'
              ? 'bg-transparent border-[1.5px] border-accent'
              : 'bg-accent'
        }`}
        style={{ width: size, height: size, opacity: hidden ? 0 : 1 }}
      >
        {mode === 'view' ? viewLabel : null}
      </div>
    </div>
  );
}
