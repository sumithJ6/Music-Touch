import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  isPlaying: boolean;
  volume: number;
}

export function Visualizer({ isPlaying, volume }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const numBars = 32;
    // We simulate the frequency data visually because true AudioContext on 
    // cross-origin YouTube embedded iframes is restricted by browser CORS policies.
    const heights = Array.from({ length: numBars }, () => Math.random() * 5);
    const targetHeights = [...heights];

    const draw = () => {
      // Resize canvas to parent
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      ctx.clearRect(0, 0, rect.width, rect.height);
      
      const barWidth = (rect.width / numBars) - 2;
      const effectiveVolume = isPlaying ? Math.max(0.1, volume) : 0;

      for (let i = 0; i < numBars; i++) {
        if (isPlaying) {
          // Add some dynamic jitter proportional to volume
          if (Math.abs(heights[i] - targetHeights[i]) < 2) {
            targetHeights[i] = (Math.random() * rect.height * 0.8 * effectiveVolume) + 2;
          }
          // Ease towards target
          heights[i] += (targetHeights[i] - heights[i]) * 0.15;
        } else {
          // Smoothly animate down to a flat line when paused
          heights[i] += (2 - heights[i]) * 0.1;
        }

        const h = Math.max(2, heights[i]);
        const x = i * (barWidth + 2);
        const y = rect.height - h;

        // Draw pill-shaped bars
        ctx.fillStyle = `rgba(59, 130, 246, ${isPlaying ? 0.8 : 0.3})`; // Tailwind blue-500 equivalent
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, h, 4);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, volume]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full"
      style={{ display: 'block' }}
    />
  );
}
