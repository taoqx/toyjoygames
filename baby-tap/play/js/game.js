/**
 * Baby Tap Web Playable — Interactive Sensory Play Engine
 * Faithful canvas implementation of GameScreen.kt + InteractiveToyPage.kt + ParticleEffects.kt
 * Supports multi-touch, finger trails, auto-drifting vertical toy carousel,
 * swipe / wheel / keyboard scrolling, spring-bouncy toys, parallax decorations & macaron particles.
 */
window.BabyTapGame = (function () {
  var CFG = window.BABY_TAP_CONFIG;
  var Sound = window.BabySoundManager;

  var canvas = null;
  var ctx = null;
  var width = 0;
  var height = 0;
  var dpr = 1;

  var running = false;
  var paused = false;
  var rafId = null;
  var lastFrameTime = 0;
  var startTime = 0;

  // Shuffled session toy pool
  var toyUrls = [];
  var imageCache = {}; // url -> HTMLImageElement

  // Continuous vertical page scroll state
  var scrollPos = 0;
  var scrollVelocity = 0;
  var AUTO_SCROLL_SPEED = 0.21; // ~4.7s per toy page (calm, gentle drift)

  // Per-page spring physics (keyed by integer pageIndex)
  var pageSprings = {};

  // Active pointers for multi-touch & swipe
  var activePointers = {};
  var primaryDragPointerId = null;
  var isUserDragging = false;

  // Particles & gentle ripple rings
  var particles = [];
  var ripples = [];

  // Callback when user interacts for the first time (hides hint)
  var onFirstInteractCb = null;
  var hasInteracted = false;

  // Shape types matching ParticleEffects.kt ToddlerParticleShapes
  var SHAPE_TYPES = ["star", "heart", "circle", "flower", "square", "pentagon"];

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function hexToRgba(hex, alpha) {
    var c = hex.replace("#", "");
    var r = parseInt(c.substring(0, 2), 16);
    var g = parseInt(c.substring(2, 4), 16);
    var b = parseInt(c.substring(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
  }

  function preloadImages(urls) {
    urls.forEach(function (url) {
      if (!imageCache[url]) {
        var img = new Image();
        img.decoding = "async";
        img.src = url;
        imageCache[url] = img;
      }
    });
  }

  function getToyUrlForPage(pageIndex) {
    if (!toyUrls.length) return "";
    var idx = ((pageIndex % toyUrls.length) + toyUrls.length) % toyUrls.length;
    return toyUrls[idx];
  }

  function getSpring(pageIndex) {
    if (!pageSprings[pageIndex]) {
      pageSprings[pageIndex] = {
        scale: 1,
        scaleVel: 0,
        wiggle: 0,
        wiggleVel: 0
      };
    }
    return pageSprings[pageIndex];
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // --- Particle Creation (ParticleEffects.kt) ---
  function spawnParticle(x, y, playSound, opts) {
    var options = opts || {};
    var minDim = Math.min(width, height);
    var scaleFactor = Math.max(0.75, Math.min(1.25, minDim / 420));
    var size = (options.size || (46 + Math.random() * 28)) * scaleFactor;
    particles.push({
      x: x,
      y: y,
      vx: options.vx || (Math.random() - 0.5) * 28,
      vy: options.vy || (-36 - Math.random() * 28),
      color: CFG.BABY_COLORS[Math.floor(Math.random() * CFG.BABY_COLORS.length)],
      shape: options.shape || SHAPE_TYPES[Math.floor(Math.random() * SHAPE_TYPES.length)],
      size: size,
      rotDir: options.rotDir !== undefined ? options.rotDir : (Math.random() > 0.5 ? 1 : -1),
      createdAt: performance.now(),
      lifeSpan: 820
    });
    if (particles.length > 90) {
      particles.splice(0, particles.length - 90);
    }
    if (playSound) {
      Sound.playRandom();
    }
  }

  function spawnRipple(x, y) {
    ripples.push({
      x: x,
      y: y,
      createdAt: performance.now(),
      lifeSpan: 650,
      maxRadius: Math.min(width, height) * 0.22
    });
    if (ripples.length > 20) ripples.shift();
  }

  function spawnJoyfulBurst(cx, cy) {
    var minDim = Math.min(width, height);
    var distBase = Math.min(130, Math.max(68, minDim * 0.22));
    for (var i = 0; i < 5; i++) {
      var angle = (Math.PI * 2 * i) / 5 + (Math.random() - 0.5) * 0.45;
      var dist = distBase * (0.78 + Math.random() * 0.36);
      spawnParticle(
        cx + Math.cos(angle) * dist * 0.42,
        cy + Math.sin(angle) * dist * 0.42,
        false,
        {
          shape: i % 2 === 0 ? "star" : "heart",
          size: 38 + Math.random() * 20,
          rotDir: i % 2 === 0 ? 1 : -1,
          vx: Math.cos(angle) * 115,
          vy: Math.sin(angle) * 115 - 24
        }
      );
    }
  }

  // --- Hit Testing & Toy Bounce ---
  function triggerTapAt(x, y) {
    if (paused) return;
    if (!hasInteracted) {
      hasInteracted = true;
      if (typeof onFirstInteractCb === "function") {
        onFirstInteractCb();
      }
    }

    spawnParticle(x, y, true);
    spawnRipple(x, y);

    // Check against visible pages to see if tap hit a centered toy
    var centerPage = Math.round(scrollPos);
    var minDim = Math.min(width, height);
    var hitRadius = Math.min(200, Math.max(125, minDim * 0.34));

    for (var p = centerPage - 1; p <= centerPage + 1; p++) {
      var pageOffset = scrollPos - p; // 0 when page p is centered
      var toyX = width * 0.5 - pageOffset * width * 0.55;
      var toyY = height * 0.5 + pageOffset * height * 0.5;
      var dist = Math.hypot(x - toyX, y - toyY);
      if (dist <= hitRadius) {
        var sp = getSpring(p);
        sp.scale = 1.26;
        sp.scaleVel = 1.4;
        sp.wiggle = (Math.random() > 0.5 ? 1 : -1) * 14;
        sp.wiggleVel = 0;
        spawnJoyfulBurst(x, y);
        break;
      }
    }
  }

  // --- Pointer / Wheel / Keyboard Input ---
  function handlePointerDown(e) {
    if (!running || paused) return;
    e.preventDefault();
    Sound.unlock();

    var rect = canvas.getBoundingClientRect();
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;

    activePointers[e.pointerId] = {
      x: x,
      y: y,
      lastTrailX: x,
      lastTrailY: y,
      lastMoveY: y
    };

    if (primaryDragPointerId === null) {
      primaryDragPointerId = e.pointerId;
      isUserDragging = true;
      scrollVelocity = 0;
    }

    triggerTapAt(x, y);
  }

  function handlePointerMove(e) {
    if (!running || paused) return;
    var pt = activePointers[e.pointerId];
    if (!pt) return;
    e.preventDefault();

    var rect = canvas.getBoundingClientRect();
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;

    // Gentle vertical carousel scroll on drag
    if (e.pointerId === primaryDragPointerId && height > 0) {
      var dy = y - pt.lastMoveY;
      pt.lastMoveY = y;
      // Dragging finger upward advances to next toy smoothly
      var pageDelta = -dy / (height * 0.85);
      scrollPos += pageDelta;
      scrollVelocity = pageDelta * 36;
    }

    // Spawn trail particle every 75px dragged (matching InteractiveToyPage.kt 80f)
    var dist = Math.hypot(x - pt.lastTrailX, y - pt.lastTrailY);
    if (dist > 75) {
      spawnParticle(x, y, true);
      pt.lastTrailX = x;
      pt.lastTrailY = y;
    }

    pt.x = x;
    pt.y = y;
  }

  function handlePointerUp(e) {
    delete activePointers[e.pointerId];
    if (e.pointerId === primaryDragPointerId) {
      primaryDragPointerId = null;
      var remainingIds = Object.keys(activePointers);
      if (remainingIds.length > 0) {
        primaryDragPointerId = Number(remainingIds[0]);
      } else {
        isUserDragging = false;
      }
    }
  }

  function handleWheel(e) {
    if (!running || paused) return;
    e.preventDefault();
    var delta = Math.max(-120, Math.min(120, e.deltaY));
    scrollVelocity += (delta / 360) * 1.4;
  }

  function handleKeyDown(e) {
    if (!running || paused) return;
    if (e.key === "ArrowDown" || e.key === " " || e.key === "PageDown") {
      e.preventDefault();
      scrollVelocity = 2.6;
      if (e.key === " ") {
        triggerTapAt(width * 0.5, height * 0.5);
      }
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      scrollVelocity = -2.6;
    }
  }

  // --- Background Pastel Gradient Renderer (GameScreen.kt 6 gradient types) ---
  function drawPageBackground(pageIndex, topY, pageHeight) {
    var colors = CFG.BACKGROUND_COLORS;
    var colorSize = colors.length;
    var idx = ((pageIndex % colorSize) + colorSize) % colorSize;
    var baseColor = colors[idx];
    var gradType = ((pageIndex % 6) + 6) % 6;
    var secondIdx = (((pageIndex * 7 + 3) % colorSize) + colorSize) % colorSize;
    var secondColor = colors[secondIdx];

    var grad;
    if (gradType === 0) {
      grad = ctx.createLinearGradient(0, topY, 0, topY + pageHeight);
      grad.addColorStop(0, hexToRgba(baseColor, 0.96));
      grad.addColorStop(0.55, hexToRgba(baseColor, 0.72));
      grad.addColorStop(1, hexToRgba(baseColor, 0.52));
    } else if (gradType === 1) {
      grad = ctx.createLinearGradient(0, topY, width, topY);
      grad.addColorStop(0, hexToRgba(baseColor, 0.92));
      grad.addColorStop(1, "rgba(255, 255, 255, 0.35)");
    } else if (gradType === 2) {
      var cx = width * 0.5;
      var cy = topY + pageHeight * 0.5;
      grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(width, pageHeight) * 0.85);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.32)");
      grad.addColorStop(1, baseColor);
    } else if (gradType === 3) {
      grad = ctx.createLinearGradient(0, topY, width, topY + pageHeight);
      grad.addColorStop(0, baseColor);
      grad.addColorStop(1, hexToRgba(secondColor, 0.85));
    } else if (gradType === 4) {
      grad = ctx.createLinearGradient(0, topY, 0, topY + pageHeight);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.38)");
      grad.addColorStop(0.48, hexToRgba(baseColor, 0.92));
      grad.addColorStop(1, hexToRgba(baseColor, 0.62));
    } else {
      grad = ctx.createLinearGradient(0, topY, width, topY + pageHeight);
      grad.addColorStop(0, hexToRgba(baseColor, 0.88));
      grad.addColorStop(0.5, "#FFF8F0");
      grad.addColorStop(1, hexToRgba(baseColor, 0.62));
    }

    // Warm nursery cream base under transparent gradient stops
    ctx.fillStyle = "#FCF9F4";
    ctx.fillRect(0, topY, width, pageHeight + 2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, topY, width, pageHeight + 2);
  }

  // --- Soft Animated Corner Nursery Decorations (Zero-Dependency Lottie Replacement) ---
  function drawCornerDecoration(typeIdx, cx, cy, size, elapsed, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.72;
    ctx.translate(cx, cy);

    var bob = Math.sin(elapsed * 0.002 + typeIdx) * 8;
    var pulse = 1 + Math.sin(elapsed * 0.0028 + typeIdx * 1.3) * 0.08;
    ctx.translate(0, bob);
    ctx.scale(pulse, pulse);

    var kind = ((typeIdx % 6) + 6) % 6;

    if (kind === 0) {
      // Fluffy Cloud
      ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
      var r = size * 0.24;
      ctx.beginPath();
      ctx.arc(-r * 0.9, r * 0.2, r * 0.82, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.15, r * 1.05, 0, Math.PI * 2);
      ctx.arc(r * 0.95, r * 0.2, r * 0.78, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 1) {
      // Twinkling Star Cluster
      ctx.rotate(Math.sin(elapsed * 0.0014) * 0.2);
      drawStarPath(ctx, 0, 0, 5, size * 0.34, size * 0.17);
      ctx.fillStyle = "rgba(255, 245, 185, 0.9)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 3;
      ctx.stroke();

      drawStarPath(ctx, size * 0.32, -size * 0.22, 4, size * 0.14, size * 0.05);
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.fill();
    } else if (kind === 2) {
      // Pastel Bubbles Trio
      var bubbles = [
        { x: -size * 0.18, y: size * 0.08, r: size * 0.22 },
        { x: size * 0.18, y: -size * 0.14, r: size * 0.16 },
        { x: size * 0.12, y: size * 0.22, r: size * 0.11 }
      ];
      bubbles.forEach(function (b) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Gloss dot
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.fill();
      });
    } else if (kind === 3) {
      // Pastel Rainbow Arc
      var arcColors = [
        "rgba(255, 155, 175, 0.75)",
        "rgba(255, 214, 138, 0.75)",
        "rgba(155, 232, 200, 0.75)",
        "rgba(145, 206, 255, 0.75)"
      ];
      arcColors.forEach(function (col, idx) {
        ctx.beginPath();
        ctx.arc(0, size * 0.18, size * (0.42 - idx * 0.075), Math.PI, 0, false);
        ctx.strokeStyle = col;
        ctx.lineWidth = size * 0.068;
        ctx.lineCap = "round";
        ctx.stroke();
      });
    } else if (kind === 4) {
      // Soft Crescent Moon
      ctx.rotate(-0.35 + Math.sin(elapsed * 0.0016) * 0.12);
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.3, 0.35 * Math.PI, 1.65 * Math.PI, false);
      ctx.arc(size * 0.14, 0, size * 0.23, 1.55 * Math.PI, 0.45 * Math.PI, true);
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 248, 204, 0.9)";
      ctx.fill();
    } else {
      // Gentle Floating Musical Note & Sparkle
      ctx.rotate(Math.sin(elapsed * 0.0022) * 0.14);
      ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = size * 0.06;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.ellipse(-size * 0.1, size * 0.16, size * 0.13, size * 0.1, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, size * 0.14);
      ctx.lineTo(0, -size * 0.22);
      ctx.quadraticCurveTo(size * 0.2, -size * 0.16, size * 0.16, -size * 0.02);
      ctx.stroke();
    }

    ctx.restore();
  }

  // --- Particle Shape Drawing Helpers ---
  function drawStarPath(c, cx, cy, points, outerR, innerR) {
    c.beginPath();
    var total = points * 2;
    var step = Math.PI / points;
    for (var i = 0; i < total; i++) {
      var r = i % 2 === 0 ? outerR : innerR;
      var angle = -Math.PI / 2 + i * step;
      var px = cx + Math.cos(angle) * r;
      var py = cy + Math.sin(angle) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
  }

  function drawHeartPath(c, size) {
    var w = size;
    var h = size;
    c.beginPath();
    c.moveTo(0, h * 0.38);
    c.bezierCurveTo(-w * 0.4, h * 0.12, -w * 0.55, -h * 0.24, -w * 0.25, -h * 0.38);
    c.bezierCurveTo(-w * 0.08, -h * 0.46, 0, -h * 0.28, 0, -h * 0.22);
    c.bezierCurveTo(0, -h * 0.28, w * 0.08, -h * 0.46, w * 0.25, -h * 0.38);
    c.bezierCurveTo(w * 0.55, -h * 0.24, w * 0.4, h * 0.12, 0, h * 0.38);
    c.closePath();
  }

  function drawPolygonPath(c, sides, radius) {
    c.beginPath();
    for (var i = 0; i < sides; i++) {
      var angle = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
      var px = Math.cos(angle) * radius;
      var py = Math.sin(angle) * radius;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
  }

  function drawRoundedSquarePath(c, size, r) {
    var half = size / 2;
    c.beginPath();
    c.moveTo(-half + r, -half);
    c.lineTo(half - r, -half);
    c.quadraticCurveTo(half, -half, half, -half + r);
    c.lineTo(half, half - r);
    c.quadraticCurveTo(half, half, half - r, half);
    c.lineTo(-half + r, half);
    c.quadraticCurveTo(-half, half, -half, half - r);
    c.lineTo(-half, -half + r);
    c.quadraticCurveTo(-half, -half, -half + r, -half);
    c.closePath();
  }

  function drawParticlesAndRipples(now) {
    // 1. Soft expanding tap ripples
    for (var rIdx = ripples.length - 1; rIdx >= 0; rIdx--) {
      var rp = ripples[rIdx];
      var age = now - rp.createdAt;
      if (age >= rp.lifeSpan) {
        ripples.splice(rIdx, 1);
        continue;
      }
      var p = age / rp.lifeSpan;
      var easeOut = 1 - Math.pow(1 - p, 3);
      ctx.save();
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, 18 + easeOut * rp.maxRadius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, " + ((1 - p) * 0.65).toFixed(3) + ")";
      ctx.lineWidth = Math.max(1.5, 4.5 * (1 - p));
      ctx.stroke();
      ctx.restore();
    }

    // 2. Macaron candy particles
    for (var i = particles.length - 1; i >= 0; i--) {
      var pt = particles[i];
      var pAge = now - pt.createdAt;
      if (pAge >= pt.lifeSpan) {
        particles.splice(i, 1);
        continue;
      }
      var progress = pAge / pt.lifeSpan;
      var scale =
        progress < 0.25
          ? (progress / 0.25) * 1.38
          : ((1 - progress) / 0.75) * 1.38;
      var px = pt.x + pt.vx * (pAge / 1000);
      var py = pt.y + pt.vy * (pAge / 1000);
      var rot = progress * Math.PI * pt.rotDir;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.globalAlpha = Math.max(0, 1 - progress);

      var r = pt.size * 0.5;
      if (pt.shape === "star") {
        drawStarPath(ctx, 0, 0, 5, r, r * 0.52);
      } else if (pt.shape === "flower") {
        drawStarPath(ctx, 0, 0, 6, r, r * 0.62);
      } else if (pt.shape === "heart") {
        drawHeartPath(ctx, pt.size);
      } else if (pt.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      } else if (pt.shape === "square") {
        drawRoundedSquarePath(ctx, pt.size * 0.82, pt.size * 0.22);
      } else {
        drawPolygonPath(ctx, 5, r * 0.92);
      }

      ctx.fillStyle = pt.color;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- Main Render Loop ---
  function render(now) {
    if (!running || !ctx) return;
    var dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    var elapsed = now - startTime;

    // 1. Update scroll position
    if (!paused) {
      if (!isUserDragging) {
        if (Math.abs(scrollVelocity) > 0.04) {
          scrollPos += scrollVelocity * dt;
          scrollVelocity *= Math.pow(0.08, dt);
        } else {
          scrollVelocity = 0;
          scrollPos += AUTO_SCROLL_SPEED * dt;
        }
      }
    }

    // 2. Update spring animations (high-bouncy feel matching InteractiveToyPage.kt)
    Object.keys(pageSprings).forEach(function (k) {
      var sp = pageSprings[k];
      // Scale spring -> target 1.0
      var sForce = (1.0 - sp.scale) * 145;
      sp.scaleVel = (sp.scaleVel + sForce * dt) * Math.pow(0.025, dt);
      sp.scale += sp.scaleVel * dt;

      // Wiggle spring -> target 0.0
      var wForce = (0 - sp.wiggle) * 180;
      sp.wiggleVel = (sp.wiggleVel + wForce * dt) * Math.pow(0.02, dt);
      sp.wiggle += sp.wiggleVel * dt;

      if (
        Math.abs(sp.scale - 1) < 0.001 &&
        Math.abs(sp.scaleVel) < 0.001 &&
        Math.abs(sp.wiggle) < 0.02 &&
        Math.abs(sp.wiggleVel) < 0.02
      ) {
        delete pageSprings[k];
      }
    });

    // 3. Draw visible pages (backgrounds first so seam transitions are spotless)
    var basePage = Math.floor(scrollPos);
    var frac = scrollPos - basePage; // 0..1

    for (var offsetIdx = -1; offsetIdx <= 1; offsetIdx++) {
      var pIdx = basePage + offsetIdx;
      var pageTop = (offsetIdx - frac) * height;
      if (pageTop + height < -4 || pageTop > height + 4) continue;
      drawPageBackground(pIdx, pageTop, height);
    }

    // 4. Draw toys & parallax decorations on visible pages
    var minDim = Math.min(width, height);
    var toySize = Math.min(340, Math.max(190, minDim * 0.56));
    var haloRadius = toySize * 0.56;
    var decoSize = Math.min(140, Math.max(78, minDim * 0.22));

    var idleFloatY = Math.sin(elapsed * 0.0016) * 10;
    var idleSwayDeg = Math.sin(elapsed * 0.0013) * 3.5;

    for (var o = -1; o <= 1; o++) {
      var pageIndex = basePage + o;
      var pageOffset = scrollPos - pageIndex; // 0 when page is centered
      var absOffset = Math.abs(pageOffset);
      if (absOffset > 1.25) continue;

      var sp = pageSprings[pageIndex] || { scale: 1, wiggle: 0 };
      var pageAlpha = Math.max(0, Math.min(1, 1 - absOffset * 0.6));

      // Corner parallax decorations (top-left & bottom-right)
      var decoAlpha = Math.max(0, 1 - absOffset);
      var decoScale = Math.max(0.25, 1 - absOffset * 0.5);
      drawCornerDecoration(
        pageIndex,
        width * 0.18,
        height * 0.19 + pageOffset * height * 0.42,
        decoSize * decoScale,
        elapsed,
        decoAlpha
      );
      drawCornerDecoration(
        pageIndex + 3,
        width * 0.82,
        height * 0.80 + pageOffset * height * 0.52,
        decoSize * decoScale,
        elapsed + 900,
        decoAlpha
      );

      // Soft Cloud Glow Halo behind toy
      var haloX = width * 0.5;
      var haloY = height * 0.5 + pageOffset * height * 0.4 + idleFloatY * 0.5;
      var haloScale = Math.max(0.2, (1 - absOffset * 0.5) * (0.94 + (sp.scale - 1) * 0.6));
      var haloAlpha = Math.max(0, Math.min(1, 1 - absOffset * 0.7));

      ctx.save();
      ctx.globalAlpha = haloAlpha;
      var rad = haloRadius * haloScale;
      var hGrad = ctx.createRadialGradient(haloX, haloY, 0, haloX, haloY, rad);
      hGrad.addColorStop(0, "rgba(255, 255, 255, 0.56)");
      hGrad.addColorStop(0.65, "rgba(255, 255, 255, 0.22)");
      hGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(haloX, haloY, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Centered Toy Artwork with parallax, cradle float, and tap spring bounce
      var url = getToyUrlForPage(pageIndex);
      var img = imageCache[url];
      if (img && img.complete && img.naturalWidth > 0) {
        var toyX = width * 0.5 - pageOffset * width * 0.55;
        var toyY = height * 0.5 + pageOffset * height * 0.5 + idleFloatY;
        var toyScale = Math.max(0.3, (1 - absOffset * 0.5) * sp.scale);
        var rotDeg = -pageOffset * 36 + idleSwayDeg + sp.wiggle;

        // Aspect-fit inside toySize square
        var aspect = img.naturalWidth / img.naturalHeight;
        var drawW = aspect >= 1 ? toySize : toySize * aspect;
        var drawH = aspect >= 1 ? toySize / aspect : toySize;

        ctx.save();
        ctx.globalAlpha = pageAlpha;
        ctx.translate(toyX, toyY);
        ctx.rotate((rotDeg * Math.PI) / 180);
        ctx.scale(toyScale, toyScale);
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      }
    }

    // 5. Draw sensory tap ripples & macaron particles on top
    drawParticlesAndRipples(now);

    rafId = requestAnimationFrame(render);
  }

  function start(canvasEl, selectedToyUrls, onFirstInteract) {
    stop();
    canvas = canvasEl;
    if (!canvas) return;
    ctx = canvas.getContext("2d");

    toyUrls = shuffleArray(selectedToyUrls || []);
    preloadImages(toyUrls);

    scrollPos = 0;
    scrollVelocity = 0;
    pageSprings = {};
    activePointers = {};
    primaryDragPointerId = null;
    isUserDragging = false;
    particles = [];
    ripples = [];
    hasInteracted = false;
    onFirstInteractCb = onFirstInteract || null;
    paused = false;

    resize();
    running = true;
    startTime = performance.now();
    lastFrameTime = startTime;

    window.addEventListener("resize", resize);
    window.addEventListener("keydown", handleKeyDown);
    canvas.addEventListener("pointerdown", handlePointerDown, { passive: false });
    window.addEventListener("pointermove", handlePointerMove, { passive: false });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    canvas.addEventListener("wheel", handleWheel, { passive: false });

    rafId = requestAnimationFrame(render);
  }

  function pause() {
    paused = true;
    isUserDragging = false;
    primaryDragPointerId = null;
    activePointers = {};
  }

  function stop() {
    running = false;
    paused = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener("resize", resize);
    window.removeEventListener("keydown", handleKeyDown);
    if (canvas) {
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("wheel", handleWheel);
    }
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("pointercancel", handlePointerUp);
  }

  return {
    start: start,
    pause: pause,
    stop: stop
  };
})();
