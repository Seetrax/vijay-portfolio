import { useEffect, useRef } from "react";
import "../styles/matrix-background.css";

const glyphs = "01アイウエオカキクケコサシスセソ<>/{}";

export default function MatrixBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let columns = [];
    let ripples = [];
    let frame;
    let lastFrame = 0;
    let lastPointer = 0;
    let previousPointer = null;
    const spacing = 20;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      columns = Array.from({ length: Math.ceil(width / spacing) }, () => ({
        offset: Math.random() * (height + 600),
        speed: 36 + Math.random() * 46,
        length: 10 + Math.floor(Math.random() * 20),
        active: Math.random() < 0.65,
        seed: Math.floor(Math.random() * glyphs.length),
      }));
    };

    const addRipple = (event) => {
      if (motion.matches || document.hidden) return;
      const now = performance.now();
      const click = event.type === "pointerdown";
      if (!click && (now - lastPointer < 180 || (previousPointer && Math.hypot(event.clientX - previousPointer.x, event.clientY - previousPointer.y) < 48))) return;
      lastPointer = now;
      previousPointer = { x: event.clientX, y: event.clientY };
      ripples.push({ ...previousPointer, born: now, click });
      if (ripples.length > 8) ripples.shift();
    };

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      if (now - lastFrame < 1000 / 60 - 1) return;
      lastFrame = now;
      context.clearRect(0, 0, width, height);
      context.font = "14px monospace";
      context.textAlign = "center";
      ripples = ripples.filter((ripple) => now - ripple.born < (ripple.click ? 2800 : 1600));

      columns.forEach((column, index) => {
        if (!column.active) return;
        const travel = column.offset + now * column.speed / 1000;
        const head = travel % (height + column.length * spacing);
        for (let row = 0; row < column.length; row++) {
          const y = head - row * spacing;
          if (y < -spacing || y > height + spacing) continue;
          const x = index * spacing + spacing / 2;
          let dx = 0;
          let dy = 0;
          let glow = 0;
          for (const ripple of ripples) {
            const age = (now - ripple.born) / 1000;
            const distance = Math.hypot(x - ripple.x, y - ripple.y);
            const duration = ripple.click ? 2.8 : 1.6;
            const band = (distance - age * (ripple.click ? 290 : 160)) / (ripple.click ? 65 : 80);
            const envelope = Math.exp(-band * band) * Math.pow(1 - age / duration, 2);
            const displacement = Math.sin(band * 2) * envelope * (ripple.click ? 22 : 3);
            dx += (x - ripple.x) / (distance || 1) * displacement;
            dy += (y - ripple.y) / (distance || 1) * displacement;
            glow += envelope * (ripple.click ? 1.4 : 0.15);
          }
          const trail = Math.pow(1 - row / column.length, 1.7);
          const alpha = Math.min(0.65, trail * 0.3 + glow * 0.3);
          context.fillStyle = row === 0
            ? `rgba(190, 255, 211, ${Math.min(0.75, 0.48 + glow * 0.2)})`
            : `rgba(35, 210, 100, ${alpha})`;
          const character = (column.seed * 7 + row * 13 + Math.floor(travel / spacing)) % glyphs.length;
          context.fillText(glyphs[character], x + dx, y + dy);
        }
      });

      // Clicks send three soft wavefronts across the character field.
      for (const ripple of ripples) {
        if (!ripple.click) continue;
        const age = (now - ripple.born) / 1000;
        const fade = Math.pow(Math.max(0, 1 - age / 2.8), 2);
        for (let ring = 0; ring < 3; ring++) {
          const elapsed = age - ring * 0.16;
          if (elapsed <= 0) continue;
          const radius = elapsed * 290;
          context.beginPath();
          context.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
          context.strokeStyle = `rgba(100, 230, 205, ${fade * (0.26 - ring * 0.06)})`;
          context.lineWidth = 1.5;
          context.stroke();
        }
        const halo = context.createRadialGradient(ripple.x, ripple.y, 0, ripple.x, ripple.y, 40 + age * 130);
        halo.addColorStop(0, `rgba(100, 230, 205, ${0.12 * fade})`);
        halo.addColorStop(1, "rgba(100, 230, 205, 0)");
        context.fillStyle = halo;
        context.fillRect(0, 0, width, height);
      }
    };

    const syncAnimation = () => {
      cancelAnimationFrame(frame);
      if (!motion.matches && !document.hidden) {
        frame = requestAnimationFrame(draw);
      } else {
        context.clearRect(0, 0, width, height);
      }
    };

    resize();
    syncAnimation();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", addRipple, { passive: true });
    window.addEventListener("pointerdown", addRipple, { passive: true });
    document.addEventListener("visibilitychange", syncAnimation);
    motion.addEventListener("change", syncAnimation);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", addRipple);
      window.removeEventListener("pointerdown", addRipple);
      document.removeEventListener("visibilitychange", syncAnimation);
      motion.removeEventListener("change", syncAnimation);
    };
  }, []);

  return <canvas ref={canvasRef} className="matrix-background" aria-hidden="true" />;
}
