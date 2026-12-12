import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Minimalist monochrome gallery cursor tracking ring (desktop pointer: fine only).
 * Smoothly follows the pointer with spring interpolation and subtly scales
 * when hovering interactive elements, without any opaque text bubble.
 */
export function GalleryCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, { stiffness: 420, damping: 34, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 420, damping: 34, mass: 0.5 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    function handleMove(e: MouseEvent) {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      const clickable = target?.closest('a, button, [role="button"], [data-cursor]');
      setInteractive(Boolean(clickable));
    }

    function handleLeave() {
      setVisible(false);
      setInteractive(false);
    }

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [mouseX, mouseY, visible]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: interactive ? 1.45 : 1,
      }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed left-0 top-0 z-[90] -translate-x-1/2 -translate-y-1/2"
    >
      <div
        className={`rounded-full border transition-all duration-200 ${
          interactive
            ? 'h-7 w-7 border-[#111111]/60 bg-[#111111]/10'
            : 'h-3.5 w-3.5 border-[#111111]/45 bg-transparent'
        }`}
      />
    </motion.div>
  );
}
