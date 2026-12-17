/* ============================================================
   Hubcreate — Spaces Games page · checkers (jeu de dames).
   International draughts on a 10 by 10 board, played against
   Hubcreate: 20 pieces a side, mandatory capture with the
   longest run imposed, men capture backwards, flying kings,
   promotion ends the turn. Three levels (alpha-beta search),
   the visitor picks White or Black. Port of the approved
   standalone preview, behaviour identical: dynamic status
   lines are owned here (EN and FR, following the site's
   "preferred_lang"); every static string goes through the
   usual data-i18n system (keys sg.dames.* in tobias-lang.js).
   Selection: tapping the piece in hand cancels the choice,
   tapping another playable piece switches to it, and a run in
   progress can be cancelled until its last step is played,
   because nothing is committed to the board before that.
   ============================================================ */
(function () {
  "use strict";
  var boardEl = document.getElementById("damesBoard");
  if (!boardEl) return;

  /* ============ DYNAMIC STRINGS (status lines, trays) ============ */
  var STR = {
    en: {
      yourTurn: "Your move",
      hubTurn: "Hubcreate to move",
      thinking: "Hubcreate is thinking…",
      mustCapture: "Capture is mandatory: pick a capturing piece",
      cancelHint: " · Tap the piece to cancel",
      continueCapture: "The run continues: capture again",
      youWin: "Well played, you win the game!",
      hubWin: "Hubcreate wins the game.",
      draw: "Drawn game.",
      drawAccepted: "Hubcreate accepts the draw.",
      drawRefused: "Hubcreate declines the draw. The game goes on.",
      capturedByYou: "Your captures",
      capturedByHub: "Hubcreate captures",
      emptyHistory: "The game begins."
    },
    fr: {
      yourTurn: "À toi de jouer",
      hubTurn: "Tour de Hubcreate",
      thinking: "Hubcreate réfléchit…",
      mustCapture: "Prise obligatoire : choisis un pion qui prend",
      cancelHint: " · Touche le pion pour annuler",
      continueCapture: "La rafle continue : prends encore",
      youWin: "Bravo, tu gagnes la partie !",
      hubWin: "Hubcreate gagne la partie.",
      draw: "Partie nulle.",
      drawAccepted: "Hubcreate accepte la nulle.",
      drawRefused: "Hubcreate refuse la nulle. La partie continue.",
      capturedByYou: "Tes prises",
      capturedByHub: "Prises de Hubcreate",
      emptyHistory: "La partie commence."
    }
  };
  function lang() {
    try { return localStorage.getItem("preferred_lang") === "fr" ? "fr" : "en"; }
    catch (e) { return "en"; }
  }
  function t(k) { return STR[lang()][k]; }

  /* ============ ENGINE : international draughts 10x10 ============ */
  var DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  function inside(r, c) { return r >= 0 && r < 10 && c >= 0 && c < 10; }
  function sideOf(p) { return p ? (p === "w" || p === "W" ? "w" : "b") : null; }
  function isKing(p) { return p === "W" || p === "B"; }
  function enemyOf(s) { return s === "w" ? "b" : "w"; }

  function initialBoard() {
    var b = new Array(100).fill(null);
    for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++) {
      if ((r + c) % 2 === 1) {
        if (r < 4) b[r * 10 + c] = "b";
        else if (r > 5) b[r * 10 + c] = "w";
      }
    }
    return b;
  }

  /* All complete capture sequences for the piece at pos.
     Captured pieces stay on the board (in `taken`) until the run ends,
     so they block squares and cannot be jumped twice. */
  function capturesFrom(b, pos, taken, piece) {
    var r = Math.floor(pos / 10), c = pos % 10;
    var side = sideOf(piece), foe = enemyOf(side);
    var results = [];
    var d, i;
    if (!isKing(piece)) {
      for (d = 0; d < 4; d++) {
        var mr = r + DIRS[d][0], mc = c + DIRS[d][1];
        var lr = r + 2 * DIRS[d][0], lc = c + 2 * DIRS[d][1];
        if (!inside(lr, lc) || !inside(mr, mc)) continue;
        var mid = b[mr * 10 + mc];
        if (!mid || sideOf(mid) !== foe || taken[mr * 10 + mc]) continue;
        if (b[lr * 10 + lc]) continue;
        var land = lr * 10 + lc;
        var step = { from: pos, to: land, cap: mr * 10 + mc };
        var promoRow = (side === "w") ? 0 : 9;
        if (lr === promoRow) {
          results.push([step]); /* promotion ends the turn */
        } else {
          var nb = b.slice(); nb[pos] = null; nb[land] = piece;
          var nt = taken.slice(); nt[mr * 10 + mc] = true;
          var rest = capturesFrom(nb, land, nt, piece);
          if (rest.length === 0) results.push([step]);
          else for (i = 0; i < rest.length; i++) results.push([step].concat(rest[i]));
        }
      }
    } else {
      for (d = 0; d < 4; d++) {
        var dr = DIRS[d][0], dc = DIRS[d][1];
        var k = 1, jumped = -1;
        while (true) {
          var sr = r + dr * k, sc = c + dc * k;
          if (!inside(sr, sc)) break;
          var cell = b[sr * 10 + sc];
          if (jumped === -1) {
            if (!cell) { k++; continue; }
            if (sideOf(cell) === foe && !taken[sr * 10 + sc]) { jumped = sr * 10 + sc; k++; continue; }
            break;
          } else {
            if (cell) break;
            var landK = sr * 10 + sc;
            var stepK = { from: pos, to: landK, cap: jumped };
            var nb2 = b.slice(); nb2[pos] = null; nb2[landK] = piece;
            var nt2 = taken.slice(); nt2[jumped] = true;
            var restK = capturesFrom(nb2, landK, nt2, piece);
            if (restK.length === 0) results.push([stepK]);
            else for (i = 0; i < restK.length; i++) results.push([stepK].concat(restK[i]));
            k++;
          }
        }
      }
    }
    return results;
  }

  function quietFrom(b, pos, piece) {
    var r = Math.floor(pos / 10), c = pos % 10, side = sideOf(piece), out = [];
    var d, k;
    if (!isKing(piece)) {
      var fwd = (side === "w") ? -1 : 1;
      for (d = 0; d < 2; d++) {
        var nc = c + (d === 0 ? -1 : 1), nr = r + fwd;
        if (inside(nr, nc) && !b[nr * 10 + nc]) out.push([{ from: pos, to: nr * 10 + nc, cap: -1 }]);
      }
    } else {
      for (d = 0; d < 4; d++) {
        k = 1;
        while (true) {
          var sr = r + DIRS[d][0] * k, sc = c + DIRS[d][1] * k;
          if (!inside(sr, sc) || b[sr * 10 + sc]) break;
          out.push([{ from: pos, to: sr * 10 + sc, cap: -1 }]);
          k++;
        }
      }
    }
    return out;
  }

  /* Legal moves for a side. A move is a full step sequence.
     If any capture exists, only the longest runs are legal. */
  function genMoves(b, side) {
    var caps = [], i, j;
    for (i = 0; i < 100; i++) {
      if (b[i] && sideOf(b[i]) === side) {
        var taken = new Array(100).fill(false);
        var seqs = capturesFrom(b, i, taken, b[i]);
        for (j = 0; j < seqs.length; j++) caps.push(seqs[j]);
      }
    }
    if (caps.length) {
      var max = 0;
      for (i = 0; i < caps.length; i++) if (caps[i].length > max) max = caps[i].length;
      return caps.filter(function (s) { return s.length === max; });
    }
    var quiet = [];
    for (i = 0; i < 100; i++) {
      if (b[i] && sideOf(b[i]) === side) {
        var qs = quietFrom(b, i, b[i]);
        for (j = 0; j < qs.length; j++) quiet.push(qs[j]);
      }
    }
    return quiet;
  }

  function applyMove(b, move) {
    var nb = b.slice();
    var piece = nb[move[0].from];
    var side = sideOf(piece);
    var pos = move[0].from;
    nb[pos] = null;
    var i;
    for (i = 0; i < move.length; i++) {
      if (move[i].cap >= 0) nb[move[i].cap] = null;
      pos = move[i].to;
    }
    var endRow = Math.floor(pos / 10);
    if (!isKing(piece) && ((side === "w" && endRow === 0) || (side === "b" && endRow === 9))) {
      piece = (side === "w") ? "W" : "B";
    }
    nb[pos] = piece;
    return nb;
  }

  function squareName(i) {
    var r = Math.floor(i / 10), c = i % 10;
    if (r % 2 === 0) return String(r * 5 + (c - 1) / 2 + 1);
    return String(r * 5 + c / 2 + 1);
  }
  function moveLabel(move) {
    var isCap = move[0].cap >= 0;
    var parts = [squareName(move[0].from)];
    for (var i = 0; i < move.length; i++) parts.push(squareName(move[i].to));
    return parts.join(isCap ? "×" : "–");
  }

  /* ============ AI : iterative deepening alpha-beta ============ */
  function evaluate(b) {
    var score = 0, i, r, c, p, v;
    for (i = 0; i < 100; i++) {
      p = b[i]; if (!p) continue;
      r = Math.floor(i / 10); c = i % 10;
      if (isKing(p)) v = 290;
      else {
        v = 100;
        var adv = (sideOf(p) === "w") ? (9 - r) : r;
        v += adv * 6;
        if (c >= 3 && c <= 6 && r >= 3 && r <= 6) v += 6;      /* centre */
        if (sideOf(p) === "w" && r === 9) v += 8;           /* home rank guard */
        if (sideOf(p) === "b" && r === 0) v += 8;
        if ((sideOf(p) === "w" && r === 1) || (sideOf(p) === "b" && r === 8)) v += 10; /* near promotion */
      }
      score += (sideOf(p) === "b") ? v : -v; /* positive favours black */
    }
    return score;
  }
  var nodes = 0, stopAt = 0, aborted = false;
  function search(b, side, depth, alpha, beta) {
    nodes++;
    if ((nodes & 1023) === 0 && Date.now() > stopAt) { aborted = true; }
    if (aborted) return 0;
    if (depth === 0) return evaluateFor(b, side);
    var moves = genMoves(b, side);
    if (moves.length === 0) return -100000 - depth * 10;
    var best = -Infinity, i;
    for (i = 0; i < moves.length; i++) {
      var sc = -search(applyMove(b, moves[i]), enemyOf(side), depth - 1, -beta, -alpha);
      if (aborted) return 0;
      if (sc > best) best = sc;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }
  function evaluateFor(b, side) { return (side === "b" ? evaluate(b) : -evaluate(b)); }
  function searchRoot(b, side, depth) {
    var moves = genMoves(b, side);
    var best = -Infinity, bestMove = moves[0], alpha = -Infinity, i;
    for (i = 0; i < moves.length; i++) {
      var sc = -search(applyMove(b, moves[i]), enemyOf(side), depth - 1, -Infinity, -alpha);
      if (aborted) break;
      if (sc > best) { best = sc; bestMove = moves[i]; }
      if (best > alpha) alpha = best;
    }
    return { move: bestMove, score: best };
  }
  function chooseAiMove(b, side, level) {
    var moves = genMoves(b, side);
    if (moves.length === 1) return moves[0];
    var maxDepth = level === "easy" ? 2 : (level === "normal" ? 4 : 6);
    stopAt = Date.now() + (level === "expert" ? 2600 : 1500);
    var chosen = moves[Math.floor(Math.random() * moves.length)];
    for (var d = 2; d <= maxDepth; d += 2) {
      nodes = 0; aborted = false;
      var res = searchRoot(b, side, d);
      if (!aborted && res.move) chosen = res.move;
      if (aborted) break;
    }
    if (level === "easy" && Math.random() < 0.3) {
      return moves[Math.floor(Math.random() * moves.length)];
    }
    return chosen;
  }

  /* ============ GAME STATE ============ */
  var board, turn, playerSide = "w", aiSide = "b", level = "normal";
  var selected = -1, legalMoves = [], activeSeqs = null, stepsDone = 0, workingBoard = null, ghostCaps = [];
  var gameOver = false, halfClock = 0, posCounts = {}, historyLog = [];
  var score = { you: 0, draw: 0, hub: 0 };
  var thinking = false;

  var statusEl = document.getElementById("damesStatus");
  var pillEl = document.getElementById("damesPill");
  var bannerEl = document.getElementById("damesBanner");
  var historyEl = document.getElementById("damesHistory");
  var scoreYouEl = document.getElementById("damesScoreYou");
  var scoreDrawEl = document.getElementById("damesScoreDraw");
  var scoreHubEl = document.getElementById("damesScoreHub");
  var capYouEl = document.getElementById("damesCapYou");
  var capHubEl = document.getElementById("damesCapHub");

  /* tiny click sounds, created on first interaction */
  var audioCtx = null;
  function blip(freq, dur) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = freq; o.type = "sine";
      g.gain.setValueAtTime(.12, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }

  function posKey(b, side) {
    var s = side + "|";
    for (var i = 0; i < 100; i++) s += b[i] ? b[i] : ".";
    return s;
  }

  function newGame() {
    board = initialBoard();
    turn = "w";
    selected = -1; activeSeqs = null; stepsDone = 0; workingBoard = null; ghostCaps = [];
    gameOver = false; halfClock = 0; posCounts = {}; historyLog = [];
    legalMoves = genMoves(board, turn);
    posCounts[posKey(board, turn)] = 1;
    bannerEl.className = "dames-endbanner";
    bannerEl.textContent = "";
    render();
    if (turn === aiSide) setTimeout(aiPlay, 450);
  }

  function currentDisplayBoard() { return workingBoard || board; }

  function destSet() {
    var set = {};
    if (activeSeqs) {
      for (var i = 0; i < activeSeqs.length; i++) {
        var st = activeSeqs[i][stepsDone];
        if (st) set[st.to] = true;
      }
    }
    return set;
  }
  function capturingPieces() {
    var set = {};
    if (legalMoves.length && legalMoves[0][0].cap >= 0) {
      for (var i = 0; i < legalMoves.length; i++) set[legalMoves[i][0].from] = true;
    }
    return set;
  }

  function render() {
    var disp = currentDisplayBoard();
    var dests = destSet();
    var must = capturingPieces();
    var lastFrom = -1, lastTo = -1;
    if (historyLog.length) {
      var lm = historyLog[historyLog.length - 1].move;
      lastFrom = lm[0].from; lastTo = lm[lm.length - 1].to;
    }
    boardEl.innerHTML = "";
    var rows = [], r, c, dr, dc;
    for (dr = 0; dr < 10; dr++) {
      r = (playerSide === "w") ? dr : 9 - dr;
      for (dc = 0; dc < 10; dc++) {
        c = (playerSide === "w") ? dc : 9 - dc;
        rows.push(r * 10 + c);
      }
    }
    for (var k = 0; k < rows.length; k++) {
      var i2 = rows[k], rr = Math.floor(i2 / 10), cc = i2 % 10;
      var cell = document.createElement("div");
      var dark = (rr + cc) % 2 === 1;
      cell.className = "dames-cell " + (dark ? "dark" : "light") + (((rr % 2) === 0) ? " alt" : "");
      if (i2 === lastFrom || i2 === lastTo) cell.className += " lastmove";
      if (activeSeqs && stepsDone > 0) {
        var curPos = activeSeqs[0][stepsDone - 1].to;
        if (i2 === curPos) cell.className += " selected";
      } else if (i2 === selected) cell.className += " selected";
      if (dests[i2]) cell.className += " dest" + ((activeSeqs && activeSeqs[0][stepsDone].cap >= 0) ? " capture" : "");
      if (dark) {
        var coord = document.createElement("span");
        coord.className = "dames-coord"; coord.textContent = squareName(i2);
        cell.appendChild(coord);
      }
      var p = disp[i2];
      if (p) {
        var piece = document.createElement("div");
        piece.className = "dames-piece " + sideOf(p);
        if (ghostCaps.indexOf(i2) >= 0) piece.className += " ghost";
        if (!activeSeqs && !gameOver && turn === playerSide && must[i2]) piece.className += " must";
        var ring = document.createElement("span"); ring.className = "dames-ring"; piece.appendChild(ring);
        if (isKing(p)) {
          var crown = document.createElement("span"); crown.className = "dames-crown"; crown.textContent = "♛";
          piece.appendChild(crown);
        }
        cell.appendChild(piece);
      }
      (function (idx) { cell.addEventListener("click", function () { onCell(idx); }); })(i2);
      boardEl.appendChild(cell);
    }
    /* side info */
    pillEl.className = "dames-pill" + (gameOver ? "" : (turn === playerSide ? " you" : " think"));
    pillEl.textContent = gameOver ? "· · ·" : (turn === playerSide ? t("yourTurn") : t("hubTurn"));
    if (!gameOver) {
      if (thinking) statusEl.textContent = t("thinking");
      else if (activeSeqs && stepsDone > 0) statusEl.textContent = t("continueCapture");
      else if (turn === playerSide && legalMoves.length && legalMoves[0][0].cap >= 0) statusEl.textContent = t("mustCapture") + (activeSeqs ? t("cancelHint") : "");
      else if (activeSeqs && turn === playerSide) statusEl.textContent = t("yourTurn") + t("cancelHint");
      else statusEl.textContent = (turn === playerSide) ? t("yourTurn") : t("hubTurn");
      statusEl.className = "dames-status" + ((turn === playerSide && legalMoves.length && legalMoves[0][0].cap >= 0 && !activeSeqs) ? " warn" : "");
    }
    scoreYouEl.textContent = score.you;
    scoreDrawEl.textContent = score.draw;
    scoreHubEl.textContent = score.hub;
    /* captures trays */
    var capW = 0, capB = 0, j;
    for (j = 0; j < 100; j++) {
      if (board[j] === "w" || board[j] === "W") capB++;
      if (board[j] === "b" || board[j] === "B") capW++;
    }
    var takenByYou = 20 - capB, takenByHub = 20 - capW;
    capYouEl.innerHTML = "<span>" + t("capturedByYou") + " :</span> " + dots("b", takenByYou) + "<strong>" + takenByYou + "</strong>";
    capHubEl.innerHTML = "<span>" + t("capturedByHub") + " :</span> " + dots("w", takenByHub) + "<strong>" + takenByHub + "</strong>";
    /* history */
    historyEl.setAttribute("data-empty", t("emptyHistory"));
    var html = "";
    for (j = 0; j < historyLog.length; j += 2) {
      html += '<div class="dames-mv"><span class="n">' + (j / 2 + 1) + '.</span><span>' + historyLog[j].label + '</span><span>' + (historyLog[j + 1] ? historyLog[j + 1].label : "") + '</span></div>';
    }
    historyEl.innerHTML = html;
    historyEl.scrollTop = historyEl.scrollHeight;
  }
  function dots(cls, n) {
    var s = "";
    for (var i = 0; i < n && i < 12; i++) s += '<span class="dames-cap-dot ' + cls + '"></span>';
    return s;
  }

  /* Drop the current selection. Nothing is committed to `board` until a
     full move (or capture run) is completed, so cancelling is always
     safe before that point, even in the middle of a run. */
  function cancelSelection() {
    selected = -1; activeSeqs = null; stepsDone = 0; workingBoard = null; ghostCaps = [];
    blip(330, .05);
    render();
  }
  function selectPiece(idx) {
    var mine = legalMoves.filter(function (m) { return m[0].from === idx; });
    if (!mine.length) return false;
    selected = idx; activeSeqs = mine; stepsDone = 0;
    workingBoard = board.slice(); ghostCaps = [];
    blip(520, .06);
    render();
    return true;
  }

  function onCell(idx) {
    if (gameOver || thinking || turn !== playerSide) return;
    if (activeSeqs) {
      var dests = destSet();
      if (dests[idx]) { advanceStep(idx); return; }
      /* Square of the piece in hand: the origin before the first step,
         its current square once a capture run has started. */
      var inHand = (stepsDone > 0) ? activeSeqs[0][stepsDone - 1].to : selected;
      if (idx === inHand) { cancelSelection(); return; }
      /* Another of your pieces that can move: switch to it. Mid-run this
         also cancels the partial run, which was never committed. */
      var p0 = board[idx];
      if (p0 && sideOf(p0) === playerSide && selectPiece(idx)) return;
      /* Any other square cancels the choice. */
      cancelSelection();
      return;
    }
    var p = board[idx];
    if (p && sideOf(p) === playerSide) selectPiece(idx);
  }

  function advanceStep(idx) {
    var step = null, i;
    var next = [];
    for (i = 0; i < activeSeqs.length; i++) {
      if (activeSeqs[i][stepsDone].to === idx) { next.push(activeSeqs[i]); if (!step) step = activeSeqs[i][stepsDone]; }
    }
    if (!step) return;
    activeSeqs = next;
    var piece = workingBoard[step.from];
    workingBoard[step.from] = null;
    workingBoard[step.to] = piece;
    if (step.cap >= 0) { ghostCaps.push(step.cap); blip(300, .09); } else blip(440, .06);
    stepsDone++;
    if (stepsDone >= activeSeqs[0].length) {
      var full = activeSeqs[0];
      finishPlayerMove(full);
    } else {
      render();
    }
  }

  function finishPlayerMove(move) {
    var wasCap = move[0].cap >= 0;
    board = applyMove(board, move);
    historyLog.push({ move: move, label: moveLabel(move) });
    activeSeqs = null; stepsDone = 0; workingBoard = null; ghostCaps = []; selected = -1;
    halfClock = wasCap ? 0 : halfClock + 1;
    turn = aiSide;
    afterMove();
  }

  function aiPlay() {
    if (gameOver) return;
    thinking = true; render();
    setTimeout(function () {
      var move = chooseAiMove(board, aiSide, level);
      thinking = false;
      if (!move) { endGame(playerSide); return; }
      var wasCap = move[0].cap >= 0;
      board = applyMove(board, move);
      historyLog.push({ move: move, label: moveLabel(move) });
      halfClock = wasCap ? 0 : halfClock + 1;
      if (wasCap) blip(280, .1); else blip(400, .07);
      turn = playerSide;
      afterMove();
    }, 60);
  }

  function afterMove() {
    legalMoves = genMoves(board, turn);
    var key = posKey(board, turn);
    posCounts[key] = (posCounts[key] || 0) + 1;
    if (legalMoves.length === 0) { endGame(enemyOf(turn)); render(); return; }
    if (halfClock >= 50 || posCounts[key] >= 3) { endGame(null); render(); return; }
    render();
    if (turn === aiSide) setTimeout(aiPlay, 420);
  }

  function endGame(winner) {
    gameOver = true; thinking = false;
    if (winner === null) { score.draw++; statusEl.textContent = t("draw"); bannerEl.textContent = t("draw"); }
    else if (winner === playerSide) { score.you++; statusEl.textContent = t("youWin"); bannerEl.textContent = "🏆 " + t("youWin"); }
    else { score.hub++; statusEl.textContent = t("hubWin"); bannerEl.textContent = t("hubWin"); }
    bannerEl.className = "dames-endbanner show";
  }

  /* ============ CONTROLS ============ */
  document.getElementById("damesNewBtn").addEventListener("click", function () { newGame(); });
  document.getElementById("damesDrawBtn").addEventListener("click", function () {
    if (gameOver || thinking) return;
    var ev = evaluateFor(board, aiSide);
    if (ev <= 60) { endGame(null); statusEl.textContent = t("drawAccepted"); bannerEl.textContent = t("drawAccepted"); bannerEl.className = "dames-endbanner show"; render(); }
    else { statusEl.textContent = t("drawRefused"); statusEl.className = "dames-status warn"; }
  });
  function wireSeg(id, attr, fn) {
    var seg = document.getElementById(id);
    if (!seg) return;
    var btns = seg.querySelectorAll("button");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        fn(b.getAttribute(attr));
        btns.forEach(function (x) { x.classList.toggle("on", x === b); });
      });
    });
  }
  wireSeg("damesLevelSeg", "data-level", function (v) { level = v; });
  wireSeg("damesColorSeg", "data-color", function (v) {
    playerSide = v;
    aiSide = enemyOf(playerSide);
    newGame();
  });
  // The static strings are translated by lang.js and tobias-lang.js;
  // the status lines are owned here, so refresh them after a language swap.
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { setTimeout(render, 0); });
  });

  newGame();

  /* Small public handle: used by the Node test harness, harmless in prod. */
  var api = {
    initialBoard: initialBoard,
    genMoves: genMoves,
    applyMove: applyMove,
    squareName: squareName,
    clickCell: onCell,
    newGame: newGame,
    getBoard: function () { return board.slice(); },
    getSelected: function () { return selected; },
    getStepsDone: function () { return stepsDone; },
    getTurn: function () { return turn; },
    debugSetPosition: function (b, sideToMove, sideOfPlayer) {
      board = b.slice();
      playerSide = sideOfPlayer || "w";
      aiSide = enemyOf(playerSide);
      turn = sideToMove || playerSide;
      selected = -1; activeSeqs = null; stepsDone = 0; workingBoard = null; ghostCaps = [];
      gameOver = false; thinking = false; halfClock = 0; posCounts = {}; historyLog = [];
      legalMoves = genMoves(board, turn);
      render();
    }
  };
  if (typeof window !== "undefined") window.HubcreateDames = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
