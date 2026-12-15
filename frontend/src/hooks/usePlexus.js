import { useEffect } from "react";

export function usePlexusAnimation(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const rnd = (a, b) => a + (b - a) * Math.random();
    const NODE_COLORS  = ["#00d4ff", "#0066ff", "#3040ff", "#00aaff", "#60b8ff"];
    const PULSE_COLORS = ["#00ffff", "#00d4ff", "#ffffff", "#80eeff"];
    const FLARE_COLORS = ["rgba(0,200,255,", "rgba(100,160,255,", "rgba(180,220,255,"];
    const CONN_DIST = 170;
    const NUM_NODES = 65;

    /* build nodes */
    const nodes = Array.from({ length: NUM_NODES }, () => {
      const depth = rnd(0.2, 1.0);
      return {
        x: rnd(0, canvas.width),
        y: rnd(0, canvas.height),
        z: depth,
        vx: rnd(-0.2, 0.2) * (1 - depth * 0.5),
        vy: rnd(-0.14, 0.14) * (1 - depth * 0.5),
        r: rnd(1.5, 4.5) * depth,
        col: NODE_COLORS[Math.floor(Math.random() * NODE_COLORS.length)],
        phase: rnd(0, Math.PI * 2),
        bokeh: depth < 0.4,
      };
    });

    function makePulse() {
      for (let tries = 0; tries < 40; tries++) {
        const a = Math.floor(Math.random() * nodes.length);
        const b = Math.floor(Math.random() * nodes.length);
        if (a === b) continue;
        const dx = nodes[b].x - nodes[a].x;
        const dy = nodes[b].y - nodes[a].y;
        if (Math.sqrt(dx * dx + dy * dy) < CONN_DIST) {
          return {
            a, b,
            p: Math.random(),
            speed: rnd(0.003, 0.009),
            col: PULSE_COLORS[Math.floor(Math.random() * PULSE_COLORS.length)],
            size: rnd(2, 5),
          };
        }
      }
      return { a: 0, b: 1, p: 0, speed: 0.005, col: "#00d4ff", size: 3 };
    }

    const pulses = Array.from({ length: 20 }, makePulse);
    let flares = [];
    let edges  = [];
    let t = 0, frame = 0;
    let raf;

    function buildEdges() {
      edges = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < CONN_DIST) edges.push({ i, j, d });
        }
      }
    }

    function drawBg() {
      // Change from #020818 to #0A0A0F
      ctx.fillStyle = "#0A0A0F"; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      const g = ctx.createRadialGradient(
        canvas.width * 0.5, canvas.height * 0.4, 0,
        canvas.width * 0.5, canvas.height * 0.4, canvas.width * 0.65
      );
      // Adjusted the glow to be subtler for the darker background
      g.addColorStop(0, "rgba(20, 20, 35, 0.5)"); 
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function drawEdges() {
      for (const e of edges) {
        const ni = nodes[e.i], nj = nodes[e.j];
        const alpha = (1 - e.d / CONN_DIST) * 0.35 * Math.min(ni.z, nj.z);
        ctx.beginPath();
        ctx.moveTo(ni.x, ni.y);
        ctx.lineTo(nj.x, nj.y);
        ctx.strokeStyle = `rgba(0,160,255,${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.6 * Math.min(ni.z, nj.z);
        ctx.stroke();
      }
    }

    function drawNodes() {
      for (const n of nodes) {
        const glow = Math.sin(t * 0.04 + n.phase) * 0.3 + 0.7;

        if (n.bokeh) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * 3, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(0,140,255,0.04)";
          ctx.fill();
        }

        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 4);
        g.addColorStop(0, n.col + "bb");
        g.addColorStop(0.4, n.col + "44");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 4, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.globalAlpha = glow * n.z;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.bokeh ? "rgba(100,180,255,0.3)" : n.col;
        ctx.globalAlpha = n.bokeh ? 0.45 : n.z * glow;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    function drawPulses() {
      for (const pu of pulses) {
        const na = nodes[pu.a], nb = nodes[pu.b];
        const x = na.x + (nb.x - na.x) * pu.p;
        const y = na.y + (nb.y - na.y) * pu.p;
        const depth = (na.z + nb.z) * 0.5;

        const g = ctx.createRadialGradient(x, y, 0, x, y, pu.size * 6);
        g.addColorStop(0, pu.col + "ff");
        g.addColorStop(0.3, pu.col + "99");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath();
        ctx.arc(x, y, pu.size * 6, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.9 * depth;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(x, y, pu.size * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = depth;
        ctx.fill();
        ctx.globalAlpha = 1;

        pu.p += pu.speed;
        if (pu.p > 1) Object.assign(pu, makePulse());
      }
    }

    function drawFlares() {
      for (const f of flares) {
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, f.col + (f.life * 0.5).toFixed(3) + ")");
        g.addColorStop(0.5, f.col + (f.life * 0.1).toFixed(3) + ")");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();

        const angles = [0, Math.PI*0.5, Math.PI, Math.PI*1.5, Math.PI*0.25, Math.PI*0.75, Math.PI*1.25, Math.PI*1.75];
        for (const a of angles) {
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.lineTo(f.x + Math.cos(a) * f.r * 1.8 * f.life, f.y + Math.sin(a) * f.r * 1.8 * f.life);
          ctx.strokeStyle = f.col + (f.life * 0.15).toFixed(3) + ")";
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
        f.life -= f.decay;
      }
      flares = flares.filter((f) => f.life > 0);

      if (Math.random() < 0.018) {
        const n = nodes[Math.floor(Math.random() * nodes.length)];
        flares.push({
          x: n.x, y: n.y, life: 1,
          decay: rnd(0.012, 0.025),
          r: rnd(30, 100),
          col: FLARE_COLORS[Math.floor(Math.random() * FLARE_COLORS.length)],
        });
      }
    }

    function loop() {
      t++;
      frame++;

      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = canvas.width + 20;
        if (n.x > canvas.width + 20) n.x = -20;
        if (n.y < -20) n.y = canvas.height + 20;
        if (n.y > canvas.height + 20) n.y = -20;
      }

      if (frame % 3 === 0) buildEdges();

      drawBg();
      drawEdges();
      drawFlares();
      drawNodes();
      drawPulses();

      raf = requestAnimationFrame(loop);
    }

    buildEdges();
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [canvasRef]);
}
