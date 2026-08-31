"use client";

import { useEffect, useRef } from "react";

/**
 * Lightweight, dependency-free 3D scene.
 * Renders a rotating sphere of connected "tech nodes" using real
 * rotation-matrix + perspective-projection math on a 2D canvas.
 * Auto-rotates, reacts to pointer movement, and is DPR/resize aware.
 */
export default function Hero3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ACCENT = "#F5A623";
    const COOL = "#5EEAD4";

    let w = 0, h = 0, dpr = 1;
    let cx = 0, cy = 0;

    // Build points on a sphere (Fibonacci sphere for even spread).
    const N = 90;
    const R = 150;
    const points = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = Math.PI * (3 - Math.sqrt(5)) * i;
      points.push({
        x: Math.cos(theta) * radius * R,
        y: y * R,
        z: Math.sin(theta) * radius * R,
        hot: i % 7 === 0, // a few accent-colored nodes
      });
    }

    // Precompute nearest-neighbour links so the sphere reads as a network.
    const links = [];
    for (let i = 0; i < N; i++) {
      const dists = [];
      for (let j = 0; j < N; j++) {
        if (i === j) continue;
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const dz = points[i].z - points[j].z;
        dists.push({ j, d: dx * dx + dy * dy + dz * dz });
      }
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < 2; k++) {
        const j = dists[k].j;
        if (j > i) links.push([i, j]);
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      cx = w / 2;
      cy = h / 2;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // Pointer-driven target rotation.
    let targetRX = 0.35, targetRY = 0;
    let rx = 0.35, ry = 0;
    let autoY = 0;

    function onMove(e) {
      const rect = canvas.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      targetRY = px * 1.4;
      targetRX = 0.35 + py * 1.1;
    }
    window.addEventListener("pointermove", onMove);

    const FOCAL = 420;
    let raf;

    function frame() {
      autoY += reduceMotion ? 0 : 0.0025;
      // Ease toward pointer target.
      rx += (targetRX - rx) * 0.06;
      ry += (targetRY + autoY - ry) * 0.06;

      const sinX = Math.sin(rx), cosX = Math.cos(rx);
      const sinY = Math.sin(ry), cosY = Math.cos(ry);

      ctx.clearRect(0, 0, w, h);

      // Project all points.
      const proj = new Array(N);
      for (let i = 0; i < N; i++) {
        const p = points[i];
        // rotate Y
        let x = p.x * cosY - p.z * sinY;
        let z = p.x * sinY + p.z * cosY;
        // rotate X
        let y = p.y * cosX - z * sinX;
        z = p.y * sinX + z * cosX;
        const scale = FOCAL / (FOCAL + z);
        proj[i] = {
          sx: cx + x * scale,
          sy: cy + y * scale,
          scale,
          z,
        };
      }

      // Draw links (behind nodes), depth-faded.
      for (let l = 0; l < links.length; l++) {
        const a = proj[links[l][0]];
        const b = proj[links[l][1]];
        const depth = (a.z + b.z) / 2;
        const alpha = Math.max(0, Math.min(0.5, 0.35 - depth / 900));
        ctx.strokeStyle = `rgba(94,234,212,${alpha})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // Draw nodes, painter's algorithm (far first).
      const order = proj
        .map((p, i) => ({ i, z: p.z }))
        .sort((a, b) => b.z - a.z);
      for (let o = 0; o < order.length; o++) {
        const i = order[o].i;
        const p = proj[i];
        const depth = (p.z + R) / (2 * R); // 0 far .. 1 near
        const rad = 1.1 + p.scale * 1.8;
        const glow = 0.25 + depth * 0.75;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
        if (points[i].hot) {
          ctx.fillStyle = `rgba(245,166,35,${glow})`;
          ctx.shadowColor = ACCENT;
          ctx.shadowBlur = 10 * depth;
        } else {
          ctx.fillStyle = `rgba(231,236,245,${0.15 + depth * 0.55})`;
          ctx.shadowColor = COOL;
          ctx.shadowBlur = 6 * depth;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      raf = requestAnimationFrame(frame);
    }

    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
