// @ts-nocheck
"use client";

import { useEffect, useRef, useState } from "react";

interface Vector2D {
  x: number;
  y: number;
}

class Particle {
  pos: Vector2D = { x: 0, y: 0 };
  vel: Vector2D = { x: 0, y: 0 };
  acc: Vector2D = { x: 0, y: 0 };
  target: Vector2D = { x: 0, y: 0 };

  closeEnoughTarget = 100;
  maxSpeed = 1.0;
  maxForce = 0.1;
  particleSize = 10;
  isKilled = false;

  startColor = { r: 0, g: 0, b: 0 };
  targetColor = { r: 0, g: 0, b: 0 };
  colorWeight = 0;
  colorBlendRate = 0.01;

  move() {
    let proximityMult = 1;
    const distance = Math.sqrt(
      Math.pow(this.pos.x - this.target.x, 2) + Math.pow(this.pos.y - this.target.y, 2),
    );

    if (distance < this.closeEnoughTarget) {
      proximityMult = distance / this.closeEnoughTarget;
    }

    const towardsTarget = {
      x: this.target.x - this.pos.x,
      y: this.target.y - this.pos.y,
    };

    const magnitude = Math.sqrt(towardsTarget.x * towardsTarget.x + towardsTarget.y * towardsTarget.y);
    if (magnitude > 0) {
      towardsTarget.x = (towardsTarget.x / magnitude) * this.maxSpeed * proximityMult;
      towardsTarget.y = (towardsTarget.y / magnitude) * this.maxSpeed * proximityMult;
    }

    const steer = {
      x: towardsTarget.x - this.vel.x,
      y: towardsTarget.y - this.vel.y,
    };

    const steerMagnitude = Math.sqrt(steer.x * steer.x + steer.y * steer.y);
    if (steerMagnitude > 0) {
      steer.x = (steer.x / steerMagnitude) * this.maxForce;
      steer.y = (steer.y / steerMagnitude) * this.maxForce;
    }

    this.acc.x += steer.x;
    this.acc.y += steer.y;

    this.vel.x += this.acc.x;
    this.vel.y += this.acc.y;
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
    this.acc.x = 0;
    this.acc.y = 0;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = `rgb(${this.targetColor.r}, ${this.targetColor.g}, ${this.targetColor.b})`;
    ctx.fillRect(this.pos.x, this.pos.y, 2, 2);
  }

  kill(width: number, height: number) {
    if (!this.isKilled) {
      const randomPos = this.generateRandomPos(width / 2, height / 2, (width + height) / 2);
      this.target.x = randomPos.x;
      this.target.y = randomPos.y;

      this.startColor = { ...this.targetColor };
      this.targetColor = { r: 0, g: 0, b: 0 };
      this.colorWeight = 0;

      this.isKilled = true;
    }
  }

  private generateRandomPos(x: number, y: number, mag: number): Vector2D {
    const randomX = Math.random() * 1000;
    const randomY = Math.random() * 500;

    const direction = {
      x: randomX - x,
      y: randomY - y,
    };

    const magnitude = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
    if (magnitude > 0) {
      direction.x = (direction.x / magnitude) * mag;
      direction.y = (direction.y / magnitude) * mag;
    }

    return {
      x: x + direction.x,
      y: y + direction.y,
    };
  }
}

interface ParticleTextEffectProps {
  text: string;
  className?: string;
}

