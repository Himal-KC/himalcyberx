"use client";

import { useEffect, useRef } from "react";

const GLYPHS =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>{}[]/\\|=+*#$%";

/**
 * Two-layer "digital rain" on a canvas: a dim, slow back layer and a brighter
 * front layer whose leading glyphs glow. Pauses off-screen and in hidden tabs;
 * draws one still frame when the visitor prefers reduced motion.
 */
export function CodeRain({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = [
      { size: 13, speed: 0.35, alpha: 0.28, drops: [] as number[] },
      { size: 17, speed: 0.75, alpha: 0.75, drops: [] as number[] },
    ];
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = true;
    let visible = true;

    const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const layer of layers) {
        const columns = Math.ceil(width / layer.size);
        layer.drops = Array.from({ length: columns }, () => Math.random() * -(height / layer.size));
      }
      context.fillStyle = "#000";
      context.fillRect(0, 0, width, height);
    };

    const draw = () => {
      context.fillStyle = "rgba(0, 0, 0, 0.09)";
      context.fillRect(0, 0, width, height);
      for (const layer of layers) {
        context.font = `${layer.size}px "JetBrains Mono", ui-monospace, monospace`;
        layer.drops.forEach((drop, index) => {
          const x = index * layer.size;
          const y = drop * layer.size;
          // trail glyph
          context.fillStyle = `rgba(0, 255, 140, ${layer.alpha * 0.55})`;
          context.fillText(glyph(), x, y - layer.size);
          // bright head
          context.fillStyle = layer.alpha > 0.5 ? "rgba(210, 255, 232, 0.95)" : `rgba(120, 255, 190, ${layer.alpha})`;
          context.fillText(glyph(), x, y);
          layer.drops[index] = y > height && Math.random() > 0.975 ? 0 : drop + layer.speed;
        });
      }
    };

    const loop = () => {
      if (!running) return;
      if (visible && !document.hidden) draw();
      frame = window.requestAnimationFrame(loop);
    };

    resize();
    if (reduced) {
      for (let step = 0; step < 120; step += 1) draw();
    } else {
      frame = window.requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(canvas);
    window.addEventListener("resize", resize);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
