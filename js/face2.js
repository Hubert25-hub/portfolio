/* ============================================================
   Hubcreate — Face 2 · the board (2026-12).
   The playable tic-tac-toe in the Face 2 hero: the visitor
   plays X, Hubcreate plays O. Three difficulties (Easy makes
   mistakes, Normal plays the classic heuristic, Unbeatable is
   minimax), scores kept across rounds, win line in orange.
   The opening position mirrors Hubert's capture, X already
   owning the right column, exactly as the approved preview.
   Game status lines are owned here (EN/FR, following the
   site's "preferred_lang"); every other Face 2 string goes
   through the usual data-i18n system.
   Also wires the discreet triple-tap on the Face 2 logos,
   same door as Face 1 (suivi-projets.html).
   ============================================================ */
(function () {
  var root = document.getElementById("face2");
  if (!root) return;

  var STR = {
    en: {
      demo: "You won this round. Nicely played.",
      start: "Your move. You play X.",
      yourmove: "Your move.",
      thinking: "Hubcreate is thinking.",
      youwin: "You win. Nicely played.",
      hubwin: "Hubcreate wins this one. Run it back?",
      tie: "A tie. Nobody blinks first.",
      cell: "Cell "
    },
    fr: {
      demo: "Tu as gagné cette manche. Bien joué.",
      start: "À toi de jouer. Tu joues les X.",
      yourmove: "À toi de jouer.",
      thinking: "Hubcreate réfléchit.",
      youwin: "Tu gagnes. Bien joué.",
      hubwin: "Hubcreate gagne celle-ci. On rejoue ?",
      tie: "Égalité. Personne ne cède.",
      cell: "Case "
    }
  };

  function lang() {
    try { return localStorage.getItem("preferred_lang") === "fr" ? "fr" : "en"; }
    catch (e) { return "en"; }
  }

  var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  var board = ["O","X","X", null,"O","X", "O",null,"X"];
  var over = true, busy = false, phase = "demo";
  var score = { X: 1, T: 0, O: 0 };
  var difficulty = "normal";

  var cellsEl = document.getElementById("f2Cells");
  var winEl = document.getElementById("f2Winline");
  var statusEl = document.getElementById("f2Status");

  function setStatus(p) {
    phase = p;
    statusEl.textContent = STR[lang()][p];
  }

  function markSVG(m) {
    if (m === "O") return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="32" fill="none" stroke="#A6ABB5" stroke-width="15"/></svg>';
    return '<svg viewBox="0 0 100 100"><line x1="19" y1="19" x2="81" y2="81" stroke="#101828" stroke-width="16" stroke-linecap="round"/><line x1="81" y1="19" x2="19" y2="81" stroke="#101828" stroke-width="16" stroke-linecap="round"/></svg>';
  }

  function drawWin(line) {
    if (!line) { winEl.style.display = "none"; return; }
    var c = line.map(function (i) { return [(i % 3) * 33.333 + 16.667, Math.floor(i / 3) * 33.333 + 16.667]; });
    var dx = c[2][0] - c[0][0], dy = c[2][1] - c[0][1];
    var len = Math.sqrt(dx * dx + dy * dy) + 24;
    var ang = Math.atan2(dy, dx) * 180 / Math.PI;
    var hyp = Math.sqrt(dx * dx + dy * dy);
    var ux = dx / hyp, uy = dy / hyp;
    winEl.style.display = "block";
    winEl.style.left = (c[0][0] - ux * 12) + "%";
    winEl.style.top = "calc(" + (c[0][1] - uy * 12) + "% - 3px)";
    winEl.style.width = len + "%";
    winEl.style.transform = "rotate(" + ang + "deg)";
  }

  function render(winLine, justIdx) {
    cellsEl.innerHTML = board.map(function (m, i) {
      return '<button type="button" class="cell' + (m ? "" : " empty") + (i === justIdx ? " just" : "") + '" data-i="' + i + '" aria-label="' + STR[lang()].cell + (i + 1) + '">' + (m ? markSVG(m) : (over ? "" : markSVG("ghost"))) + "</button>";
    }).join("");
    drawWin(winLine || null);
    document.getElementById("f2ScoreX").textContent = score.X;
    document.getElementById("f2ScoreT").textContent = score.T;
    document.getElementById("f2ScoreO").textContent = score.O;
  }

  function winner(b) {
    for (var k = 0; k < LINES.length; k++) {
      var L = LINES[k];
      if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[1]] === b[L[2]]) return { m: b[L[0]], line: L };
    }
    return null;
  }

  function finish(w) {
    over = true;
    if (w) {
      score[w.m]++;
      setStatus(w.m === "X" ? "youwin" : "hubwin");
      render(w.line);
    } else {
      score.T++;
      setStatus("tie");
      render(null);
    }
  }

  function emptyCells(b) {
    var out = [];
    for (var i = 0; i < 9; i++) if (!b[i]) out.push(i);
    return out;
  }

  function heuristicMove() {
    var empty = emptyCells(board);
    function pick(m) {
      for (var j = 0; j < empty.length; j++) {
        var b = board.slice(); b[empty[j]] = m;
        if (winner(b)) return empty[j];
      }
      return null;
    }
    var move = pick("O");
    if (move === null) move = pick("X");
    if (move === null && board[4] === null) move = 4;
    if (move === null) {
      var corners = [0, 2, 6, 8].filter(function (i) { return board[i] === null; });
      if (corners.length) move = corners[Math.floor(Math.random() * corners.length)];
    }
    if (move === null) move = empty[Math.floor(Math.random() * empty.length)];
    return move;
  }

  function minimax(b, isMax, depth) {
    var w = winner(b);
    if (w) return { s: w.m === "O" ? 10 - depth : depth - 10 };
    if (emptyCells(b).length === 0) return { s: 0 };
    var best = isMax ? -Infinity : Infinity, bestMove = null;
    var cells = emptyCells(b);
    for (var i = 0; i < cells.length; i++) {
      b[cells[i]] = isMax ? "O" : "X";
      var r = minimax(b, !isMax, depth + 1);
      b[cells[i]] = null;
      if (isMax ? r.s > best : r.s < best) { best = r.s; bestMove = cells[i]; }
    }
    return { s: best, move: bestMove };
  }

  function aiMove() {
    var move;
    if (difficulty === "hard") {
      move = minimax(board.slice(), true, 0).move;
    } else if (difficulty === "easy" && Math.random() < 0.55) {
      var empty = emptyCells(board);
      move = empty[Math.floor(Math.random() * empty.length)];
    } else {
      move = heuristicMove();
    }
    if (move === null || move === undefined) return;
    board[move] = "O";
    busy = false;
    var w = winner(board);
    if (w || board.every(Boolean)) finish(w);
    else { setStatus("yourmove"); render(null, move); }
  }

  cellsEl.addEventListener("click", function (e) {
    var btn = e.target.closest(".cell");
    if (!btn || over || busy) return;
    var i = +btn.dataset.i;
    if (board[i]) return;
    board[i] = "X";
    var w = winner(board);
    if (w || board.every(Boolean)) { finish(w); return; }
    busy = true;
    setStatus("thinking");
    render(null, i);
    setTimeout(aiMove, 420);
  });

  function newRound() {
    board = [null, null, null, null, null, null, null, null, null];
    over = false; busy = false;
    setStatus("start");
    render(null);
  }

  document.getElementById("f2Again").addEventListener("click", newRound);

  document.getElementById("f2Reset").addEventListener("click", function () {
    score = { X: 0, T: 0, O: 0 };
    newRound();
  });

  root.querySelectorAll(".diff-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      difficulty = btn.getAttribute("data-diff");
      root.querySelectorAll(".diff-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
    });
  });

  // The static Face 2 strings are translated by lang.js / tobias-lang.js;
  // the game status line is owned here, so refresh it after a language swap.
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTimeout(function () { setStatus(phase); render(over && winner(board) ? winner(board).line : null); }, 0);
    });
  });

  setStatus("demo");
  render([2, 5, 8]);

  /* Discreet door to the project tracker: three quick taps on a
     Face 2 logo open the dashboard (PIN protected). A single tap
     keeps the logo's normal behaviour (back to the homepage). */
  root.querySelectorAll(".logo-link").forEach(function (link) {
    var taps = 0, lastTap = 0, timer = null;
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var now = Date.now();
      taps = (now - lastTap < 700) ? taps + 1 : 1;
      lastTap = now;
      if (taps >= 3) {
        taps = 0;
        window.location.href = "suivi-projets.html";
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (taps > 0) { taps = 0; window.location.href = link.getAttribute("href"); }
      }, 700);
    });
  });
})();

