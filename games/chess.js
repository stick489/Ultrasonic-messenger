 /* games/chess.js — Full Rules 1v1 Chess */
(() => {
  if (!document.getElementById('chess-game-styles')) {
    const style = document.createElement('style');
    style.id = 'chess-game-styles';
    style.textContent = `
      .game-card.chess-card { max-width: 375px; }
      .chess-board {
        display: grid; grid-template-columns: repeat(8, 1fr); aspect-ratio: 1; width: 100%;
        border: 2px solid rgba(255,255,255,0.16); border-radius: 10px; overflow: hidden; margin: 0 auto 10px; user-select: none;
      }
      .chess-sq {
        aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
        font-size: 23px; line-height: 1; cursor: pointer; position: relative; border: none; padding: 0;
      }
      .chess-sq.light { background: #33413d; }
      .chess-sq.dark { background: #1e2724; }
      .chess-sq.selected { background: rgba(25,184,107,0.48) !important; }
      .chess-sq.last-move { box-shadow: inset 0 0 0 2px rgba(245,158,11,0.55); }
      .chess-sq.in-check { background: rgba(239,68,68,0.55) !important; }
      .chess-sq.legal-dot::after { content: ""; width: 28%; height: 28%; border-radius: 50%; background: rgba(25,184,107,0.85); position: absolute; }
      .chess-sq.legal-capture::after { content: ""; inset: 3px; border-radius: 50%; border: 2.5px solid rgba(25,184,107,0.9); position: absolute; }
      .chess-piece-w { color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,0.85); }
      .chess-piece-b { color: #f59e0b; text-shadow: 0 1px 3px rgba(0,0,0,0.9); }
      .promo-bar { display: flex; gap: 6px; justify-content: center; margin-bottom: 10px; background: #232c2a; padding: 6px; border-radius: 10px; border: 1px solid rgba(25,184,107,0.45); }
      .promo-btn { background: #17201e; border: 1px solid rgba(255,255,255,0.15); color: #fff; font-size: 20px; width: 38px; height: 38px; border-radius: 8px; cursor: pointer; }
      .promo-btn:hover { border-color: #19b86b; background: #263430; }
      .chess-actions-row { display: flex; gap: 6px; }
    `;
    document.head.appendChild(style);
  }

  const GLYPHS = { wK:'♔', wQ:'♕', wR:'♖', wB:'♗', wN:'♘', wP:'♙', bK:'♚', bQ:'♛', bR:'♜', bB:'♝', bN:'♞', bP:'♟' };
  const uiState = new Map();

  function initialBoard() {
    return [
      ['bR','bN','bB','bQ','bK','bB','bN','bR'],
      ['bP','bP','bP','bP','bP','bP','bP','bP'],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      ['wP','wP','wP','wP','wP','wP','wP','wP'],
      ['wR','wN','wB','wQ','wK','wB','wN','wR']
    ];
  }

  const cloneBoard = (b) => b.map(r => r.slice());
  const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const pColor = (p) => (p ? p[0] : null);
  const pType = (p) => (p ? p[1] : null);

  function findKing(board, color) {
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c] === color + 'K') return [r, c];
    return null;
  }

  function isSquareAttacked(board, tr, tc, byColor) {
    const pRow = tr - (byColor === 'w' ? -1 : 1);
    for (const dc of [-1, 1]) if (inBounds(pRow, tc + dc) && board[pRow][tc + dc] === byColor + 'P') return true;
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      if (inBounds(tr + dr, tc + dc) && board[tr + dr][tc + dc] === byColor + 'N') return true;
    }
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if ((dr || dc) && inBounds(tr + dr, tc + dc) && board[tr + dr][tc + dc] === byColor + 'K') return true;
    }
    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      let r = tr + dr, c = tc + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) { if (pColor(p) === byColor && (pType(p) === 'R' || pType(p) === 'Q')) return true; break; }
        r += dr; c += dc;
      }
    }
    for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
      let r = tr + dr, c = tc + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) { if (pColor(p) === byColor && (pType(p) === 'B' || pType(p) === 'Q')) return true; break; }
        r += dr; c += dc;
      }
    }
    return false;
  }

  function isInCheck(board, color) {
    const k = findKing(board, color);
    return k ? isSquareAttacked(board, k[0], k[1], color === 'w' ? 'b' : 'w') : false;
  }

  function pseudoMoves(state, r, c) {
    const board = state.board, piece = board[r][c];
    if (!piece) return [];
    const color = pColor(piece), type = pType(piece), enemy = color === 'w' ? 'b' : 'w', moves = [];

    if (type === 'P') {
      const dir = color === 'w' ? -1 : 1, startRow = color === 'w' ? 6 : 1, promRow = color === 'w' ? 0 : 7, r1 = r + dir;
      if (inBounds(r1, c) && !board[r1][c]) {
        moves.push({ from: [r, c], to: [r1, c], promotion: r1 === promRow });
        if (r === startRow && !board[r + dir * 2][c]) moves.push({ from: [r, c], to: [r + dir * 2, c], doublePawn: true });
      }
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (!inBounds(r1, nc)) continue;
        if (board[r1][nc] && pColor(board[r1][nc]) === enemy) moves.push({ from: [r, c], to: [r1, nc], promotion: r1 === promRow });
        else if (state.enPassant && state.enPassant[0] === r1 && state.enPassant[1] === nc) moves.push({ from: [r, c], to: [r1, nc], enPassant: true });
      }
    } else if (type === 'N') {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        if (inBounds(r + dr, c + dc) && pColor(board[r + dr][c + dc]) !== color) moves.push({ from: [r, c], to: [r + dr, c + dc] });
      }
    } else if (type === 'B' || type === 'R' || type === 'Q') {
      const dirs = [];
      if (type === 'R' || type === 'Q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
      if (type === 'B' || type === 'Q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (inBounds(nr, nc)) {
          if (!board[nr][nc]) moves.push({ from: [r, c], to: [nr, nc] });
          else { if (pColor(board[nr][nc]) === enemy) moves.push({ from: [r, c], to: [nr, nc] }); break; }
          nr += dr; nc += dc;
        }
      }
    } else if (type === 'K') {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if ((dr || dc) && inBounds(r + dr, c + dc) && pColor(board[r + dr][c + dc]) !== color) moves.push({ from: [r, c], to: [r + dr, c + dc] });
      }
      const home = color === 'w' ? 7 : 0, rights = state.castling || {};
      if (r === home && c === 4 && !isInCheck(board, color)) {
        if ((color === 'w' ? rights.wK : rights.bK) && board[home][7] === color + 'R' && !board[home][5] && !board[home][6] && !isSquareAttacked(board, home, 5, enemy) && !isSquareAttacked(board, home, 6, enemy)) {
          moves.push({ from: [r, c], to: [home, 6], castle: 'K' });
        }
        if ((color === 'w' ? rights.wQ : rights.bQ) && board[home][0] === color + 'R' && !board[home][1] && !board[home][2] && !board[home][3] && !isSquareAttacked(board, home, 3, enemy) && !isSquareAttacked(board, home, 2, enemy)) {
          moves.push({ from: [r, c], to: [home, 2], castle: 'Q' });
        }
      }
    }
    return moves;
  }

  function applyBoard(board, move, promo = 'Q') {
    const next = cloneBoard(board), [fr, fc] = move.from, [tr, tc] = move.to, piece = next[fr][fc];
    next[fr][fc] = null;
    if (move.enPassant) next[fr][tc] = null;
    if (move.castle === 'K') { next[fr][5] = next[fr][7]; next[fr][7] = null; }
    else if (move.castle === 'Q') { next[fr][3] = next[fr][0]; next[fr][0] = null; }
    next[tr][tc] = move.promotion ? (pColor(piece) + promo) : piece;
    return next;
  }

  function legalMovesFrom(state, r, c) {
    if (!state.board[r][c] || pColor(state.board[r][c]) !== state.turn) return [];
    return pseudoMoves(state, r, c).filter(m => !isInCheck(applyBoard(state.board, m, 'Q'), state.turn));
  }

  function allLegalMoves(state, color) {
    const temp = { ...state, turn: color }, all = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (pColor(state.board[r][c]) === color) all.push(...legalMovesFrom(temp, r, c));
    return all;
  }

  function insufficientMaterial(board) {
    const minors = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const t = pType(board[r][c]);
      if (t === 'P' || t === 'R' || t === 'Q') return false;
      if (t === 'B' || t === 'N') minors.push(t);
    }
    return minors.length <= 1;
  }

  function executeMove(ctx, game, move, promo) {
    const [fr, fc] = move.from, [tr, tc] = move.to, moving = game.board[fr][fc], captured = game.board[tr][tc];
    const color = pColor(moving), nextTurn = color === 'w' ? 'b' : 'w';
    const nextBoard = applyBoard(game.board, move, promo);
    const castling = { ...(game.castling || { wK: true, wQ: true, bK: true, bQ: true }) };
    if (moving === 'wK') castling.wK = castling.wQ = false;
    if (moving === 'bK') castling.bK = castling.bQ = false;
    if ((fr === 7 && fc === 0) || (tr === 7 && tc === 0)) castling.wQ = false;
    if ((fr === 7 && fc === 7) || (tr === 7 && tc === 7)) castling.wK = false;
    if ((fr === 0 && fc === 0) || (tr === 0 && tc === 0)) castling.bQ = false;
    if ((fr === 0 && fc === 7) || (tr === 0 && tc === 7)) castling.bK = false;

    const halfMoveClock = (pType(moving) === 'P' || captured || move.enPassant) ? 0 : (game.halfMoveClock || 0) + 1;
    const nextState = {
      ...game, board: nextBoard, turn: nextTurn,
      blackCode: game.blackCode || (color === 'b' ? ctx.myCode : null),
      blackName: color === 'b' ? ctx.myName : game.blackName,
      castling, enPassant: move.doublePawn ? [(fr + tr) / 2, fc] : null,
      halfMoveClock, lastMove: { from: [fr, fc], to: [tr, tc] }
    };

    const oppCheck = isInCheck(nextBoard, nextTurn);
    const oppMoves = allLegalMoves(nextState, nextTurn);
    nextState.inCheck = oppCheck;

    if (oppMoves.length === 0) {
      nextState.status = oppCheck ? 'checkmate' : 'stalemate';
      nextState.winnerText = oppCheck ? `🏆 Checkmate! ${ctx.myName} wins!` : '🤝 Draw by Stalemate!';
    } else if (insufficientMaterial(nextBoard)) {
      nextState.status = 'draw'; nextState.winnerText = '🤝 Draw (Insufficient Material)!';
    } else if (halfMoveClock >= 100) {
      nextState.status = 'draw'; nextState.winnerText = '🤝 Draw (50-Move Rule)!';
    }
    ctx.commit(ctx.activeChatCode, nextState);
  }

  window.GameLoader.register('chess', {
    create(ctx, kind, gameId) {
      return {
        gameId, kind: 'chess', board: initialBoard(), turn: 'w',
        whiteCode: ctx.myCode, whiteName: ctx.myName,
        blackCode: (ctx.chat && !ctx.chat.isGroup) ? ctx.chat.code : null,
        blackName: (ctx.chat && !ctx.chat.isGroup) ? ctx.chat.name : 'Opponent',
        castling: { wK: true, wQ: true, bK: true, bQ: true },
        enPassant: null, halfMoveClock: 0, lastMove: null, inCheck: false, status: 'playing', winnerText: ''
      };
    },

    render(card, game, ctx) {
      card.classList.add('chess-card');
      if (!uiState.has(game.gameId)) uiState.set(game.gameId, { selected: null, pendingPromo: null });
      const ui = uiState.get(game.gameId);

      let mySide = null;
      if (game.whiteCode === ctx.myCode) mySide = 'w';
      else if (game.blackCode === ctx.myCode) mySide = 'b';
      else if (!game.blackCode && game.whiteCode !== ctx.myCode) mySide = 'b';

      const isMyTurn = game.status === 'playing' && mySide === game.turn;
      const flipBoard = mySide === 'b';
      const statusText = game.status !== 'playing'
        ? (game.winnerText || 'Game Over')
        : (isMyTurn
          ? `${game.inCheck ? '⚠️ CHECK! ' : ''}Your turn (${mySide === 'w' ? 'White' : 'Black'})`
          : `${game.inCheck ? '⚠️ Check • ' : ''}${game.turn === 'w' ? game.whiteName : (game.blackName || 'Opponent')}'s turn`);

      const legalMoves = (isMyTurn && ui.selected) ? legalMovesFrom(game, ui.selected[0], ui.selected[1]) : [];
      const checkedKing = game.inCheck ? findKing(game.board, game.turn) : null;

      card.innerHTML = `
        <div class="game-card-header">
          <span class="game-badge">♞ Chess (1v1)</span>
          <span style="font-size:11px;color:var(--muted);">♔ ${ctx.escapeHtml(game.whiteName)} vs ♚ ${ctx.escapeHtml(game.blackName || 'Open')}</span>
        </div>
        <div class="game-status-text">${ctx.escapeHtml(statusText)}</div>
        <div class="promo-slot"></div>
        <div class="chess-board"></div>
        <div class="chess-actions-row">
          ${game.status === 'playing' && mySide ? `<button type="button" class="game-rematch-btn resign-btn" style="background:rgba(239,68,68,0.16);color:#fca5a5;border-color:rgba(239,68,68,0.3);">Resign</button>` : ''}
          ${game.status !== 'playing' ? `<button type="button" class="game-rematch-btn rematch-btn">Rematch (Swap Colors)</button>` : ''}
        </div>
      `;

      if (ui.pendingPromo && isMyTurn) {
        const bar = document.createElement('div');
        bar.className = 'promo-bar';
        ['Q', 'R', 'B', 'N'].forEach(t => {
          const btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'promo-btn'; btn.innerText = GLYPHS[mySide + t];
          btn.onclick = () => { const m = ui.pendingPromo; ui.pendingPromo = null; ui.selected = null; executeMove(ctx, game, m, t); };
          bar.appendChild(btn);
        });
        card.querySelector('.promo-slot').appendChild(bar);
      }

      const boardEl = card.querySelector('.chess-board');
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const r = flipBoard ? 7 - vr : vr, c = flipBoard ? 7 - vc : vc, piece = game.board[r][c];
          const sq = document.createElement('button');
          sq.type = 'button';
          sq.className = 'chess-sq ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
          if (ui.selected && ui.selected[0] === r && ui.selected[1] === c) sq.classList.add('selected');
          if (game.lastMove && ((game.lastMove.from[0] === r && game.lastMove.from[1] === c) || (game.lastMove.to[0] === r && game.lastMove.to[1] === c))) sq.classList.add('last-move');
          if (checkedKing && checkedKing[0] === r && checkedKing[1] === c) sq.classList.add('in-check');
          const matched = legalMoves.find(m => m.to[0] === r && m.to[1] === c);
          if (matched) sq.classList.add(piece || matched.enPassant ? 'legal-capture' : 'legal-dot');
          if (piece) sq.innerHTML = `<span class="${pColor(piece) === 'w' ? 'chess-piece-w' : 'chess-piece-b'}">${GLYPHS[piece]}</span>`;

          sq.onclick = () => {
            if (!isMyTurn) return;
            ui.pendingPromo = null;
            if (matched) {
              if (matched.promotion) { ui.pendingPromo = matched; ctx.rerender(); return; }
              ui.selected = null;
              executeMove(ctx, game, matched, 'Q');
              return;
            }
            if (piece && pColor(piece) === mySide) {
              ui.selected = (ui.selected && ui.selected[0] === r && ui.selected[1] === c) ? null : [r, c];
              ctx.rerender();
            } else if (ui.selected) { ui.selected = null; ctx.rerender(); }
          };
          boardEl.appendChild(sq);
        }
      }

      const resignBtn = card.querySelector('.resign-btn');
      if (resignBtn) resignBtn.onclick = () => {
        if (!confirm('Resign this chess match?')) return;
        const winnerName = mySide === 'w' ? (game.blackName || 'Black') : game.whiteName;
        ctx.commit(ctx.activeChatCode, { ...game, status: 'resigned', winnerText: `🏳️ ${ctx.myName} resigned • ${winnerName} wins!` });
      };

      const rematchBtn = card.querySelector('.rematch-btn');
      if (rematchBtn) rematchBtn.onclick = () => {
        uiState.delete(game.gameId);
        ctx.commit(ctx.activeChatCode, {
          gameId: game.gameId, kind: 'chess', board: initialBoard(), turn: 'w',
          whiteCode: game.blackCode || ctx.myCode, whiteName: game.blackName || ctx.myName,
          blackCode: game.whiteCode, blackName: game.whiteName,
          castling: { wK: true, wQ: true, bK: true, bQ: true }, enPassant: null, halfMoveClock: 0, lastMove: null, inCheck: false, status: 'playing', winnerText: ''
        });
      };
    }
  });
})();
