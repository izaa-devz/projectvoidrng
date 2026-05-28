@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Space Grotesk", "JetBrains Mono", ui-monospace, monospace;
}

@layer utilities {
  .bg-scanlines {
    background: linear-gradient(
      rgba(18, 16, 16, 0) 50%,
      rgba(0, 0, 0, 0.45) 50%
    );
    background-size: 100% 4px;
    animation: scanlines-flow 25s linear infinite;
  }
}

@keyframes scanlines-flow {
  0% { background-position: 0 0; }
  100% { background-position: 0 100%; }
}

/* Scrollbar retro aesthetic */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: #000000;
}
::-webkit-scrollbar-thumb {
  background: #27272a;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: #52525b;
}

/* CRT monitor curvature screen effects */
.crt-vig-overlay {
  box-shadow: inset 0 0 100px rgba(0, 0, 0, 0.85);
  pointer-events: none;
}

/* Neon flicker animations */
@keyframes flicker {
  0% { opacity: 0.98; }
  50% { opacity: 1; }
  100% { opacity: 0.99; }
}

.animate-flicker {
  animation: flicker 0.15s infinite;
}

@keyframes fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

