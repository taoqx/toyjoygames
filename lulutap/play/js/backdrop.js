/**
 * Baby Tap Web Playable — Ambient Nursery Backdrop Canvas
 * Faithful HTML5 Canvas port of AmbientNurseryBackdrop in HomeScreen.kt
 */
window.AmbientBackdrop = (function () {
  var canvas = null;
  var ctx = null;
  var rafId = null;
  var running = false;
  var startTime = 0;
  var width = 0;
  var height = 0;

  function resize() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawFourPointStar(cx, cy, radius, rotationDeg, color) {
    var inner = radius * 0.38;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotationDeg * Math.PI) / 180);
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(inner * 0.4, -inner * 0.4, radius, 0);
    ctx.quadraticCurveTo(inner * 0.4, inner * 0.4, 0, radius);
    ctx.quadraticCurveTo(-inner * 0.4, inner * 0.4, -radius, 0);
    ctx.quadraticCurveTo(-inner * 0.4, -inner * 0.4, 0, -radius);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function drawSoftTriangle(cx, cy, radius, rotationDeg, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotationDeg * Math.PI) / 180);
    ctx.beginPath();
    for (var i = 0; i < 3; i++) {
      var angle = ((i * 120 - 90) * Math.PI) / 180;
      var x = radius * Math.cos(angle);
      var y = radius * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.lineWidth = 6;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawRoundPill(cx, cy, w, h, rotationDeg, color) {
    var r = h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotationDeg * Math.PI) / 180);
    ctx.beginPath();
    ctx.moveTo(-w / 2 + r, -h / 2);
    ctx.lineTo(w / 2 - r, -h / 2);
    ctx.arc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(-w / 2 + r, h / 2);
    ctx.arc(-w / 2 + r, 0, r, Math.PI / 2, (3 * Math.PI) / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function drawCircle(cx, cy, r, fill, stroke, lineWidth) {
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1, r), 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 3;
      ctx.stroke();
    }
  }

  function render(now) {
    if (!running || !ctx) return;
    var elapsed = now - startTime;
    var phase = ((elapsed % 14000) / 14000) * Math.PI * 2;
    var slowSpin = ((elapsed % 22000) / 22000) * 360;
    var pulse = 1.0 + Math.sin(((elapsed % 7600) / 7600) * Math.PI * 2) * 0.12;

    var w = width;
    var h = height;
    var baseUnit = Math.min(w, 560);

    ctx.clearRect(0, 0, w, h);

    // 1. Soft Ambient Pastel Glow Blobs
    drawCircle(
      w * 0.92 + Math.cos(phase) * 14,
      h * 0.08 + Math.sin(phase) * 12,
      baseUnit * 0.28 * pulse,
      "rgba(255, 244, 220, 0.72)"
    );
    drawCircle(
      w * 0.06 + Math.sin(phase) * 16,
      h * 0.24 + Math.cos(phase) * 14,
      baseUnit * 0.22,
      "rgba(234, 244, 252, 0.62)"
    );
    drawCircle(
      w * 0.95 - Math.sin(phase) * 12,
      h * 0.54 + Math.cos(phase) * 18,
      baseUnit * 0.20 * pulse,
      "rgba(255, 235, 242, 0.55)"
    );
    drawCircle(
      w * 0.10 + Math.cos(phase) * 14,
      h * 0.78 - Math.sin(phase) * 16,
      baseUnit * 0.26,
      "rgba(234, 245, 253, 0.62)"
    );

    // 2. Playful Drifting & Rotating Nursery Shapes
    drawFourPointStar(
      w * 0.12 + Math.sin(phase) * 12,
      h * 0.12 + Math.cos(phase) * 10,
      16 * pulse,
      slowSpin * 0.6,
      "rgba(248, 201, 103, 0.55)"
    );

    drawCircle(
      w * 0.88 + Math.cos(phase * 1.2) * 14,
      h * 0.20 + Math.sin(phase) * 12,
      18,
      null,
      "rgba(91, 167, 214, 0.28)",
      4
    );

    drawSoftTriangle(
      w * 0.07 + Math.cos(phase) * 10,
      h * 0.46 + Math.sin(phase * 1.1) * 16,
      14,
      -slowSpin * 0.8,
      "rgba(255, 134, 178, 0.28)"
    );

    drawRoundPill(
      w * 0.92 + Math.sin(phase * 0.9) * 10,
      h * 0.40 + Math.cos(phase) * 14,
      32,
      14,
      28 + Math.sin(phase) * 18,
      "rgba(92, 179, 237, 0.22)"
    );

    drawFourPointStar(
      w * 0.86 + Math.cos(phase) * 14,
      h * 0.72 - Math.sin(phase) * 12,
      14 * (2 - pulse),
      -slowSpin * 0.5,
      "rgba(91, 167, 214, 0.36)"
    );

    drawCircle(
      w * 0.14 - Math.sin(phase) * 12,
      h * 0.70 + Math.cos(phase) * 14,
      15,
      null,
      "rgba(214, 161, 60, 0.28)",
      3.5
    );

    // Tiny floating confetti sparkles
    drawCircle(
      w * 0.50 + Math.sin(phase) * 18,
      h * 0.06 + Math.cos(phase) * 6,
      4.5 * pulse,
      "rgba(92, 179, 237, 0.30)"
    );
    drawCircle(
      w * 0.72 - Math.cos(phase) * 12,
      h * 0.16 + Math.sin(phase) * 8,
      5,
      "rgba(104, 56, 168, 0.20)"
    );
    drawCircle(
      w * 0.30 + Math.cos(phase) * 14,
      h * 0.84 + Math.sin(phase) * 10,
      5.5 * (2 - pulse),
      "rgba(248, 201, 103, 0.50)"
    );

    rafId = requestAnimationFrame(render);
  }

  function start(canvasEl) {
    canvas = canvasEl;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
    if (!running) {
      running = true;
      startTime = performance.now();
      window.addEventListener("resize", resize);
      rafId = requestAnimationFrame(render);
    }
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener("resize", resize);
  }

  return {
    start: start,
    stop: stop
  };
})();
