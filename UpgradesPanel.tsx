/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

interface MatrixBackgroundProps {
  theme: string;
}

export const MatrixBackground: React.FC<MatrixBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    // Determine color based on active theme
    const getThemeColors = () => {
      switch (theme) {
        case 'neon':
          return {
            charColors: ['#d946ef', '#f472b6', '#a21caf', '#3b0764'],
            bgColor: 'rgba(0, 0, 0, 0.08)',
          };
        case 'glitch':
          return {
            charColors: ['#ef4444', '#f87171', '#991b1b', '#450a0a'],
            bgColor: 'rgba(0, 0, 0, 0.09)',
          };
        case 'classic':
          return {
            charColors: ['#f59e0b', '#fbbf24', '#b45309', '#451a03'],
            bgColor: 'rgba(0, 0, 0, 0.07)',
          };
        case 'divine-theme':
          return {
            charColors: ['#f1f5f9', '#94a3b8', '#cbd5e1', '#475569'],
            bgColor: 'rgba(9, 9, 11, 0.12)',
          };
        case 'matrix':
        default:
          return {
            charColors: ['#10b981', '#34d399', '#047857', '#064e3b'],
            bgColor: 'rgba(0, 0, 0, 0.06)',
          };
      }
    };

    let themeColorInfo = getThemeColors();

    const resizeCanvas = () => {
      if (!canvas || !containerRef.current) return;
      canvas.width = containerRef.current.clientWidth;
      canvas.height = containerRef.current.clientHeight;
    };

    resizeCanvas();

    // Use ResizeObserver for accurate sizing
    const observer = new ResizeObserver(() => {
      resizeCanvas();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Matrix characters: mix of binary, katakana, and cyberpunk symbols
    const chars = '0110VOIDRNGSYSTEMERRORXØ▲▼■□▰▱◆◇○●◎▀▄█▌▐░▒▓■□▲△'.split('');
    const fontSize = 14;
    let columns = Math.floor(canvas.width / fontSize) || 1;
    let drops: number[] = Array(columns).fill(1).map(() => Math.random() * -30);

    const draw = () => {
      // Fetch latest theme colors in case they changed
      themeColorInfo = getThemeColors();

      // Semitransparent black background to produce trail effect
      ctx.fillStyle = themeColorInfo.bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `bold ${fontSize}px monospace`;

      columns = Math.floor(canvas.width / fontSize) || 1;
      if (drops.length < columns) {
        const diff = columns - drops.length;
        for (let i = 0; i < diff; i++) {
          drops.push(Math.random() * -30);
        }
      }

      for (let i = 0; i < columns; i++) {
        // Random char
        const char = chars[Math.floor(Math.random() * chars.length)];

        // Randomly pick color from theme spectrum
        const randColorIdx = Math.floor(Math.random() * themeColorInfo.charColors.length);
        const isLeading = Math.random() > 0.98; // occasional brighter leading character
        ctx.fillStyle = isLeading ? '#ffffff' : themeColorInfo.charColors[randColorIdx];

        // y coord is drops[i] * fontSize
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        ctx.fillText(char, x, y);

        // sending drop back to top randomly after it has crossed screen
        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        // drop speed
        drops[i] += 0.8;
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, [theme]);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
      <canvas ref={canvasRef} className="block w-full h-full opacity-35" />
    </div>
  );
};
