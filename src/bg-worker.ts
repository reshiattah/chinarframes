let canvas: OffscreenCanvas;
let ctx: OffscreenCanvasRenderingContext2D;
let dpr = 1;
let W = 0;
let H = 0;
let time = 0;
let mx = 0.5, my = 0.5;

const LINES = 16;
const SEGMENTS = 24;
const LINE_GAP = 12;

self.onmessage = (e) => {
  if (e.data.type === 'init') {
    canvas = e.data.canvas;
    ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
    dpr = e.data.dpr;
    W = e.data.W;
    H = e.data.H;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    requestAnimationFrame(draw);
  } else if (e.data.type === 'resize') {
    W = e.data.W;
    H = e.data.H;
    dpr = e.data.dpr;
    if (canvas) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
  } else if (e.data.type === 'mouse') {
    mx = e.data.mx;
    my = e.data.my;
  }
};

function draw() {
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const centerX = W * 0.48;
  const centerY = H * 0.48;

  for (let i = 0; i < LINES; i++) {
    const spread = (i - LINES / 2) * LINE_GAP;
    const edgeDist = Math.abs(i - LINES / 2) / (LINES / 2);
    const alpha = 0.05 + (1 - edgeDist) * 0.3; 
    const g = Math.round(145 + (1 - edgeDist) * 30);
    const b = Math.round(20 + (1 - edgeDist) * 35);
    ctx.beginPath();
    ctx.strokeStyle = `rgba(212,${g},${b},${alpha})`;
    ctx.lineWidth = 0.7;

    for (let j = 0; j <= SEGMENTS; j++) {
      const s = j / SEGMENTS;
      const t = i / LINES;
      const twist = Math.sin(s * Math.PI * 2.5 + time * 0.4 + t * 1.2) * 120;
      const wave = Math.cos(s * Math.PI * 1.8 - time * 0.25) * 60;
      const depth = Math.sin(s * Math.PI * 3.0 + time * 0.3 + t * 0.8) * 0.5 + 0.5;
      const pinch = Math.sin(s * Math.PI);
      const mouseInf = Math.sin(s * Math.PI) * ((mx - 0.5) * 40) + (my - 0.5) * 8;
      const px = centerX + (s - 0.5) * W;
      const py = centerY + spread * (0.6 + depth * 0.6) + twist * pinch + wave * pinch * 0.4 + mouseInf;
      if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  for (let j = 0; j <= SEGMENTS; j += 5) {
    const s = j / SEGMENTS;
    const x = (s - 0.5) * W;
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(212,175,55,0.03)';
    ctx.lineWidth = 0.4;
    for (let i = 0; i < LINES; i++) {
      const spread = (i - LINES / 2) * LINE_GAP;
      const t = i / LINES;
      const twist = Math.sin(s * Math.PI * 2.5 + time * 0.4 + t * 1.2) * 120;
      const wave = Math.cos(s * Math.PI * 1.8 - time * 0.25) * 60;
      const depth = Math.sin(s * Math.PI * 3.0 + time * 0.3 + t * 0.8) * 0.5 + 0.5;
      const pinch = Math.sin(s * Math.PI);
      const mouseInf = Math.sin(s * Math.PI) * ((mx - 0.5) * 40) + (my - 0.5) * 8;
      const px = centerX + x;
      const py = centerY + spread * (0.6 + depth * 0.6) + twist * pinch + wave * pinch * 0.4 + mouseInf;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  time += 0.012;
  requestAnimationFrame(draw);
}
