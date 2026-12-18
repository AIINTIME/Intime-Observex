"use client";

import { useEffect, useRef } from "react";

/**
 * Natural size of /bg.png and the eyeball position inside it, in image pixels.
 * The image is drawn with `object-fit: contain`, so the same fit maths places the 3D pupil on top of it.
 */
const IMG_W = 1655;
const IMG_H = 950;
const PUPIL_X = 824;
const PUPIL_Y = 448;
const PUPIL_R = 108;

/** How far the pupil may slide, as a fraction of its radius, and how quickly it eases toward the cursor. */
const MAX_TRAVEL = 0.12;
const EASE = 9;


/** A pitch-black, non-reflective pupil laid over the photo of the eye. It nudges toward the cursor. Decorative only. */
export function EyePupil3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
      } catch {
        return; // No WebGL: the flat image still shows.
      }
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();

      // Orthographic camera in CSS pixels, so the sphere lines up with the image exactly.
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000);
      camera.position.z = 1000;

      // A flat, unlit, pure-black disc laid over the photo's own pupil. No lights and no specular, so nothing reflects off it,
      // and it hides the glare painted on the photo's pupil. The blue iris underneath is the photo itself.
      const geometry = new THREE.CircleGeometry(1, 128);
      const material = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
      const pupil = new THREE.Mesh(geometry, material);
      scene.add(pupil);

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let width = 1;
      let height = 1;
      let scale = 1; // image px -> CSS px
      let cx = 0; // pupil centre in canvas-centred CSS px (y up)
      let cy = 0;
      let radius = PUPIL_R;

      const layout = () => {
        const rect = host.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        scale = Math.min(width / IMG_W, height / IMG_H); // object-contain
        const ox = (width - IMG_W * scale) / 2;
        const oy = (height - IMG_H * scale) / 2;
        cx = ox + PUPIL_X * scale - width / 2;
        cy = height / 2 - (oy + PUPIL_Y * scale);
        radius = PUPIL_R * scale;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        camera.left = -width / 2;
        camera.right = width / 2;
        camera.top = height / 2;
        camera.bottom = -height / 2;
        camera.updateProjectionMatrix();
        pupil.scale.setScalar(radius);
      };
      layout();

      // Pointer target in canvas-centred CSS px (y up). null = no pointer yet.
      let pointer: { x: number; y: number } | null = null;
      const onMove = (event: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        pointer = { x: event.clientX - rect.left - width / 2, y: height / 2 - (event.clientY - rect.top) };
      };
      const onLeave = () => {
        pointer = null;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);

      const resizeObserver = new ResizeObserver(() => {
        layout();
        if (reduceMotion) frame(performance.now());
      });
      resizeObserver.observe(host);

      let offX = 0;
      let offY = 0;
      let last = performance.now();
      let raf = 0;
      let visible = true;

      const frame = (now: number) => {
        raf = 0;
        if (disposed) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const t = now / 1000;

        // Aim: toward the cursor, or a slow idle wander when there is none (touch, or cursor left).
        let tx = 0;
        let ty = 0;
        if (!reduceMotion) {
          if (pointer) {
            const dx = pointer.x - cx;
            const dy = pointer.y - cy;
            const dist = Math.hypot(dx, dy) || 1;
            const reach = Math.tanh(dist / (Math.max(width, height) * 0.35));
            tx = (dx / dist) * reach;
            ty = (dy / dist) * reach;
          } else {
            tx = Math.sin(t * 0.55) * 0.45;
            ty = Math.sin(t * 0.8 + 1.3) * 0.25;
          }
        }
        const k = 1 - Math.exp(-EASE * dt);
        offX += (tx * radius * MAX_TRAVEL - offX) * k;
        offY += (ty * radius * MAX_TRAVEL - offY) * k;

        pupil.position.set(cx + offX, cy + offY, 0);

        renderer.render(scene, camera);
        schedule();
      };
      const schedule = () => {
        if (!raf && !disposed && visible && !document.hidden && !reduceMotion) raf = requestAnimationFrame(frame);
      };

      // Static draw (also the only draw when motion is reduced), then animate while on screen.
      frame(performance.now());
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry) return;
        visible = entry.isIntersecting;
        if (visible) {
          last = performance.now();
          schedule();
        }
      });
      observer.observe(host);
      const onVisibility = () => {
        if (!document.hidden) {
          last = performance.now();
          schedule();
        }
      };
      document.addEventListener("visibilitychange", onVisibility);

      cleanup = () => {
        if (raf) cancelAnimationFrame(raf);
        observer.disconnect();
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        document.removeEventListener("visibilitychange", onVisibility);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
      if (disposed) cleanup();
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full [clip-path:var(--clip-left)]" aria-hidden="true" />;
}
