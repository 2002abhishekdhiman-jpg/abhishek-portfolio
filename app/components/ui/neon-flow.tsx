"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Helper for random colors
const randomColors = (count: number) => {
  return new Array(count)
    .fill(0)
    .map(() => "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0"));
};

interface TubesBackgroundProps {
  children?: React.ReactNode;
  className?: string;
  enableClickInteraction?: boolean;
}

export function TubesBackground({
  children,
  className,
  enableClickInteraction = true,
}: TubesBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const tubesRef = useRef<any>(null);

  useEffect(() => {
    let mounted = true;
    let app: { dispose?: () => void; three?: any } | null = null;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const nextFrame = () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const initTubes = async () => {
      try {
        // Wait until the canvas has a real size. A 0x0 canvas makes the WebGPU
        // renderer create an empty color buffer and log a warning.
        for (let attempt = 0; attempt < 120 && mounted; attempt += 1) {
          const host = canvas.parentElement;
          if (host && host.offsetWidth > 0 && host.offsetHeight > 0) break;
          await nextFrame();
        }
        if (!mounted) return;

        // We use the specific build from the CDN as it contains the exact effect requested.
        // Turbopack cannot resolve remote dynamic imports, so we use a runtime-only
        // import via new Function to bypass static bundling.
        const dynamicImport = new Function(
          "url",
          "return import(url)",
        ) as (url: string) => Promise<any>;
        const module = await dynamicImport(
          "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js",
        );
        const TubesCursor = module.default;

        if (!mounted) return;
        app = TubesCursor(canvas, {
          tubes: {
            colors: ["#f967fb", "#53bc28", "#6958d5"],
            lights: {
              intensity: 200,
              colors: ["#83f36e", "#fe8a2e", "#ff008a", "#60aed5"],
            },
          },
        });
        tubesRef.current = app;
        setIsLoaded(true);

        // The library resizes to the parent size on every resize and on first
        // render. Skip empty sizes so it never asks WebGPU/WebGL for a 0x0 buffer.
        const host = app?.three;
        const originalResize = host?.resize?.bind(host);
        if (host && originalResize) {
          host.resize = (...args: unknown[]) => {
            const parent = canvas.parentElement;
            if (!parent || parent.offsetWidth === 0 || parent.offsetHeight === 0) return;
            originalResize(...args);
          };
        }
        const renderer = host?.renderer;
        const originalSetSize = renderer?.setSize?.bind(renderer);
        if (renderer && originalSetSize) {
          renderer.setSize = (width: number, height: number, ...rest: unknown[]) => {
            if (!Number.isFinite(width) || !Number.isFinite(height)) return;
            if (width <= 0 || height <= 0) return;
            return originalSetSize(width, height, ...rest);
          };
        }
      } catch (error) {
        console.error("Failed to load TubesCursor:", error);
      }
    };

    initTubes();

    return () => {
      mounted = false;
      // The library logs "dispose" on cleanup. Keep the console clean.
      const originalLog = console.log;
      try {
        console.log = () => {};
        app?.dispose?.();
      } catch {
        // Ignore cleanup errors from the external library.
      } finally {
        console.log = originalLog;
      }
      tubesRef.current = null;
    };
  }, []);

  const handleClick = () => {
    if (!enableClickInteraction || !tubesRef.current) return;

    const colors = randomColors(3);
    const lightsColors = randomColors(4);

    tubesRef.current.tubes.setColors(colors);
    tubesRef.current.tubes.setLightsColors(lightsColors);
  };

  return (
    <div
      className={cn("relative w-full h-full min-h-[400px] overflow-hidden bg-background", className)}
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ touchAction: "none" }}
      />

      {/* Content Overlay */}
      <div className="relative z-10 w-full h-full pointer-events-none">
        {children}
      </div>
    </div>
  );
}

// Default export
export default TubesBackground;