export function ParticleTextEffect({ text, className }: ParticleTextEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const particlesRef = useRef<Particle[]>([]);
  const frameCountRef = useRef(0);

  const [isMobile, setIsMobile] = useState(false);
  const [themeKey, setThemeKey] = useState(0);
  useEffect(() => {
    let prevDark = document.documentElement.classList.contains("dark");
    const observer = new MutationObserver(() => {
      const nowDark = document.documentElement.classList.contains("dark");
      if (nowDark !== prevDark) {
        prevDark = nowDark;
        setThemeKey((k) => k + 1);
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const computedColor = getComputedStyle(canvas).color || "rgb(0,0,0)";
    const match = computedColor.match(/(\d+)/g);
    const color = match
      ? { r: Number(match[0]), g: Number(match[1]), b: Number(match[2]) }
      : { r: 0, g: 0, b: 0 };

    const pixelSteps = isMobile ? 10 : 6;
    const width = isMobile ? 720 : 1200;
    const height = isMobile && text.trim().includes(" ") ? 420 : 320;
    canvas.width = width;
    canvas.height = height;

    const lines =
      isMobile && text.trim().includes(" ")
        ? text.trim().split(/\s+/)
        : [text];

    particlesRef.current = [];

    const nextWord = () => {
      const offscreenCanvas = document.createElement("canvas");
      offscreenCanvas.width = width;
      offscreenCanvas.height = height;
      const offscreenCtx = offscreenCanvas.getContext("2d");
      if (!offscreenCtx) return;

      offscreenCtx.fillStyle = "white";
      let fontSize = Math.min(height * 0.34, isMobile ? 170 : 150);
      offscreenCtx.font = `bold ${fontSize}px Arial`;
      while (fontSize > 24) {
        const widths = lines.map((line) => offscreenCtx.measureText(line).width);
        const fitsWidth = widths.every((w) => w <= width * 0.95);
        const fitsHeight = fontSize * 1.05 * lines.length <= height * 0.96;
        if (fitsWidth && fitsHeight) break;
        fontSize -= 2;
        offscreenCtx.font = `bold ${fontSize}px Arial`;
      }
      offscreenCtx.textAlign = "center";
      offscreenCtx.textBaseline = "middle";
      lines.forEach((line, index) => {
        const y = height * ((index + 0.5) / lines.length);
        offscreenCtx.fillText(line, width / 2, y);
      });

      const imageData = offscreenCtx.getImageData(0, 0, width, height);
      const pixels = imageData.data;

      const particles = particlesRef.current;
      let particleIndex = 0;

      const coordsIndexes: number[] = [];
      for (let i = 0; i < pixels.length; i += pixelSteps * 4) {
        coordsIndexes.push(i);
      }

      for (let i = coordsIndexes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [coordsIndexes[i], coordsIndexes[j]] = [coordsIndexes[j], coordsIndexes[i]];
      }

      for (const coordIndex of coordsIndexes) {
        const alpha = pixels[coordIndex + 3];

        if (alpha > 0) {
          const x = (coordIndex / 4) % width;
          const y = Math.floor(coordIndex / 4 / width);

          let particle: Particle;
          if (particleIndex < particles.length) {
            particle = particles[particleIndex];
            particle.isKilled = false;
            particleIndex++;
          } else {
            particle = new Particle();
            const randomPos = {
              x: Math.random() * width,
              y: Math.random() * height,
            };
            particle.pos.x = randomPos.x;
            particle.pos.y = randomPos.y;
            particle.maxSpeed = Math.random() * 4 + 3;
            particle.maxForce = particle.maxSpeed * 0.05;
            particle.particleSize = Math.random() * 4 + 3;
            particles.push(particle);
          }

          particle.startColor = { ...color };
          particle.targetColor = { ...color };
          particle.colorWeight = 1;
          particle.target.x = x;
          particle.target.y = y;
        }
      }

      for (let i = particleIndex; i < particles.length; i++) {
        particles[i].kill(width, height);
      }
    };

    nextWord();

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.move();
        particle.draw(ctx);

        if (particle.isKilled) {
          if (
            particle.pos.x < 0 ||
            particle.pos.x > width ||
            particle.pos.y < 0 ||
            particle.pos.y > height
          ) {
            particles.splice(i, 1);
          }
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [text, isMobile, themeKey]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: "100%", height: "auto", maxWidth: "100%" }}
      aria-label={text}
    />
  );
}
