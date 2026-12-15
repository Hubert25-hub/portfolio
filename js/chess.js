/* ============================================================
   Hubcreate homepage · Chess on Face 1 (section #chess)
   The Échecs Hubcreate game, ported natively into the black
   Tobias face: full rules engine (validated by perft), three
   levels, White or Black, score kept across games for the
   visit. Language follows the site switcher (js/lang.js owns
   the static strings; the dynamic ones live in T below).
   ============================================================ */
(function () {
"use strict";
/* ================= ENGINE ================= */
    const VAL = { P:100, N:320, B:330, R:500, Q:900, K:20000 };
    const PST = {
      P:[0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
      N:[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
      B:[-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
      R:[0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
      Q:[-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
      K:[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
    };
    const KNIGHT_D = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    const KING_D = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    const DIAG_D = [[-1,-1],[-1,1],[1,-1],[1,1]];
    const LINE_D = [[-1,0],[1,0],[0,-1],[0,1]];
    const inB = (r,c) => r>=0 && r<8 && c>=0 && c<8;
    const colorOf = p => p === p.toUpperCase() ? "w" : "b";
    const opp = c => c === "w" ? "b" : "w";

    function startState(){
      const b = new Array(64).fill(null);
      const back = ["R","N","B","Q","K","B","N","R"];
      for (let c=0;c<8;c++){
        b[c] = back[c].toLowerCase(); b[8+c] = "p";
        b[48+c] = "P"; b[56+c] = back[c];
      }
      return { b, turn:"w", cast:{K:true,Q:true,k:true,q:true}, ep:-1, half:0 };
    }

    function isAttacked(b, sq, by){
      const r = sq>>3, c = sq&7;
      const pr = by==="w" ? r+1 : r-1;
      if (pr>=0 && pr<8){
        const pawn = by==="w" ? "P" : "p";
        if (c>0 && b[pr*8+c-1]===pawn) return true;
        if (c<7 && b[pr*8+c+1]===pawn) return true;
      }
      const n = by==="w" ? "N" : "n";
      for (const [dr,dc] of KNIGHT_D){ const rr=r+dr, cc=c+dc; if (inB(rr,cc) && b[rr*8+cc]===n) return true; }
      const k = by==="w" ? "K" : "k";
      for (const [dr,dc] of KING_D){ const rr=r+dr, cc=c+dc; if (inB(rr,cc) && b[rr*8+cc]===k) return true; }
      const bishop = by==="w" ? "B" : "b", rook = by==="w" ? "R" : "r", queen = by==="w" ? "Q" : "q";
      for (const [dr,dc] of DIAG_D){
        let rr=r+dr, cc=c+dc;
        while (inB(rr,cc)){ const p=b[rr*8+cc]; if (p){ if (p===bishop||p===queen) return true; break; } rr+=dr; cc+=dc; }
      }
      for (const [dr,dc] of LINE_D){
        let rr=r+dr, cc=c+dc;
        while (inB(rr,cc)){ const p=b[rr*8+cc]; if (p){ if (p===rook||p===queen) return true; break; } rr+=dr; cc+=dc; }
      }
      return false;
    }

    function kingSq(b, color){
      const k = color==="w" ? "K" : "k";
      for (let i=0;i<64;i++) if (b[i]===k) return i;
      return -1;
    }
    const inCheck = (st, color) => isAttacked(st.b, kingSq(st.b, color), opp(color));

    function pseudoMoves(st){
      const b = st.b, color = st.turn, moves = [];
      const dir = color==="w" ? -1 : 1;
      const startRow = color==="w" ? 6 : 1;
      const promoRow = color==="w" ? 0 : 7;
      const push = (from,to,extra) => moves.push(Object.assign({from,to}, extra||{}));
      for (let i=0;i<64;i++){
        const p = b[i]; if (!p || colorOf(p)!==color) continue;
        const r = i>>3, c = i&7, t = p.toUpperCase();
        if (t==="P"){
          const one = i + dir*8;
          if (!b[one]){
            if ((one>>3)===promoRow){ for (const pr of ["Q","R","B","N"]) push(i,one,{promo:pr}); }
            else {
              push(i,one);
              const two = i + dir*16;
              if (r===startRow && !b[two]) push(i,two,{double:true});
            }
          }
          for (const dc of [-1,1]){
            const cc = c+dc; if (cc<0||cc>7) continue;
            const to = i + dir*8 + dc;
            if (b[to] && colorOf(b[to])!==color){
              if ((to>>3)===promoRow){ for (const pr of ["Q","R","B","N"]) push(i,to,{promo:pr}); }
              else push(i,to);
            } else if (to===st.ep){ push(i,to,{ep:true}); }
          }
        } else if (t==="N" || t==="K"){
          const D = t==="N" ? KNIGHT_D : KING_D;
          for (const [dr,dc] of D){
            const rr=r+dr, cc=c+dc; if (!inB(rr,cc)) continue;
            const q = b[rr*8+cc];
            if (!q || colorOf(q)!==color) push(i, rr*8+cc);
          }
          if (t==="K"){
            const enemy = opp(color);
            if (color==="w" && i===60){
              if (st.cast.K && !b[61] && !b[62] && b[63]==="R" &&
                  !isAttacked(b,60,"b") && !isAttacked(b,61,"b") && !isAttacked(b,62,"b")) push(60,62,{castle:"K"});
              if (st.cast.Q && !b[59] && !b[58] && !b[57] && b[56]==="R" &&
                  !isAttacked(b,60,"b") && !isAttacked(b,59,"b") && !isAttacked(b,58,"b")) push(60,58,{castle:"Q"});
            }
            if (color==="b" && i===4){
              if (st.cast.k && !b[5] && !b[6] && b[7]==="r" &&
                  !isAttacked(b,4,"w") && !isAttacked(b,5,"w") && !isAttacked(b,6,"w")) push(4,6,{castle:"k"});
              if (st.cast.q && !b[3] && !b[2] && !b[1] && b[0]==="r" &&
                  !isAttacked(b,4,"w") && !isAttacked(b,3,"w") && !isAttacked(b,2,"w")) push(4,2,{castle:"q"});
            }
          }
        } else {
          const dirs = t==="B" ? DIAG_D : t==="R" ? LINE_D : KING_D;
          for (const [dr,dc] of dirs){
            let rr=r+dr, cc=c+dc;
            while (inB(rr,cc)){
              const q = b[rr*8+cc];
              if (!q) push(i, rr*8+cc);
              else { if (colorOf(q)!==color) push(i, rr*8+cc); break; }
              rr+=dr; cc+=dc;
            }
          }
        }
      }
      return moves;
    }

    function make(st, m){
      const undo = { cap:null, capSq:-1, cast:{K:st.cast.K,Q:st.cast.Q,k:st.cast.k,q:st.cast.q}, ep:st.ep, half:st.half };
      const p = st.b[m.from], color = st.turn;
      if (m.ep){
        const cs = color==="w" ? m.to+8 : m.to-8;
        undo.cap = st.b[cs]; undo.capSq = cs; st.b[cs] = null;
      } else if (st.b[m.to]){ undo.cap = st.b[m.to]; undo.capSq = m.to; }
      st.b[m.to] = m.promo ? (color==="w" ? m.promo : m.promo.toLowerCase()) : p;
      st.b[m.from] = null;
      if (m.castle==="K"){ st.b[61]="R"; st.b[63]=null; }
      if (m.castle==="Q"){ st.b[59]="R"; st.b[56]=null; }
      if (m.castle==="k"){ st.b[5]="r"; st.b[7]=null; }
      if (m.castle==="q"){ st.b[3]="r"; st.b[0]=null; }
      if (p==="K"){ st.cast.K=false; st.cast.Q=false; }
      if (p==="k"){ st.cast.k=false; st.cast.q=false; }
      if (m.from===63||m.to===63) st.cast.K=false;
      if (m.from===56||m.to===56) st.cast.Q=false;
      if (m.from===7||m.to===7) st.cast.k=false;
      if (m.from===0||m.to===0) st.cast.q=false;
      st.ep = m.double ? (color==="w" ? m.from-8 : m.from+8) : -1;
      st.half = (p.toUpperCase()==="P" || undo.cap) ? 0 : st.half+1;
      st.turn = opp(color);
      return undo;
    }

    function unmake(st, m, undo){
      const color = opp(st.turn);
      st.turn = color;
      const placed = st.b[m.to];
      st.b[m.from] = m.promo ? (color==="w" ? "P" : "p") : placed;
      st.b[m.to] = null;
      if (undo.cap){ st.b[undo.capSq] = undo.cap; }
      if (m.castle==="K"){ st.b[63]="R"; st.b[61]=null; }
      if (m.castle==="Q"){ st.b[56]="R"; st.b[59]=null; }
      if (m.castle==="k"){ st.b[7]="r"; st.b[5]=null; }
      if (m.castle==="q"){ st.b[0]="r"; st.b[3]=null; }
      st.cast = undo.cast; st.ep = undo.ep; st.half = undo.half;
    }

    function legalMoves(st){
      const color = st.turn, out = [];
      for (const m of pseudoMoves(st)){
        const u = make(st, m);
        if (!isAttacked(st.b, kingSq(st.b, color), opp(color))) out.push(m);
        unmake(st, m, u);
      }
      return out;
    }

    function evaluate(st){
      let s = 0;
      for (let i=0;i<64;i++){
        const p = st.b[i]; if (!p) continue;
        const t = p.toUpperCase();
        const v = VAL[t] + (colorOf(p)==="w" ? PST[t][i] : PST[t][(7-(i>>3))*8 + (i&7)]);
        s += colorOf(p)==="w" ? v : -v;
      }
      return s;
    }
    const sideEval = st => (st.turn==="w" ? 1 : -1) * evaluate(st);

    function orderMoves(st, moves){
      for (const m of moves){
        let s = 0;
        const victim = m.ep ? "P" : (st.b[m.to] ? st.b[m.to].toUpperCase() : null);
        if (victim) s = 10*VAL[victim] - VAL[st.b[m.from].toUpperCase()]/10;
        if (m.promo) s += VAL[m.promo];
        m._s = s;
      }
      moves.sort((a,b)=>b._s-a._s);
      return moves;
    }

    function search(st, depth, alpha, beta, ply){
      if (st.half>=100) return 0;
      if (depth===0) return sideEval(st);
      const moves = orderMoves(st, legalMoves(st));
      if (!moves.length) return inCheck(st, st.turn) ? -100000+ply : 0;
      let best = -Infinity;
      for (const m of moves){
        const u = make(st, m);
        const sc = -search(st, depth-1, -beta, -alpha, ply+1);
        unmake(st, m, u);
        if (sc>best) best = sc;
        if (sc>alpha) alpha = sc;
        if (alpha>=beta) break;
      }
      return best;
    }

    function pickAiMove(st, level){
      const moves = legalMoves(st);
      if (!moves.length) return null;
      if (level===0 && Math.random()<0.22) return moves[Math.floor(Math.random()*moves.length)];
      const depth = level===0 ? 1 : level===1 ? 2 : 3;
      let best = -Infinity; const scored = [];
      let alpha = -Infinity;
      for (const m of orderMoves(st, moves)){
        const u = make(st, m);
        const sc = -search(st, depth-1, -Infinity, -alpha === -Infinity ? Infinity : -alpha, 1);
        unmake(st, m, u);
        scored.push({m, sc});
        if (sc>best) best = sc;
        if (sc>alpha) alpha = sc;
      }
      let pool = scored.filter(x => x.sc >= best - (level===0 ? 60 : 5));
      if (level===0) pool = scored.filter(x => x.sc >= best - 120);
      return pool[Math.floor(Math.random()*pool.length)].m;
    }
    // __ENGINE_END__
    /* ================= UI =================
       Port of the Échecs Hubcreate space UI, adapted to the site:
       chess-prefixed ids, language read from the site switcher
       (localStorage "preferred_lang", js/lang.js owns the static
       [data-i18n] strings; this module owns the dynamic ones). */
    const GLYPH = { K:"♚", Q:"♛", R:"♜", B:"♝", N:"♞", P:"♟" };
    const FILES = "abcdefgh";
    const sqName = i => FILES[i&7] + (8-(i>>3));

    const T = {
      fr: {
        you:"Toi", draws:"Nuls",
        yourTurn:"À toi de jouer.", aiTurn:"Hubcreate réfléchit…",
        checkYou:"Échec ! Défends ton roi.", checkAi:"Échec ! Hubcreate doit défendre son roi.",
        mateYou:"Échec et mat — tu gagnes la partie !", mateAi:"Échec et mat — Hubcreate gagne cette partie.",
        stalemate:"Pat — partie nulle.", drawMat:"Nulle — matériel insuffisant pour mater.",
        drawRep:"Nulle — même position trois fois.", draw50:"Nulle — cinquante coups sans prise ni pion.",
        resigned:"Tu as abandonné — Hubcreate remporte la partie.",
        hubcreate:"Hubcreate", noMoves:"Aucun coup pour le moment."
      },
      en: {
        you:"You", draws:"Draws",
        yourTurn:"Your move.", aiTurn:"Hubcreate is thinking…",
        checkYou:"Check! Defend your king.", checkAi:"Check! Hubcreate must defend its king.",
        mateYou:"Checkmate — you win the game!", mateAi:"Checkmate — Hubcreate wins this game.",
        stalemate:"Stalemate — the game is a draw.", drawMat:"Draw — not enough material to checkmate.",
        drawRep:"Draw — same position three times.", draw50:"Draw — fifty moves with no capture or pawn move.",
        resigned:"You resigned — Hubcreate wins the game.",
        hubcreate:"Hubcreate", noMoves:"No moves yet."
      }
    };

    function siteLang(){
      try { return localStorage.getItem("preferred_lang") || "en"; } catch (e) { return "en"; }
    }
    let lang = siteLang() === "fr" ? "fr" : "en";
    const $ = id => document.getElementById(id);
    const boardEl = $("chessBoard"), statusEl = $("chessStatus"), statusText = $("chessStatusText");

    let G = null;
    const score = { you:0, draw:0, ai:0 };

    function posKey(st){
      return st.b.map(p=>p||".").join("") + st.turn + (st.cast.K?"K":"") + (st.cast.Q?"Q":"") + (st.cast.k?"k":"") + (st.cast.q?"q":"") + st.ep;
    }
    function insufficientMaterial(b){
      const rest = [];
      for (const p of b){ if (p && p.toUpperCase()!=="K") rest.push(p.toUpperCase()); }
      if (!rest.length) return true;
      if (rest.length===1 && (rest[0]==="B"||rest[0]==="N")) return true;
      if (rest.every(t=>t==="B")){
        let sqColor = -1, ok = true;
        for (let i=0;i<64;i++){ if (b[i] && b[i].toUpperCase()==="B"){ const sc=((i>>3)+(i&7))%2; if (sqColor<0) sqColor=sc; else if (sc!==sqColor) ok=false; } }
        return ok;
      }
      return false;
    }

    function newGame(){
      G = {
        st: startState(),
        player: document.querySelector("#chessSegSide button.active").dataset.side,
        level: parseInt(document.querySelector("#chessSegLevel button.active").dataset.level, 10),
        hist: [], undos: [], capsW: [], capsB: [],
        selected: -1, legal: [], over: false, scored: false, thinking: false,
        lastMove: null, posCounts: {}, pendingPromo: null, result: null
      };
      G.posCounts[posKey(G.st)] = 1;
      G.legal = legalMoves(G.st);
      render();
      maybeAi();
    }

    function sanBase(st, m, legal){
      /* Stored canonically with English piece letters; displaySan() localizes. */
      const t = {K:"K",Q:"Q",R:"R",B:"B",N:"N"};
      if (m.castle) return (m.castle==="K"||m.castle==="k") ? "O-O" : "O-O-O";
      const piece = st.b[m.from], type = piece.toUpperCase();
      const isCap = !!st.b[m.to] || m.ep;
      if (type==="P"){
        let s = isCap ? FILES[m.from&7] + "x" + sqName(m.to) : sqName(m.to);
        if (m.promo) s += "=" + t[m.promo];
        return s;
      }
      let s = t[type];
      const others = legal.filter(x => x.from!==m.from && x.to===m.to && st.b[x.from]===piece);
      if (others.length){
        const sameFile = others.some(x => (x.from&7)===(m.from&7));
        const sameRank = others.some(x => (x.from>>3)===(m.from>>3));
        if (!sameFile) s += FILES[m.from&7];
        else if (!sameRank) s += (8-(m.from>>3));
        else s += sqName(m.from);
      }
      if (isCap) s += "x";
      s += sqName(m.to);
      return s;
    }

    function doMove(m){
      const st = G.st;
      let san = sanBase(st, m, G.legal);
      const undo = make(st, m);
      G.undos.push(undo);
      if (undo.cap){ (st.turn==="b" ? G.capsW : G.capsB).push(undo.cap); }
      G.hist.push({ m, san:"" });
      G.lastMove = m;
      G.selected = -1;
      const key = posKey(st);
      G.posCounts[key] = (G.posCounts[key]||0) + 1;
      const oppLegal = legalMoves(st);
      const chk = inCheck(st, st.turn);
      if (chk) san += oppLegal.length ? "+" : "#";
      G.hist[G.hist.length-1].san = san;
      G.legal = oppLegal;
      checkEnd(oppLegal, chk, key);
      render();
    }

    function checkEnd(oppLegal, chk, key){
      const st = G.st;
      if (!oppLegal.length){
        if (chk){
          const winner = opp(st.turn);
          G.over = true;
          G.result = winner===G.player ? "mateYou" : "mateAi";
          if (!G.scored){ G.scored = true; if (winner===G.player) score.you++; else score.ai++; }
        } else {
          G.over = true; G.result = "stalemate";
          if (!G.scored){ G.scored = true; score.draw++; }
        }
        return;
      }
      if (st.half>=100){ G.over = true; G.result = "draw50"; }
      else if (insufficientMaterial(st.b)){ G.over = true; G.result = "drawMat"; }
      else if ((G.posCounts[key]||0)>=3){ G.over = true; G.result = "drawRep"; }
      if (G.over && !G.scored){ G.scored = true; score.draw++; }
    }

    function maybeAi(){
      if (!G || G.over || G.st.turn===G.player) return;
      G.thinking = true;
      render();
      setTimeout(() => {
        if (!G || G.over) return;
        const m = pickAiMove(G.st, G.level);
        G.thinking = false;
        if (m) doMove(m);
      }, 380);
    }

    function playerMove(m){
      doMove(m);
      if (G && !G.over) maybeAi();
    }

    /* ---------- Interaction ---------- */
    function onSquare(sq){
      if (!G || G.over || G.thinking || G.st.turn!==G.player) return;
      const st = G.st;
      if (G.selected>=0){
        const targets = G.legal.filter(x => x.from===G.selected && x.to===sq);
        if (targets.length){
          if (targets[0].promo){ openPromo(targets); return; }
          playerMove(targets[0]);
          return;
        }
      }
      const p = st.b[sq];
      if (p && colorOf(p)===G.player){ G.selected = sq; }
      else G.selected = -1;
      render();
    }

    function openPromo(targets){
      G.pendingPromo = targets;
      const row = $("chessPromoRow");
      row.innerHTML = "";
      for (const m of targets){
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", m.promo);
        const span = document.createElement("span");
        span.textContent = GLYPH[m.promo];
        span.className = G.player==="w" ? "chess-pcw" : "chess-pcb";
        btn.appendChild(span);
        btn.addEventListener("click", () => {
          $("chessPromoVeil").classList.remove("open");
          G.pendingPromo = null;
          playerMove(m);
        });
        row.appendChild(btn);
      }
      $("chessPromoVeil").classList.add("open");
    }
    $("chessPromoVeil").addEventListener("click", e => {
      if (e.target === e.currentTarget){ e.currentTarget.classList.remove("open"); G.pendingPromo = null; }
    });

    /* ---------- Rendering ---------- */
    function render(){
      if (!G) return;
      const t = T[lang], st = G.st;
      $("chessScoreYou").textContent = score.you;
      $("chessScoreDraw").textContent = score.draw;
      $("chessScoreAi").textContent = score.ai;

      /* status */
      statusEl.className = "chess-status" + (G.thinking ? " thinking" : "");
      let msg;
      if (G.over){
        msg = t[G.result] || "";
        statusEl.classList.add(G.result==="mateYou" ? "win" : G.result==="mateAi" || G.result==="resigned" ? "lose" : "draw");
      } else if (G.thinking){ msg = t.aiTurn; }
      else {
        const chk = inCheck(st, st.turn);
        msg = st.turn===G.player ? (chk ? t.checkYou : t.yourTurn) : t.aiTurn;
        if (st.turn!==G.player && chk) msg = t.checkAi;
      }
      statusText.textContent = msg;

      /* strips: top = the side shown at top */
      const topColor = G.player==="w" ? "b" : "w";
      renderStrip("Top", topColor, t);
      renderStrip("Bottom", G.player, t);

      /* board */
      const flipped = G.player==="b";
      const checkSq = (() => {
        for (const col of ["w","b"]) if (inCheck(st, col)) return kingSq(st.b, col);
        return -1;
      })();
      const targets = G.selected>=0 ? G.legal.filter(x => x.from===G.selected) : [];
      boardEl.innerHTML = "";
      boardEl.classList.toggle("locked", G.over || G.thinking || st.turn!==G.player);
      for (let d=0; d<64; d++){
        const r = flipped ? 7-(d>>3) : (d>>3);
        const c = flipped ? 7-(d&7) : (d&7);
        const i = r*8+c;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chess-sq " + (((r+c)%2===0) ? "light" : "dark");
        btn.setAttribute("role","gridcell");
        btn.setAttribute("aria-label", sqName(i) + (st.b[i] ? " " + st.b[i] : ""));
        btn.dataset.sq = i;
        if (G.lastMove && (G.lastMove.from===i || G.lastMove.to===i)) btn.classList.add("last");
        if (G.selected===i) btn.classList.add("selected");
        if (checkSq===i) btn.classList.add("check");
        const p = st.b[i];
        if (p){
          const span = document.createElement("span");
          span.className = "chess-pc " + colorOf(p);
          span.textContent = GLYPH[p.toUpperCase()];
          btn.appendChild(span);
        }
        const tgt = targets.find(x => x.to===i);
        if (tgt){
          const h = document.createElement("span");
          h.className = "chess-hint" + ((st.b[i] || tgt.ep) ? " cap" : "");
          btn.appendChild(h);
        }
        if (c===0 || r===7){
          if (c===0){ const s=document.createElement("span"); s.className="chess-coord rank"; s.textContent = 8-r; btn.appendChild(s); }
          if (r===7){ const s=document.createElement("span"); s.className="chess-coord file"; s.textContent = FILES[c]; btn.appendChild(s); }
        }
        btn.addEventListener("click", () => onSquare(i));
        boardEl.appendChild(btn);
      }

      /* moves list */
      const mv = $("chessMoves");
      mv.innerHTML = "";
      if (!G.hist.length){
        const e = document.createElement("span");
        e.className = "chess-empty"; e.textContent = t.noMoves;
        mv.appendChild(e);
      } else {
        for (let k=0;k<G.hist.length;k+=2){
          const no = document.createElement("span"); no.className="chess-no"; no.textContent = (k/2+1) + ".";
          mv.appendChild(no);
          const w = document.createElement("span"); w.className = "chess-mv" + (k===G.hist.length-1 ? " cur" : ""); w.textContent = displaySan(G.hist[k].san);
          mv.appendChild(w);
          if (G.hist[k+1]){
            const bl = document.createElement("span"); bl.className = "chess-mv" + (k+1===G.hist.length-1 ? " cur" : ""); bl.textContent = displaySan(G.hist[k+1].san);
            mv.appendChild(bl);
          } else {
            mv.appendChild(document.createElement("span"));
          }
        }
        mv.scrollTop = mv.scrollHeight;
      }

      $("chessBtnUndo").disabled = G.thinking || !G.hist.length;
      $("chessBtnResign").disabled = G.over;
    }

    function displaySan(san){
      if (lang==="en") return san;
      /* SAN is stored canonically (English letters); translate piece letters for FR. */
      return san
        .replace(/^K/, "R").replace(/^Q/, "D").replace(/^R/, "T").replace(/^B/, "F").replace(/^N/, "C")
        .replace(/=K/, "=R").replace(/=Q/, "=D").replace(/=R/, "=T").replace(/=B/, "=F").replace(/=N/, "=C");
    }

    function renderStrip(which, color, t){
      const isPlayer = color===G.player;
      $("chessName"+which).textContent = isPlayer ? t.you : t.hubcreate;
      $("chessAvatar"+which).textContent = isPlayer ? t.you.charAt(0) : "H";
      $("chessStrip"+which).classList.toggle("you", isPlayer);
      const caps = color==="w" ? G.capsW : G.capsB;
      const el = $("chessCaps"+which);
      el.innerHTML = "";
      const order = { Q:0, R:1, B:2, N:3, P:4 };
      const sorted = caps.slice().sort((a,b) => order[a.toUpperCase()]-order[b.toUpperCase()]);
      for (const cp of sorted){
        const s = document.createElement("span");
        s.className = "chess-cp " + colorOf(cp);
        s.textContent = GLYPH[cp.toUpperCase()];
        el.appendChild(s);
      }
      const myVal = caps.reduce((a,p)=>a+VAL[p.toUpperCase()],0);
      const theirVal = (color==="w" ? G.capsB : G.capsW).reduce((a,p)=>a+VAL[p.toUpperCase()],0);
      const diff = myVal - theirVal;
      $("chessLead"+which).textContent = diff>0 ? "+" + Math.round(diff/100) : "";
    }

    /* ---------- Controls ---------- */
    $("chessSegLevel").addEventListener("click", e => {
      const btn = e.target.closest("button"); if (!btn) return;
      document.querySelectorAll("#chessSegLevel button").forEach(b => b.classList.toggle("active", b===btn));
      if (G) G.level = parseInt(btn.dataset.level, 10);
    });
    $("chessSegSide").addEventListener("click", e => {
      const btn = e.target.closest("button"); if (!btn) return;
      document.querySelectorAll("#chessSegSide button").forEach(b => b.classList.toggle("active", b===btn));
      newGame();
    });
    $("chessBtnNew").addEventListener("click", newGame);
    $("chessBtnResign").addEventListener("click", () => {
      if (!G || G.over) return;
      G.over = true; G.result = "resigned";
      if (!G.scored){ G.scored = true; score.ai++; }
      render();
    });
    $("chessBtnUndo").addEventListener("click", () => {
      if (!G || G.thinking || !G.hist.length) return;
      const wasOver = G.over;
      if (wasOver && G.scored){
        if (G.result==="mateYou") score.you--; else if (G.result==="mateAi" || G.result==="resigned") score.ai--; else score.draw--;
      }
      let pops = 0;
      while (G.hist.length && pops<2){
        const entry = G.hist.pop();
        const undo = G.undos.pop();
        const key = posKey(G.st);
        if (G.posCounts[key]) G.posCounts[key]--;
        unmake(G.st, entry.m, undo);
        if (undo.cap){
          const list = G.st.turn==="w" ? G.capsW : G.capsB;
          const ix = list.lastIndexOf(undo.cap);
          if (ix>=0) list.splice(ix,1);
        }
        pops++;
        if (G.st.turn===G.player) break;
      }
      G.over = false; G.scored = false; G.result = null; G.selected = -1;
      G.lastMove = G.hist.length ? G.hist[G.hist.length-1].m : null;
      G.legal = legalMoves(G.st);
      render();
    });

    /* The site switcher owns the language; follow it. lang.js applies
       on click, so re-read the stored choice on a later tick. */
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTimeout(function () {
          const l = siteLang() === "fr" ? "fr" : "en";
          if (l !== lang){ lang = l; render(); }
        }, 60);
      });
    });

    newGame();
})();
