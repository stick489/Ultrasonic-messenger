window.ChatGames = (() => {
  let ctx = null;

  const TRIVIA_BANK = [
    { q: "What is the hardest natural substance on Earth?", opts: ["Titanium", "Diamond", "Quartz", "Obsidian"], ans: 1 },
    { q: "Which planet in our solar system has the most moons?", opts: ["Jupiter", "Uranus", "Saturn", "Neptune"], ans: 2 },
    { q: "What does HTTP stand for?", opts: ["HyperText Transfer Protocol", "High-Tech Transmission Path", "Host Terminal Transfer Process", "Hyperlink Text Transport"], ans: 0 },
    { q: "Which element has the chemical symbol 'Au'?", opts: ["Silver", "Argon", "Gold", "Aluminum"], ans: 2 },
    { q: "In what year did the first human land on the Moon?", opts: ["1965", "1969", "1971", "1973"], ans: 1 },
    { q: "Which ocean is the deepest on Earth?", opts: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"], ans: 3 },
    { q: "How many bones are in the adult human body?", opts: ["186", "206", "226", "246"], ans: 1 },
    { q: "What is the speed of light in a vacuum (approx.)?", opts: ["300,000 km/s", "150,000 km/s", "30,000 km/s", "3,000,000 km/s"], ans: 0 },
    { q: "Which country invented paper?", opts: ["Egypt", "Greece", "China", "India"], ans: 2 },
    { q: "What is the smallest prime number?", opts: ["0", "1", "2", "3"], ans: 2 },
    { q: "Which gas makes up about 78% of Earth's atmosphere?", opts: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Argon"], ans: 2 },
    { q: "Who painted the 'Mona Lisa'?", opts: ["Michelangelo", "Leonardo da Vinci", "Raphael", "Vincent van Gogh"], ans: 1 }
  ];

  const CHESS_GLYPHS = {
    wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
    bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟'
  };

  /* =========================================================================
     CHESS RULES ENGINE (Full FIDE Rules: Castling, En Passant, Promotion,
     Check/Checkmate, Stalemate, 50-Move Rule, Insufficient Material)
     ========================================================================= */
  function createInitialChessBoard() {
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

  function cloneBoard(board) {
    return board.map(row => row.slice());
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function pieceColor(p) {
    return p ? p[0] : null;
  }

  function pieceType(p) {
    return p ? p[1] : null;
  }

  function findKing(board, color) {
    const target = color + 'K';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] === target) return [r, c];
      }
    }
    return null;
  }

  function isSquareAttacked(board, targetR, targetC, byColor) {
    // 1. Pawn attacks
    const pawnDir = byColor === 'w' ? -1 : 1;
    const pawnRow = targetR - pawnDir;
    for (const dc of [-1, 1]) {
      const pc = targetC + dc;
      if (inBounds(pawnRow, pc) && board[pawnRow][pc] === byColor + 'P') return true;
    }

    // 2. Knight attacks
    const knightDeltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (const [dr, dc] of knightDeltas) {
      const nr = targetR + dr, nc = targetC + dc;
      if (inBounds(nr, nc) && board[nr][nc] === byColor + 'N') return true;
    }

    // 3. King attacks
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = targetR + dr, kc = targetC + dc;
        if (inBounds(kr, kc) && board[kr][kc] === byColor + 'K') return true;
      }
    }

    // 4. Orthogonal rays (Rook / Queen)
    const ortho = [[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of ortho) {
      let r = targetR + dr, c = targetC + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (pieceColor(p) === byColor && (pieceType(p) === 'R' || pieceType(p) === 'Q')) return true;
          break;
        }
        r += dr; c += dc;
      }
    }

    // 5. Diagonal rays (Bishop / Queen)
    const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (const [dr, dc] of diag) {
      let r = targetR + dr, c = targetC + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (pieceColor(p) === byColor && (pieceType(p) === 'B' || pieceType(p) === 'Q')) return true;
          break;
        }
        r += dr; c += dc;
      }
    }

    return false;
  }

  function isInCheck(board, color) {
    const kingPos = findKing(board, color);
    if (!kingPos) return false;
    const enemy = color === 'w' ? 'b' : 'w';
    return isSquareAttacked(board, kingPos[0], kingPos[1], enemy);
  }

  function generatePseudoMoves(state, r, c) {
    const board = state.board;
    const piece = board[r][c];
    if (!piece) return [];
    const color = pieceColor(piece);
    const type = pieceType(piece);
    const enemy = color === 'w' ? 'b' : 'w';
    const moves = [];

    if (type === 'P') {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      const promRow = color === 'w' ? 0 : 7;

      // Single step forward
      const r1 = r + dir;
      if (inBounds(r1, c) && !board[r1][c]) {
        moves.push({ from: [r, c], to: [r1, c], promotion: r1 === promRow });
        // Double step from starting rank
        const r2 = r + dir * 2;
        if (r === startRow && !board[r2][c]) {
          moves.push({ from: [r, c], to: [r2, c], doublePawn: true });
        }
      }

      // Captures & En Passant
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (!inBounds(r1, nc)) continue;
        const target = board[r1][nc];
        if (target && pieceColor(target) === enemy) {
          moves.push({ from: [r, c], to: [r1, nc], promotion: r1 === promRow });
        } else if (state.enPassant && state.enPassant[0] === r1 && state.enPassant[1] === nc) {
          moves.push({ from: [r, c], to: [r1, nc], enPassant: true });
        }
      }
    } else if (type === 'N') {
      const deltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (const [dr, dc] of deltas) {
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && pieceColor(board[nr][nc]) !== color) {
          moves.push({ from: [r, c], to: [nr, nc] });
        }
      }
    } else if (type === 'B' || type === 'R' || type === 'Q') {
      const dirs = [];
      if (type === 'R' || type === 'Q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
      if (type === 'B' || type === 'Q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!target) {
            moves.push({ from: [r, c], to: [nr, nc] });
          } else {
            if (pieceColor(target) === enemy) moves.push({ from: [r, c], to: [nr, nc] });
            break;
          }
          nr += dr; nc += dc;
        }
      }
    } else if (type === 'K') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && pieceColor(board[nr][nc]) !== color) {
            moves.push({ from: [r, c], to: [nr, nc] });
          }
        }
      }

      // Castling (Kingside & Queenside)
      const homeRow = color === 'w' ? 7 : 0;
      const rights = state.castling || {};
      if (r === homeRow && c === 4 && !isInCheck(board, color)) {
        // Kingside (O-O)
        const kRight = color === 'w' ? rights.wK : rights.bK;
        if (kRight && board[homeRow][7] === color + 'R' && !board[homeRow][5] && !board[homeRow][6]) {
          if (!isSquareAttacked(board, homeRow, 5, enemy) && !isSquareAttacked(board, homeRow, 6, enemy)) {
            moves.push({ from: [r, c], to: [homeRow, 6], castle: 'K' });
          }
        }
        // Queenside (O-O-O)
        const qRight = color === 'w' ? rights.wQ : rights.bQ;
        if (qRight && board[homeRow][0] === color + 'R' && !board[homeRow][1] && !board[homeRow][2] && !board[homeRow][3]) {
          if (!isSquareAttacked(board, homeRow, 3, enemy) && !isSquareAttacked(board, homeRow, 2, enemy)) {
            moves.push({ from: [r, c], to: [homeRow, 2], castle: 'Q' });
          }
        }
      }
    }

    return moves;
  }

  function applyMoveToBoard(board, move, promoPiece = 'Q') {
    const next = cloneBoard(board);
    const [fr, fc] = move.from;
    const [tr, tc] = move.to;
    const piece = next[fr][fc];
    const color = pieceColor(piece);

    next[fr][fc] = null;

    if (move.enPassant) {
      next[fr][tc] = null; // Remove captured enemy pawn
    }

    if (move.castle === 'K') {
      next[fr][5] = next[fr][7];
      next[fr][7] = null;
    } else if (move.castle === 'Q') {
      next[fr][3] = next[fr][0];
      next[fr][0] = null;
    }

    if (move.promotion) {
      next[tr][tc] = color + (promoPiece || 'Q');
    } else {
      next[tr][tc] = piece;
    }

    return next;
  }

  function getLegalMovesFrom(state, r, c) {
    const piece = state.board[r][c];
    if (!piece || pieceColor(piece) !== state.turn) return [];
    const color = state.turn;
    const pseudo = generatePseudoMoves(state, r, c);
    return pseudo.filter(m => {
      const testBoard = applyMoveToBoard(state.board, m, 'Q');
      return !isInCheck(testBoard, color);
    });
  }

  function getAllLegalMoves(state, color) {
    const temp = { ...state, turn: color };
    const all = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (pieceColor(state.board[r][c]) === color) {
          all.push(...getLegalMovesFrom(temp, r, c));
        }
      }
    }
    return all;
  }

  function isInsufficientMaterial(board) {
    const minors = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const t = pieceType(p);
        if (t === 'P' || t === 'R' || t === 'Q') return false;
        if (t === 'B' || t === 'N') minors.push(p);
      }
    }
    return minors.length <= 1; // K vs K, K+B vs K, or K+N vs K
  }

  /* =========================================================================
     MODAL BINDINGS & DYNAMIC CHESS OPTION INJECTION
     ========================================================================= */
  function openGamesModal() {
    if (!ctx || !ctx.getActiveChatCode()) return;
    const modal = document.getElementById('gamesModal');
    if (modal) modal.classList.remove('hidden');
  }

  function closeGamesModal() {
    const modal = document.getElementById('gamesModal');
    if (modal) modal.classList.add('hidden');
  }

  function injectChessCardIfMissing() {
    const list = document.querySelector('#gamesModal .game-picker-list');
    if (!list || document.getElementById('startChessBtn')) return;

    const card = document.createElement('div');
    card.className = 'game-pick-card';
    card.id = 'startChessBtn';
    card.innerHTML = `
      <div class="game-pick-icon">♞</div>
      <div class="game-pick-info">
        <strong>Chess (1v1 Full Rules)</strong>
        <span>Castling, En Passant, Promotion, Check &amp; Checkmate</span>
      </div>
    `;
    list.insertBefore(card, list.firstChild);
  }

  function injectChessStylesIfMissing() {
    if (document.getElementById('chessDynamicStyles')) return;
    const style = document.createElement('style');
    style.id = 'chessDynamicStyles';
    style.textContent = `
      .chess-card { max-width: 370px !important; }
      .chess-board {
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        aspect-ratio: 1;
        width: 100%;
        border: 2px solid rgba(255,255,255,0.16);
        border-radius: 10px;
        overflow: hidden;
        margin: 0 auto 10px;
        user-select: none;
      }
      .chess-sq {
        aspect-ratio: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 23px;
        line-height: 1;
        cursor: pointer;
        position: relative;
        border: none;
        padding: 0;
      }
      .chess-sq.light { background: #33413d; }
      .chess-sq.dark { background: #1e2724; }
      .chess-sq.selected { background: rgba(25, 184, 107, 0.48) !important; }
      .chess-sq.last-move { box-shadow: inset 0 0 0 2px rgba(245, 158, 11, 0.55); }
      .chess-sq.in-check { background: rgba(239, 68, 68, 0.55) !important; }
      .chess-sq.legal-dot::after {
        content: "";
        width: 28%;
        height: 28%;
        border-radius: 50%;
        background: rgba(25, 184, 107, 0.85);
        position: absolute;
      }
      .chess-sq.legal-capture::after {
        content: "";
        inset: 3px;
        border-radius: 50%;
        border: 2.5px solid rgba(25, 184, 107, 0.9);
        position: absolute;
      }
      .chess-piece-w { color: #ffffff; text-shadow: 0 1px 3px rgba(0,0,0,0.85); }
      .chess-piece-b { color: #f59e0b; text-shadow: 0 1px 3px rgba(0,0,0,0.9); }
      .promo-bar {
        display: flex;
        gap: 6px;
        justify-content: center;
        margin-bottom: 10px;
        background: #232c2a;
        padding: 6px;
        border-radius: 10px;
        border: 1px solid rgba(25, 184, 107, 0.45);
      }
      .promo-btn {
        background: #17201e;
        border: 1px solid rgba(255,255,255,0.15);
        color: #fff;
        font-size: 20px;
        width: 38px;
        height: 38px;
        border-radius: 8px;
        cursor: pointer;
      }
      .promo-btn:hover { border-color: #19b86b; background: #263430; }
      .chess-actions-row { display: flex; gap: 6px; }
    `;
    document.head.appendChild(style);
  }

  function bindUiControls() {
    injectChessStylesIfMissing();
    injectChessCardIfMissing();

    const openBtn = document.getElementById('openGamesBtn');
    if (openBtn && !openBtn.dataset.gamesBound) {
      openBtn.dataset.gamesBound = '1';
      openBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openGamesModal();
      });
    }

    const closeBtn = document.getElementById('closeGamesModalBtn');
    if (closeBtn && !closeBtn.dataset.gamesBound) {
      closeBtn.dataset.gamesBound = '1';
      closeBtn.addEventListener('click', closeGamesModal);
    }

    const modal = document.getElementById('gamesModal');
    if (modal && !modal.dataset.gamesBound) {
      modal.dataset.gamesBound = '1';
      modal.addEventListener('click', (e) => {
        if (e.target.id === 'gamesModal') closeGamesModal();
      });
    }

    const bindStart = (id, kind) => {
      const el = document.getElementById(id);
      if (el && !el.dataset.gamesBound) {
        el.dataset.gamesBound = '1';
        el.addEventListener('click', () => startNewGame(kind));
      }
    };
    bindStart('startChessBtn', 'chess');
    bindStart('startTttBtn', 'ttt');
    bindStart('startC4Btn', 'c4');
    bindStart('startTriviaBtn', 'trivia');
  }

  /* =========================================================================
     GAME CREATION & SYNC ENGINE
     ========================================================================= */
  function startNewGame(kind) {
    const chatCode = ctx.getActiveChatCode();
    if (!chatCode) return;
    const chat = ctx.chats.get(chatCode);
    if (!chat) return;

    closeGamesModal();

    const myCode = ctx.getMyCode();
    const myName = ctx.getMySafeName();
    const gameId = `game_${myCode}_${Date.now()}_${ctx.generateRandomSuffix()}`;

    let gameState = null;

    if (kind === 'chess') {
      gameState = {
        gameId,
        kind: 'chess',
        board: createInitialChessBoard(),
        turn: 'w',
        whiteCode: myCode,
        whiteName: myName,
        blackCode: chat.isGroup ? null : chatCode,
        blackName: chat.isGroup ? 'Opponent' : chat.name,
        castling: { wK: true, wQ: true, bK: true, bQ: true },
        enPassant: null,
        halfMoveClock: 0,
        lastMove: null,
        inCheck: false,
        status: 'playing',
        winnerText: ''
      };
    } else if (kind === 'ttt') {
      gameState = {
        gameId,
        kind: 'ttt',
        board: Array(9).fill(''),
        turn: 'X',
        p1Code: myCode,
        p1Name: myName,
        p2Code: chat.isGroup ? null : chatCode,
        p2Name: chat.isGroup ? 'Opponent' : chat.name,
        winner: null,
        draw: false
      };
    } else if (kind === 'c4') {
      gameState = {
        gameId,
        kind: 'c4',
        board: Array(42).fill(0),
        turn: 1,
        p1Code: myCode,
        p1Name: myName,
        p2Code: chat.isGroup ? null : chatCode,
        p2Name: chat.isGroup ? 'Opponent' : chat.name,
        winner: 0,
        draw: false
      };
    } else if (kind === 'trivia') {
      const qObj = TRIVIA_BANK[Math.floor(Math.random() * TRIVIA_BANK.length)];
      gameState = {
        gameId,
        kind: 'trivia',
        question: qObj.q,
        options: qObj.opts,
        correctIdx: qObj.ans,
        answers: {}
      };
    }

    if (!gameState) return;
    upsertGameMessage(chatCode, gameState, false);
    broadcastGameState(chatCode, gameState);
  }

  function broadcastGameState(chatCode, gameState) {
    const chat = ctx.chats.get(chatCode);
    if (!chat) return;
    const topic = chat.isGroup
      ? ctx.GROUP_TOPIC_PREFIX + chatCode
      : ctx.TOPIC_PREFIX + chatCode;

    ctx.sendPublishPacket(topic, JSON.stringify({
      type: 'GAME_SYNC',
      from: ctx.getMyCode(),
      name: ctx.getMySafeName(),
      game: gameState
    }));
  }

  function upsertGameMessage(chatCode, gameState, isIncoming) {
    const chat = ctx.chats.get(chatCode);
    if (!chat) return;

    const labelMap = {
      chess: '♟️ Chess match',
      ttt: '🎮 Tic-Tac-Toe game',
      c4: '🟢 Connect 4 game',
      trivia: '🧠 Quick Trivia'
    };
    const label = labelMap[gameState.kind] || '🎮 Mini-game';

    const existing = chat.messages.find(
      m => m.type === 'game' && m.game && m.game.gameId === gameState.gameId
    );

    if (existing) {
      existing.game = gameState;
      existing.text = label;
    } else {
      chat.messages.push({
        id: gameState.gameId,
        type: 'game',
        text: label,
        time: ctx.formatTimeNow(),
        game: gameState
      });
      if (isIncoming && ctx.getActiveChatCode() !== chatCode) {
        chat.unread = (chat.unread || 0) + 1;
      }
    }

    ctx.persistCurrentAccount();
    ctx.renderChatList();
    if (ctx.getActiveChatCode() === chatCode) {
      ctx.renderActiveChat();
    }
  }

  function handleIncomingSync(chatCode, data) {
    if (!data || !data.game || !data.game.gameId) return;
    const chat = ctx.chats.get(chatCode);
    if (!chat) return;

    const alreadyExists = chat.messages.some(
      m => m.type === 'game' && m.game && m.game.gameId === data.game.gameId
    );

    upsertGameMessage(chatCode, data.game, true);

    if (!alreadyExists) {
      const senderName = ctx.getSafeDisplayName(data.name, data.from);
      ctx.triggerVisualAlert(chatCode, `${senderName} started a game`, `Tap to play ${data.game.kind.toUpperCase()}`);
    }
  }

  /* =========================================================================
     CARD RENDERERS
     ========================================================================= */
  function renderGameCard(game) {
    const card = document.createElement('div');
    card.className = 'game-card' + (game.kind === 'chess' ? ' chess-card' : '');

    if (game.kind === 'chess') renderChess(card, game);
    else if (game.kind === 'ttt') renderTicTacToe(card, game);
    else if (game.kind === 'c4') renderConnect4(card, game);
    else if (game.kind === 'trivia') renderTrivia(card, game);

    return card;
  }

  /* --- 1. CHESS UI & MOVE EXECUTION --- */
  const chessUiState = new Map(); // gameId -> { selected: [r,c] | null, pendingPromo: move | null }

  function renderChess(card, game) {
    const myCode = ctx.getMyCode();
    const myName = ctx.getMySafeName();
    const chatCode = ctx.getActiveChatCode();

    if (!chessUiState.has(game.gameId)) {
      chessUiState.set(game.gameId, { selected: null, pendingPromo: null });
    }
    const ui = chessUiState.get(game.gameId);

    let mySide = null;
    if (game.whiteCode === myCode) mySide = 'w';
    else if (game.blackCode === myCode) mySide = 'b';
    else if (!game.blackCode && game.whiteCode !== myCode) mySide = 'b';

    const isMyTurn = game.status === 'playing' && mySide === game.turn;
    const flipBoard = mySide === 'b';

    let statusText = '';
    if (game.status !== 'playing') {
      statusText = game.winnerText || 'Game Over';
    } else if (isMyTurn) {
      statusText = (game.inCheck ? '⚠️ CHECK! ' : '') + `Your turn (${mySide === 'w' ? 'White' : 'Black'})`;
    } else {
      const waitName = game.turn === 'w' ? game.whiteName : (game.blackName || 'Opponent');
      statusText = (game.inCheck ? '⚠️ Check • ' : '') + `${waitName}'s turn (${game.turn === 'w' ? 'White' : 'Black'})`;
    }

    const legalMoves = (isMyTurn && ui.selected)
      ? getLegalMovesFrom(game, ui.selected[0], ui.selected[1])
      : [];

    const checkedKing = game.inCheck ? findKing(game.board, game.turn) : null;

    card.innerHTML = `
      <div class="game-card-header">
        <span class="game-badge">♞ Chess (1v1)</span>
        <span style="font-size:11px; color:var(--muted);">
          ♔ ${ctx.escapeHtml(game.whiteName)} vs ♚ ${ctx.escapeHtml(game.blackName || 'Open')}
        </span>
      </div>
      <div class="game-status-text">${ctx.escapeHtml(statusText)}</div>
      <div class="promo-slot"></div>
      <div class="chess-board"></div>
      <div class="chess-actions-row">
        ${game.status === 'playing' && mySide
          ? `<button type="button" class="game-rematch-btn resign-btn" style="background:rgba(239,68,68,0.16); color:#fca5a5; border-color:rgba(239,68,68,0.3);">Resign</button>`
          : ''}
        ${game.status !== 'playing'
          ? `<button type="button" class="game-rematch-btn rematch-btn">Rematch (Swap Colors)</button>`
          : ''}
      </div>
    `;

    // Promotion chooser if pawn reached last rank
    if (ui.pendingPromo && isMyTurn) {
      const promoSlot = card.querySelector('.promo-slot');
      const bar = document.createElement('div');
      bar.className = 'promo-bar';
      ['Q', 'R', 'B', 'N'].forEach(pType => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'promo-btn';
        btn.title = 'Promote to ' + pType;
        btn.innerText = CHESS_GLYPHS[mySide + pType];
        btn.onclick = () => {
          const move = ui.pendingPromo;
          ui.pendingPromo = null;
          ui.selected = null;
          executeChessMove(chatCode, game, move, pType, myCode, myName);
        };
        bar.appendChild(btn);
      });
      promoSlot.appendChild(bar);
    }

    const boardEl = card.querySelector('.chess-board');
    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const r = flipBoard ? 7 - vr : vr;
        const c = flipBoard ? 7 - vc : vc;
        const piece = game.board[r][c];
        const sq = document.createElement('button');
        sq.type = 'button';
        sq.className = 'chess-sq ' + ((r + c) % 2 === 0 ? 'light' : 'dark');

        if (ui.selected && ui.selected[0] === r && ui.selected[1] === c) {
          sq.classList.add('selected');
        }
        if (game.lastMove && ((game.lastMove.from[0] === r && game.lastMove.from[1] === c) || (game.lastMove.to[0] === r && game.lastMove.to[1] === c))) {
          sq.classList.add('last-move');
        }
        if (checkedKing && checkedKing[0] === r && checkedKing[1] === c) {
          sq.classList.add('in-check');
        }

        const matchedMove = legalMoves.find(m => m.to[0] === r && m.to[1] === c);
        if (matchedMove) {
          sq.classList.add(piece || matchedMove.enPassant ? 'legal-capture' : 'legal-dot');
        }

        if (piece) {
          const span = document.createElement('span');
          span.className = pieceColor(piece) === 'w' ? 'chess-piece-w' : 'chess-piece-b';
          span.innerText = CHESS_GLYPHS[piece];
          sq.appendChild(span);
        }

        sq.onclick = () => {
          if (!isMyTurn) return;
          ui.pendingPromo = null;

          // If clicked a legal destination square -> execute move
          if (matchedMove) {
            if (matchedMove.promotion) {
              ui.pendingPromo = matchedMove;
              ctx.renderActiveChat();
              return;
            }
            ui.selected = null;
            executeChessMove(chatCode, game, matchedMove, 'Q', myCode, myName);
            return;
          }

          // Select own piece
          if (piece && pieceColor(piece) === mySide) {
            ui.selected = (ui.selected && ui.selected[0] === r && ui.selected[1] === c) ? null : [r, c];
            ctx.renderActiveChat();
          } else if (ui.selected) {
            ui.selected = null;
            ctx.renderActiveChat();
          }
        };

        boardEl.appendChild(sq);
      }
    }

    const resignBtn = card.querySelector('.resign-btn');
    if (resignBtn) {
      resignBtn.onclick = () => {
        if (!confirm('Resign this chess match?')) return;
        const winnerName = mySide === 'w' ? (game.blackName || 'Black') : game.whiteName;
        const updated = {
          ...game,
          status: 'resigned',
          winnerText: `🏳️ ${myName} resigned • ${winnerName} wins!`
        };
        upsertGameMessage(chatCode, updated, false);
        broadcastGameState(chatCode, updated);
      };
    }

    const rematchBtn = card.querySelector('.rematch-btn');
    if (rematchBtn) {
      rematchBtn.onclick = () => {
        const reset = {
          gameId: game.gameId,
          kind: 'chess',
          board: createInitialChessBoard(),
          turn: 'w',
          whiteCode: game.blackCode || myCode,
          whiteName: game.blackName || myName,
          blackCode: game.whiteCode,
          blackName: game.whiteName,
          castling: { wK: true, wQ: true, bK: true, bQ: true },
          enPassant: null,
          halfMoveClock: 0,
          lastMove: null,
          inCheck: false,
          status: 'playing',
          winnerText: ''
        };
        chessUiState.delete(game.gameId);
        upsertGameMessage(chatCode, reset, false);
        broadcastGameState(chatCode, reset);
      };
    }
  }

  function executeChessMove(chatCode, game, move, promoPiece, myCode, myName) {
    const [fr, fc] = move.from;
    const [tr, tc] = move.to;
    const movingPiece = game.board[fr][fc];
    const capturedPiece = game.board[tr][tc];
    const color = pieceColor(movingPiece);
    const nextTurn = color === 'w' ? 'b' : 'w';

    const nextBoard = applyMoveToBoard(game.board, move, promoPiece);

    // Update castling rights
    const castling = { ...(game.castling || { wK: true, wQ: true, bK: true, bQ: true }) };
    if (movingPiece === 'wK') { castling.wK = false; castling.wQ = false; }
    if (movingPiece === 'bK') { castling.bK = false; castling.bQ = false; }
    if ((fr === 7 && fc === 0) || (tr === 7 && tc === 0)) castling.wQ = false;
    if ((fr === 7 && fc === 7) || (tr === 7 && tc === 7)) castling.wK = false;
    if ((fr === 0 && fc === 0) || (tr === 0 && tc === 0)) castling.bQ = false;
    if ((fr === 0 && fc === 7) || (tr === 0 && tc === 7)) castling.bK = false;

    // Update En Passant target square
    const enPassant = move.doublePawn ? [(fr + tr) / 2, fc] : null;

    // 50-move rule clock
    const halfMoveClock = (pieceType(movingPiece) === 'P' || capturedPiece || move.enPassant)
      ? 0
      : (game.halfMoveClock || 0) + 1;

    const nextState = {
      ...game,
      board: nextBoard,
      turn: nextTurn,
      blackCode: game.blackCode || (color === 'b' ? myCode : null),
      blackName: color === 'b' ? myName : game.blackName,
      castling,
      enPassant,
      halfMoveClock,
      lastMove: { from: [fr, fc], to: [tr, tc] }
    };

    const opponentInCheck = isInCheck(nextBoard, nextTurn);
    const opponentLegalMoves = getAllLegalMoves(nextState, nextTurn);
    nextState.inCheck = opponentInCheck;

    if (opponentLegalMoves.length === 0) {
      if (opponentInCheck) {
        nextState.status = 'checkmate';
        nextState.winnerText = `🏆 Checkmate! ${myName} wins!`;
      } else {
        nextState.status = 'stalemate';
        nextState.winnerText = '🤝 Draw by Stalemate!';
      }
    } else if (isInsufficientMaterial(nextBoard)) {
      nextState.status = 'draw';
      nextState.winnerText = '🤝 Draw (Insufficient Material)!';
    } else if (halfMoveClock >= 100) {
      nextState.status = 'draw';
      nextState.winnerText = '🤝 Draw (50-Move Rule)!';
    }

    upsertGameMessage(chatCode, nextState, false);
    broadcastGameState(chatCode, nextState);
  }

  /* --- 2. TIC-TAC-TOE --- */
  function checkTttWinner(b) {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a, c, d] of lines) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return null;
  }

  function renderTicTacToe(card, game) {
    const myCode = ctx.getMyCode();
    const myName = ctx.getMySafeName();
    const chatCode = ctx.getActiveChatCode();

    let myMark = null;
    if (game.p1Code === myCode) myMark = 'X';
    else if (game.p2Code === myCode) myMark = 'O';
    else if (!game.p2Code && game.p1Code !== myCode) myMark = 'O';

    const isOver = Boolean(game.winner || game.draw);
    const isMyTurn = !isOver && myMark === game.turn;

    let statusText = '';
    if (game.winner) {
      const winnerName = game.winner === 'X' ? game.p1Name : (game.p2Name || 'Player O');
      statusText = `🏆 ${winnerName} (${game.winner}) wins!`;
    } else if (game.draw) {
      statusText = "🤝 It's a draw!";
    } else if (isMyTurn) {
      statusText = `Your turn (${myMark})`;
    } else {
      const waitingName = game.turn === 'X' ? game.p1Name : (game.p2Name || 'Opponent');
      statusText = `Waiting for ${waitingName} (${game.turn})...`;
    }

    card.innerHTML = `
      <div class="game-card-header">
        <span class="game-badge">❌ Tic-Tac-Toe</span>
        <span style="font-size:11px; color:var(--muted);">X vs O</span>
      </div>
      <div class="game-status-text">${ctx.escapeHtml(statusText)}</div>
      <div class="ttt-grid"></div>
      ${isOver ? `<button type="button" class="game-rematch-btn">Play Again</button>` : ''}
    `;

    const grid = card.querySelector('.ttt-grid');
    game.board.forEach((cell, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ttt-cell' + (cell === 'X' ? ' x-mark' : cell === 'O' ? ' o-mark' : '');
      btn.innerText = cell;
      btn.disabled = !isMyTurn || cell !== '';
      btn.onclick = () => {
        if (!isMyTurn || game.board[idx] !== '') return;
        const nextBoard = game.board.slice();
        nextBoard[idx] = myMark;
        const win = checkTttWinner(nextBoard);
        const isDraw = !win && nextBoard.every(v => v !== '');

        const updated = {
          ...game,
          board: nextBoard,
          p2Code: game.p2Code || (myMark === 'O' ? myCode : null),
          p2Name: myMark === 'O' ? myName : game.p2Name,
          turn: myMark === 'X' ? 'O' : 'X',
          winner: win,
          draw: isDraw
        };
        upsertGameMessage(chatCode, updated, false);
        broadcastGameState(chatCode, updated);
      };
      grid.appendChild(btn);
    });

    if (isOver) {
      card.querySelector('.game-rematch-btn').onclick = () => {
        const reset = {
          ...game,
          board: Array(9).fill(''),
          turn: 'X',
          winner: null,
          draw: false
        };
        upsertGameMessage(chatCode, reset, false);
        broadcastGameState(chatCode, reset);
      };
    }
  }

  /* --- 3. CONNECT 4 --- */
  function checkC4Winner(b) {
    const idx = (r, c) => r * 7 + c;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 7; c++) {
        const p = b[idx(r, c)];
        if (!p) continue;
        if (c + 3 < 7 && p === b[idx(r,c+1)] && p === b[idx(r,c+2)] && p === b[idx(r,c+3)]) return p;
        if (r + 3 < 6 && p === b[idx(r+1,c)] && p === b[idx(r+2,c)] && p === b[idx(r+3,c)]) return p;
        if (r + 3 < 6 && c + 3 < 7 && p === b[idx(r+1,c+1)] && p === b[idx(r+2,c+2)] && p === b[idx(r+3,c+3)]) return p;
        if (r - 3 >= 0 && c + 3 < 7 && p === b[idx(r-1,c+1)] && p === b[idx(r-2,c+2)] && p === b[idx(r-3,c+3)]) return p;
      }
    }
    return 0;
  }

  function renderConnect4(card, game) {
    const myCode = ctx.getMyCode();
    const myName = ctx.getMySafeName();
    const chatCode = ctx.getActiveChatCode();

    let myPlayer = 0;
    if (game.p1Code === myCode) myPlayer = 1;
    else if (game.p2Code === myCode) myPlayer = 2;
    else if (!game.p2Code && game.p1Code !== myCode) myPlayer = 2;

    const isOver = Boolean(game.winner || game.draw);
    const isMyTurn = !isOver && myPlayer === game.turn;

    let statusText = '';
    if (game.winner) {
      const winnerName = game.winner === 1 ? game.p1Name : (game.p2Name || 'Amber');
      statusText = `🏆 ${winnerName} wins Connect 4!`;
    } else if (game.draw) {
      statusText = "🤝 Board full — Draw!";
    } else if (isMyTurn) {
      statusText = `Your turn (${myPlayer === 1 ? '🟢 Emerald' : '🟡 Amber'})`;
    } else {
      const waitingName = game.turn === 1 ? game.p1Name : (game.p2Name || 'Opponent');
      statusText = `Waiting for ${waitingName}...`;
    }

    card.innerHTML = `
      <div class="game-card-header">
        <span class="game-badge">🟢 Connect 4</span>
        <span style="font-size:11px; color:var(--muted);">🟢 vs 🟡</span>
      </div>
      <div class="game-status-text">${ctx.escapeHtml(statusText)}</div>
      <div class="c4-grid"></div>
      ${isOver ? `<button type="button" class="game-rematch-btn">Play Again</button>` : ''}
    `;

    const grid = card.querySelector('.c4-grid');
    for (let i = 0; i < 42; i++) {
      const col = i % 7;
      const val = game.board[i];
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'c4-cell' + (val === 1 ? ' p1' : val === 2 ? ' p2' : '');
      cell.disabled = !isMyTurn || game.board[col] !== 0;

      cell.onclick = () => {
        if (!isMyTurn) return;
        let dropIdx = -1;
        for (let r = 5; r >= 0; r--) {
          if (game.board[r * 7 + col] === 0) {
            dropIdx = r * 7 + col;
            break;
          }
        }
        if (dropIdx === -1) return;

        const nextBoard = game.board.slice();
        nextBoard[dropIdx] = myPlayer;
        const win = checkC4Winner(nextBoard);
        const isDraw = !win && nextBoard.every(v => v !== 0);

        const updated = {
          ...game,
          board: nextBoard,
          p2Code: game.p2Code || (myPlayer === 2 ? myCode : null),
          p2Name: myPlayer === 2 ? myName : game.p2Name,
          turn: myPlayer === 1 ? 2 : 1,
          winner: win,
          draw: isDraw
        };
        upsertGameMessage(chatCode, updated, false);
        broadcastGameState(chatCode, updated);
      };

      grid.appendChild(cell);
    }

    if (isOver) {
      card.querySelector('.game-rematch-btn').onclick = () => {
        const reset = {
          ...game,
          board: Array(42).fill(0),
          turn: 1,
          winner: 0,
          draw: false
        };
        upsertGameMessage(chatCode, reset, false);
        broadcastGameState(chatCode, reset);
      };
    }
  }

  /* --- 4. QUICK TRIVIA --- */
  function renderTrivia(card, game) {
    const myCode = ctx.getMyCode();
    const myName = ctx.getMySafeName();
    const chatCode = ctx.getActiveChatCode();
    const answers = game.answers || {};
    const myAnswer = answers[myCode];
    const hasAnswered = Boolean(myAnswer);

    card.innerHTML = `
      <div class="game-card-header">
        <span class="game-badge">🧠 Quick Trivia</span>
        <span style="font-size:11px; color:var(--muted);">${Object.keys(answers).length} answered</span>
      </div>
      <div class="trivia-question">${ctx.escapeHtml(game.question)}</div>
      <div class="trivia-options"></div>
      <button type="button" class="game-rematch-btn">Next Question</button>
    `;

    const optsBox = card.querySelector('.trivia-options');
    game.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'trivia-opt-btn';

      const pickers = Object.values(answers)
        .filter(a => a.choice === idx)
        .map(a => a.name);

      if (hasAnswered) {
        if (idx === game.correctIdx) btn.classList.add('correct');
        else if (myAnswer.choice === idx) btn.classList.add('wrong');
      }

      btn.disabled = hasAnswered;
      btn.innerHTML = `
        <span>${ctx.escapeHtml(optText)}</span>
        <span class="trivia-voters">${pickers.length ? ctx.escapeHtml(pickers.join(', ')) : ''}</span>
      `;

      btn.onclick = () => {
        if (hasAnswered) return;
        const updated = {
          ...game,
          answers: {
            ...answers,
            [myCode]: { name: myName, choice: idx }
          }
        };
        upsertGameMessage(chatCode, updated, false);
        broadcastGameState(chatCode, updated);
      };

      optsBox.appendChild(btn);
    });

    card.querySelector('.game-rematch-btn').onclick = () => {
      const nextQ = TRIVIA_BANK[Math.floor(Math.random() * TRIVIA_BANK.length)];
      const updated = {
        ...game,
        question: nextQ.q,
        options: nextQ.opts,
        correctIdx: nextQ.ans,
        answers: {}
      };
      upsertGameMessage(chatCode, updated, false);
      broadcastGameState(chatCode, updated);
    };
  }

  function init(contextObj) {
    ctx = contextObj;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bindUiControls);
    } else {
      bindUiControls();
    }
  }

  return {
    init,
    openGamesModal,
    closeGamesModal,
    handleIncomingSync,
    renderGameCard
  };
})();
