/* ============================================================
   Hubcreate — Snake (Face 2 game).
   Faithful port of the verified "Snake" space: 21x21 board,
   apple +10 with progressive speed-up, golden apple +50 that
   vanishes fast, three speeds, session best, star rating.
   Site adaptations (js/quiz.js pattern): static strings come
   from js/tobias-lang.js (f2.snake.* keys, applied by
   js/lang.js); the dynamic strings below follow the site
   switcher (localStorage "preferred_lang") and re-render on
   .lang-btn clicks without losing a run in progress.
   Page-scroll safety: while a run is playing or paused, the
   arrow keys and Space steer/pause and never scroll the page;
   with no run active they behave normally, unless the visitor
   has engaged the section (pointer or focus inside it), in
   which case they start the game. Leaving Face 2 or hiding
   the tab auto-pauses a running game.
   ============================================================ */
(function () {
  var section = document.getElementById("f2-snake");
  if (!section) return;

  function siteLang() {
    try { return localStorage.getItem("preferred_lang") || "en"; } catch (e) { return "en"; }
  }
  var lang = siteLang() === "fr" ? "fr" : "en";

  var T = {
    fr: {
      pause: "Pause", resume: "Reprendre",
      readyTitle: "Prêt ?", readySub: "Choisis ta vitesse, puis appuie sur Jouer. Le serpent démarre dès que tu donnes une direction.",
      play: "Jouer",
      pausedTitle: "Pause", pausedSub: "La partie t'attend.", resumeBtn: "Reprendre",
      overTitle: "Partie terminée !",
      overSub: function (s, b, isBest) {
        return isBest
          ? "Nouveau record : " + s + " points. Belle chasse !"
          : "Score : " + s + " points · Record : " + b + ". Encore une partie ?";
      },
      again: "Rejouer"
    },
    en: {
      pause: "Pause", resume: "Resume",
      readyTitle: "Ready?", readySub: "Pick your speed, then press Play. The snake starts moving as soon as you give it a direction.",
      play: "Play",
      pausedTitle: "Paused", pausedSub: "The game is waiting for you.", resumeBtn: "Resume",
      overTitle: "Game over!",
      overSub: function (s, b, isBest) {
        return isBest
          ? "New best: " + s + " points. Great hunting!"
          : "Score: " + s + " points · Best: " + b + ". One more round?";
      },
      again: "Play again"
    }
  };
  function t() { return T[lang]; }

  var COLS = 21, ROWS = 21;
  var canvas = document.getElementById("snakeCanvas");
  var ctx = canvas.getContext("2d");
  var CELL = canvas.width / COLS;

  var SPEEDS = { slow: 170, normal: 125, fast: 85 };
  var speedName = "normal";

  var snake, dir, nextDir, food, gold, goldTimer, score, best = 0, eaten;
  var state = "ready"; // ready | playing | paused | over
  var timer = null, stepMs;
  var soundOn = true, audioCtx = null;
  var engaged = false;

  var scoreEl = document.getElementById("snakeScore");
  var bestEl = document.getElementById("snakeBest");
  var lenEl = document.getElementById("snakeLen");
  var overlay = document.getElementById("snakeOverlay");
  var ovTitle = document.getElementById("snakeOvTitle");
  var ovSub = document.getElementById("snakeOvSub");
  var ovStars = document.getElementById("snakeOvStars");
  var ovBtn = document.getElementById("snakeOvBtn");
  var pauseBtn = document.getElementById("snakePauseBtn");
  var pauseLabel = document.getElementById("snakePauseLabel");

  function beep(freq, dur, type) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || "square"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.06, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) { /* audio unavailable */ }
  }

  function freeCell() {
    var c;
    do {
      c = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
    } while (
      snake.some(function (s) { return s.x === c.x && s.y === c.y; }) ||
      (food && food.x === c.x && food.y === c.y) ||
      (gold && gold.x === c.x && gold.y === c.y)
    );
    return c;
  }

  function reset() {
    var cy = Math.floor(ROWS / 2);
    snake = [ { x: 8, y: cy }, { x: 7, y: cy }, { x: 6, y: cy } ];
    dir = { x: 1, y: 0 };
    nextDir = dir;
    food = null; gold = null; goldTimer = 0;
    score = 0; eaten = 0;
    food = freeCell();
    stepMs = SPEEDS[speedName];
    updateStats();
    draw();
  }

  function updateStats() {
    scoreEl.textContent = score;
    bestEl.textContent = best;
    lenEl.textContent = snake.length;
  }

  function showOverlay(title, sub, btnLabel, stars) {
    ovTitle.textContent = title;
    ovSub.textContent = sub;
    ovBtn.textContent = btnLabel;
    if (stars) {
      ovStars.hidden = false;
      var html = "";
      for (var i = 0; i < 3; i++) html += i < stars ? "★" : '<span class="off">★</span>';
      ovStars.innerHTML = html;
    } else {
      ovStars.hidden = true;
    }
    overlay.hidden = false;
  }
  function hideOverlay() { overlay.hidden = true; }

  function paintOverlay() {
    var tt = t();
    if (state === "ready") showOverlay(tt.readyTitle, tt.readySub, tt.play, 0);
    else if (state === "paused") showOverlay(tt.pausedTitle, tt.pausedSub, tt.resumeBtn, 0);
    else if (state === "over") {
      var isBest = score >= best && score > 0;
      var stars = score >= 300 ? 3 : score >= 150 ? 2 : score >= 50 ? 1 : 0;
      showOverlay(tt.overTitle, tt.overSub(score, best, isBest), tt.again, stars);
    }
    pauseLabel.textContent = state === "paused" ? tt.resume : tt.pause;
  }

  function startGame() {
    reset();
    state = "playing";
    hideOverlay();
    pauseLabel.textContent = t().pause;
    startLoop();
  }

  function startLoop() {
    stopLoop();
    timer = setInterval(tick, stepMs);
  }
  function stopLoop() { if (timer) { clearInterval(timer); timer = null; } }

  function setDirection(x, y) {
    if (state === "ready") { startGame(); }
    if (state !== "playing") return;
    // No 180° turns.
    if (snake.length > 1 && x === -dir.x && y === -dir.y) return;
    if (x === dir.x && y === dir.y) return;
    nextDir = { x: x, y: y };
  }

  function tick() {
    dir = nextDir;
    var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // Walls and self = game over.
    if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS ||
        snake.some(function (s) { return s.x === head.x && s.y === head.y; })) {
      gameOver();
      return;
    }
    snake.unshift(head);

    if (food && head.x === food.x && head.y === food.y) {
      score += 10; eaten++;
      beep(660, 0.08);
      food = freeCell();
      // Golden apple roughly every 5 apples, if none on board.
      if (!gold && eaten % 5 === 0) { gold = freeCell(); goldTimer = 40; }
      // Speed up slightly, floored at 55ms.
      if (stepMs > 55) { stepMs = Math.max(55, stepMs - 3); startLoop(); }
    } else if (gold && head.x === gold.x && head.y === gold.y) {
      score += 50;
      beep(990, 0.12, "triangle");
      gold = null; goldTimer = 0;
    } else {
      snake.pop();
    }

    if (gold) {
      goldTimer--;
      if (goldTimer <= 0) gold = null;
    }
    updateStats();
    draw();
  }

  function gameOver() {
    state = "over";
    stopLoop();
    beep(160, 0.3, "sawtooth");
    var isBest = score > best;
    if (isBest) best = score;
    updateStats();
    var stars = score >= 300 ? 3 : score >= 150 ? 2 : score >= 50 ? 1 : 0;
    showOverlay(t().overTitle, t().overSub(score, best, isBest), t().again, stars);
  }

  function pauseGame() {
    if (state !== "playing") return;
    state = "paused"; stopLoop();
    pauseLabel.textContent = t().resume;
    showOverlay(t().pausedTitle, t().pausedSub, t().resumeBtn, 0);
  }
  function resumeGame() {
    if (state !== "paused") return;
    state = "playing"; hideOverlay();
    pauseLabel.textContent = t().pause;
    startLoop();
  }
  function togglePause() {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }

  function draw() {
    ctx.fillStyle = "#101828";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid dots
    ctx.fillStyle = "#22304F";
    for (var gx = 1; gx < COLS; gx++) {
      for (var gy = 1; gy < ROWS; gy++) {
        ctx.beginPath();
        ctx.arc(gx * CELL, gy * CELL, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function cell(x, y, color, inset, radius) {
      ctx.fillStyle = color;
      var p = inset * CELL, s = CELL - p * 2, px = x * CELL + p, py = y * CELL + p;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(px, py, s, s, radius * CELL);
      else ctx.rect(px, py, s, s);
      ctx.fill();
    }

    // Food (apple)
    if (food) {
      ctx.fillStyle = "#FF4D6D";
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2 + 1, CELL * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#7AC74F"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(food.x * CELL + CELL / 2, food.y * CELL + CELL * 0.22);
      ctx.quadraticCurveTo(food.x * CELL + CELL * 0.62, food.y * CELL + CELL * 0.06, food.x * CELL + CELL * 0.72, food.y * CELL + CELL * 0.14);
      ctx.stroke();
    }

    // Golden apple (blinks when about to vanish)
    if (gold && (goldTimer > 10 || goldTimer % 2 === 0)) {
      ctx.fillStyle = "#FFD23F";
      ctx.beginPath();
      ctx.arc(gold.x * CELL + CELL / 2, gold.y * CELL + CELL / 2 + 1, CELL * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.arc(gold.x * CELL + CELL * 0.4, gold.y * CELL + CELL * 0.38, CELL * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Snake, tail first so the head draws on top.
    for (var i = snake.length - 1; i >= 0; i--) {
      var seg = snake[i];
      if (i === 0) {
        cell(seg.x, seg.y, "#FFB300", 0.04, 0.28);
        // Eyes, oriented by direction.
        ctx.fillStyle = "#101828";
        var cx = seg.x * CELL + CELL / 2, cy = seg.y * CELL + CELL / 2;
        var ex = dir.x !== 0 ? dir.x * CELL * 0.14 : 0;
        var ey = dir.y !== 0 ? dir.y * CELL * 0.14 : 0;
        var px = dir.y !== 0 ? CELL * 0.17 : 0;
        var py = dir.x !== 0 ? CELL * 0.17 : 0;
        ctx.beginPath();
        ctx.arc(cx + ex + px, cy + ey + py, CELL * 0.08, 0, Math.PI * 2);
        ctx.arc(cx + ex - px, cy + ey - py, CELL * 0.08, 0, Math.PI * 2);
        ctx.fill();
      } else {
        var fade = Math.max(0.45, 1 - i / (snake.length * 1.6));
        ctx.globalAlpha = fade;
        cell(seg.x, seg.y, "#FF7A00", 0.1, 0.3);
        ctx.globalAlpha = 1;
      }
    }
  }

  // ---------- Controls ----------
  var DIRS = {
    up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]
  };

  // Engagement: pointer or focus inside the section arms the
  // keyboard for starting a game; a click anywhere else disarms.
  document.addEventListener("pointerdown", function (e) {
    engaged = section.contains(e.target);
  });
  section.addEventListener("focusin", function () { engaged = true; });

  document.addEventListener("keydown", function (e) {
    var target = e.target;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" || target.isContentEditable)) return;
    var k = e.key.toLowerCase();
    var d = null;
    if (k === "arrowup" || k === "w") d = DIRS.up;
    else if (k === "arrowdown" || k === "s") d = DIRS.down;
    else if (k === "arrowleft" || k === "a") d = DIRS.left;
    else if (k === "arrowright" || k === "d") d = DIRS.right;
    var isSpace = k === " " || k === "spacebar";

    if (state === "playing" || state === "paused") {
      // A run is live: the keys belong to the game, never to the page.
      if (isSpace) { e.preventDefault(); togglePause(); }
      else if (d) { e.preventDefault(); setDirection(d[0], d[1]); }
      return;
    }
    // No run active: keys behave normally unless the visitor has
    // engaged the section, in which case they start a game.
    if (!engaged) return;
    if (isSpace) { e.preventDefault(); startGame(); }
    else if (d) { e.preventDefault(); setDirection(d[0], d[1]); }
  });

  section.querySelectorAll(".snake-dp[data-dir]").forEach(function (b) {
    b.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      var d = DIRS[b.getAttribute("data-dir")];
      setDirection(d[0], d[1]);
    });
  });
  document.getElementById("snakeDpadPlay").addEventListener("click", function () {
    if (state === "playing" || state === "paused") togglePause();
    else startGame();
  });

  // Swipe on the board (canvas carries touch-action:none in CSS).
  var touchStart = null;
  canvas.addEventListener("touchstart", function (e) {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  canvas.addEventListener("touchmove", function (e) {
    if (!touchStart) return;
    var dx = e.touches[0].clientX - touchStart.x;
    var dy = e.touches[0].clientY - touchStart.y;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) setDirection(dx > 0 ? 1 : -1, 0);
    else setDirection(0, dy > 0 ? 1 : -1);
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener("touchend", function () { touchStart = null; });

  ovBtn.addEventListener("click", function () {
    if (state === "paused") resumeGame();
    else startGame();
  });
  pauseBtn.addEventListener("click", function () { togglePause(); });

  section.querySelectorAll(".snake-speed-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      section.querySelectorAll(".snake-speed-btn").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      speedName = b.getAttribute("data-speed");
      if (state === "ready") { stepMs = SPEEDS[speedName]; }
      else if (state === "playing") { stepMs = SPEEDS[speedName]; startLoop(); }
    });
  });

  var soundBtn = document.getElementById("snakeSoundBtn");
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "🔊" : "🔇";
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    if (soundOn) beep(660, 0.06);
  });

  // ---------- Auto-pause when the game leaves the screen ----------
  // Face switches flip data-face on <html> (removed for Face 1);
  // watch the attribute itself so even a fast round trip pauses.
  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (state === "playing" &&
          document.documentElement.getAttribute("data-face") !== "face2") {
        pauseGame();
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-face"] });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseGame();
  });

  /* The site switcher owns the language; follow it (js/quiz.js
     pattern): re-render the dynamic strings, run untouched. */
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTimeout(function () {
        var l = siteLang() === "fr" ? "fr" : "en";
        if (l === lang) return;
        lang = l;
        paintOverlay();
      }, 0);
    });
  });

  reset();
  paintOverlay();
})();