/* ============================================================
   Brand charter swatches (Face 2): each colour of the charter
   strip is a button. Tapping one opens the detail panel under
   the strip with that colour's role and story, per the brand
   guidelines. Tapping another colour swaps the text; tapping
   the open colour again closes the panel. All copy lives in
   the HTML behind data-i18n keys (js/tobias-lang.js), so the
   FR/EN pill translates the panel like the rest of the page.
   ============================================================ */
(function () {
  var root = document.getElementById("face2");
  if (!root) return;
  var panel = document.getElementById("f2SwPanel");
  var swatches = root.querySelectorAll(".sw[data-swatch]");
  if (!panel || !swatches.length) return;
  var details = panel.querySelectorAll(".sw-detail");
  var current = null;

  function close() {
    current = null;
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    swatches.forEach(function (b) {
      b.classList.remove("on");
      b.setAttribute("aria-expanded", "false");
    });
    details.forEach(function (d) { d.hidden = true; });
  }

  function open(name) {
    current = name;
    details.forEach(function (d) { d.hidden = d.getAttribute("data-detail") !== name; });
    swatches.forEach(function (b) {
      var on = b.getAttribute("data-swatch") === name;
      b.classList.toggle("on", on);
      b.setAttribute("aria-expanded", on ? "true" : "false");
    });
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
  }

  swatches.forEach(function (b) {
    b.addEventListener("click", function () {
      var name = b.getAttribute("data-swatch");
      if (current === name) close(); else open(name);
    });
  });
})();
