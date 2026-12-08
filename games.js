/* ==========================================================================
   Ultrasonic Messenger — Live In-Chat Multiplayer Games (games.js)
   ========================================================================== */

const ChatGames = (() => {
  const TRIVIA_BANK = [
    { q: 'Which planet in our solar system has the most moons?', opts: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], ans: 1 },
    { q: 'What does "HTTP" stand for?', opts: ['HyperText Transfer Protocol', 'High Tech Transmission Path', 'Hyperlink Terminal Process', 'Host Transfer Text Protocol'], ans: 0 },
    { q: 'Which element has the chemical symbol "Au"?', opts: ['Silver', 'Argon', 'Gold', 'Aluminum'], ans: 2 },
    { q: 'How many squares are on a standard chessboard?', opts: ['48', '64', '72', '81'], ans: 1 },
    { q: 'What is the fastest land animal?', opts: ['Pronghorn', 'Lion', 'Cheetah', 'Peregrine Falcon'], ans: 2 },
    { q: 'Which programming language is primarily used to style web pages?', opts: ['HTML', 'Python', 'CSS', 'SQL'], ans: 2 },
    { q: 'What is the largest ocean on Earth?', opts: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], ans: 3 },
    { q: 'How many keys are on a standard full-size piano?', opts: ['76', '82', '88', '96'], ans: 2 },
    { q: 'Which gas do plants absorb during photosynthesis?', opts: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], ans: 2 },
    { q: 'In what year did the first iPhone release?', opts: ['2005', '2007', '2008', '2010'], ans: 1 },
    { q: 'What is the hardest natural substance on Earth?', opts: ['Quartz', 'Titanium', 'Diamond', 'Obsidian'], ans: 2 },
    { q: 'Which country is home to the kangaroo?', opts: ['New Zealand', 'South Africa', 'Australia', 'Brazil'], ans: 2 }
  ];

  let ctx = null;

  function init(appContext) {
    ctx = appContext;

    document.getElementById('openGamesBtn').addEventListener('click', openModal);
    document.getElementById('closeGamesModalBtn').addEventListener('click', closeModal);
    document.getElementById('gamesModal').addEventListener('click', (e) => {
      if (e.target.id === 'gamesModal') closeModal();
    });

    document.getElementById('startTttBtn').addEventListener('click', () => startNew('ttt'));
    document.getElementById('startC4Btn').addEventListener('click', () => startNew('c4'));
    document.getElementById('startTriviaBtn').addEventListener('click', () => startNew('trivia'));
  }

  function openModal() {
    const activeCode = ctx.getActiveChatCode();
    if (!activeCode) return;
    const chat = ctx.chats.get(activeCode);
    if (!chat) return;

    document.getElementById('startTttBtn').style.display = chat.isGroup ? 'none' : 'flex';
    document.getElementById('startC4Btn').style.display = chat.isGroup ? 'none' : 'flex';
    document.getElementById('gamesModalSub').innerText = chat.isGroup
      ? 'Start a live Quick Trivia round for everyone in this group:'
      : 'Pick a live multiplayer game to play directly inside this conversation:';
    document.getElementById('gamesModal').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('gamesModal').classList.add('hidden');
  }

  function broadcastState(chatCode, gameState) {
    const chat = ctx.chats.get(chatCode);
    if (!chat) return;
    const myCode = ctx.getMyCode();
    const mySafeName = ctx.getMySafeName();

    if (chat.isGroup) {
      ctx.sendPublishPacket(
        ctx.GROUP_TOPIC_PREFIX + chatCode,
        JSON.stringify({
          type: 'GAME_SYNC',
          groupCode: chatCode,
          from: myCode,
          name: mySafeName,
          game: gameState
        })
      );
    } else {
      ctx.sendPublishPacket(
        ctx.TOPIC_PREFIX + chatCode,
        JSON.stringify({
          type: 'GAME_SYNC',
          from: myCode,
          name: mySafeName,
          game: gameState
        })
      );
    }
  }

  function upsertGameMessage(chatCode, gameState, isIncoming = false) {
    const chat = ctx.chats.get(chatCode);
    if (!chat) return;

    const existingIdx = chat.messages.findIndex(
      m => m.type === 'game' && m.game && m.game.gameId === gameState.gameId
    );
    const previewLabel = gameState.kind === 'ttt'
      ? '🎮 Tic-Tac-Toe'
      : (gameState.kind === 'c4' ? '🎮 Connect 4' : '🧠 Quick Trivia');

    if (existingIdx >= 0) {
      chat.messages[existingIdx].game = gameState;
      chat.messages[existingIdx].text = previewLabel;
    } else {
      chat.messages.push({
        type: 'game',
        text: previewLabel,
        game: gameState,
        time: ctx.formatTimeNow()
      });
      const isMobileSidebarOpen = window.innerWidth <= 760 &&
        !document.getElementById('sidebarPane').classList.contains('mobile-hidden');
      if (isIncoming && (ctx.getActiveChatCode() !== chatCode || isMobileSidebarOpen || document.hidden)) {
        chat.unread++;
      }
    }

    ctx.persistCurrentAccount();
    ctx.renderChatList();
    if (ctx.getActiveChatCode() === chatCode) {
      ctx.renderActiveChat();
    }
  }

  function startNew(kind) {
    const activeCode = ctx.getActiveChatCode();
    if (!activeCode) return;
    const chat = ctx.chats.get(activeCode);
    if (!chat) return;
    closeModal();

    const myCode = ctx.getMyCode();
    const mySafeName = ctx.getMySafeName();
    const gameId = `gm_${myCode}_${Date.now()}_${ctx.generateRandomSuffix()}`;
    let gameState = null;

    if (kind === 'ttt') {
      gameState = {
        gameId,
        kind: 'ttt',
        pX: myCode,
        pXName: mySafeName,
        pO: chat.code,
        pOName: chat.name,
        board: Array(9).fill(''),
        turn: myCode,
        winner: null
      };
    } else if (kind === 'c4') {
      gameState = {
        gameId,
        kind: 'c4',
        p1: myCode,
        p1Name: mySafeName,
        p2: chat.code,
        p2Name: chat.name,
        board: Array(42).fill(0),
        turn: myCode,
        winner: null
      };
    } else if (kind === 'trivia') {
      const qObj = TRIVIA_BANK[Math.floor(Math.random() * TRIVIA_BANK.length)];
      gameState = {
        gameId,
        kind: 'trivia',
        q: qObj.q,
        opts: qObj.opts,
        ans: qObj.ans,
        votes: {}
      };
    }

    if (!gameState) return;
    upsertGameMessage(activeCode, gameState, false);
    broadcastState(activeCode, gameState);
  }

  /* --- TIC-TAC-TOE LOGIC --- */
  function evaluateTttWinner(b) {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (const [a, c, d] of lines) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return b.every(cell => cell !== '') ? 'DRAW' : null;
  }

  function handleTttMove(gameId, cellIdx) {
    const activeCode = ctx.getActiveChatCode();
    const chat = ctx.chats.get(activeCode);
    if (!chat) return;
    const msg = chat.messages.find(m => m.type === 'game' && m.game && m.game.gameId === gameId);
    if (!msg) return;

    const myCode = ctx.getMyCode();
    const g = msg.game;
    if (g.winner || g.turn !== myCode || g.board[cellIdx] !== '') return;

    const myMark = g.pX === myCode ? 'X' : 'O';
    g.board[cellIdx] = myMark;

    const result = evaluateTttWinner(g.board);
    if (result === 'X') g.winner = g.pX;
    else if (result === 'O') g.winner = g.pO;
    else if (result === 'DRAW') g.winner = 'DRAW';
    else g.turn = g.pX === myCode ? g.pO : g.pX;

    upsertGameMessage(activeCode, g, false);
    broadcastState(activeCode, g);
  }

  /* --- CONNECT 4 LOGIC --- */
  function evaluateC4Winner(b) {
    const rows = 6, cols = 7;
    const at = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols) ? b[r * cols + c] : 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const player = at(r, c);
        if (!player) continue;
        if (
          (player === at(r, c + 1) && player === at(r, c + 2) && player === at(r, c + 3)) ||
          (player === at(r + 1, c) && player === at(r + 2, c) && player === at(r + 3, c)) ||
          (player === at(r + 1, c + 1) && player === at(r + 2, c + 2) && player === at(r + 3, c + 3)) ||
          (player === at(r + 1, c - 1) && player === at(r + 2, c - 2) && player === at(r + 3, c - 3))
        ) {
          return player;
        }
      }
    }
    return b.every(v => v !== 0) ? 'DRAW' : null;
  }

  function handleC4Drop(gameId, col) {
    const activeCode = ctx.getActiveChatCode();
    const chat = ctx.chats.get(activeCode);
    if (!chat) return;
    const msg = chat.messages.find(m => m.type === 'game' && m.game && m.game.gameId === gameId);
    if (!msg) return;

    const myCode = ctx.getMyCode();
    const g = msg.game;
    if (g.winner || g.turn !== myCode) return;

    let targetRow = -1;
    for (let r = 5; r >= 0; r--) {
      if (g.board[r * 7 + col] === 0) {
        targetRow = r;
        break;
      }
    }
    if (targetRow === -1) return;

    const discVal = g.p1 === myCode ? 1 : 2;
    g.board[targetRow * 7 + col] = discVal;

    const result = evaluateC4Winner(g.board);
    if (result === 1) g.winner = g.p1;
    else if (result === 2) g.winner = g.p2;
    else if (result === 'DRAW') g.winner = 'DRAW';
    else g.turn = g.p1 === myCode ? g.p2 : g.p1;

    upsertGameMessage(activeCode, g, false);
    broadcastState(activeCode, g);
  }

  /* --- QUICK TRIVIA LOGIC --- */
  function handleTriviaVote(gameId, optIdx) {
    const activeCode = ctx.getActiveChatCode();
    const chat = ctx.chats.get(activeCode);
    if (!chat) return;
    const msg = chat.messages.find(m => m.type === 'game' && m.game && m.game.gameId === gameId);
    if (!msg) return;

    const myCode = ctx.getMyCode();
    const mySafeName = ctx.getMySafeName();
    const g = msg.game;
    if (g.votes && g.votes[myCode]) return;

    if (!g.votes) g.votes = {};
    g.votes[myCode] = {
      name: mySafeName,
      choice: optIdx,
      correct: optIdx === g.ans,
      ts: Date.now()
    };

    upsertGameMessage(activeCode, g, false);
    broadcastState(activeCode, g);
  }

  /* --- INCOMING GAME SYNC HANDLER --- */
  function handleIncomingSync(chatCode, data) {
    if (!data || !data.game || !data.game.gameId) return;
    const chat = ctx.chats.get(chatCode);
    if (!chat) return;

    const incoming = data.game;
    const existing = chat.messages.find(
      m => m.type === 'game' && m.game && m.game.gameId === incoming.gameId
    );

    if (existing && incoming.kind === 'trivia' && existing.game.votes) {
      incoming.votes = { ...existing.game.votes, ...(incoming.votes || {}) };
    }

    const isBrandNew = !existing;
    upsertGameMessage(chatCode, incoming, isBrandNew);

    if (isBrandNew) {
      const label = incoming.kind === 'ttt'
        ? 'Started Tic-Tac-Toe'
        : (incoming.kind === 'c4' ? 'Started Connect 4' : 'Started Quick Trivia');
      const senderLabel = chat.isGroup
        ? `${chat.name} • ${ctx.getSafeDisplayName(data.name, data.from)}`
        : chat.name;
      ctx.triggerVisualAlert(chatCode, senderLabel, label);
    }
  }

  /* --- GAME CARD DOM RENDERER --- */
  function renderGameCard(gameObj) {
    const myCode = ctx.getMyCode();
    const escapeHtml = ctx.escapeHtml;
    const card = document.createElement('div');
    card.className = 'game-card';

    if (gameObj.kind === 'ttt') {
      const amX = gameObj.pX === myCode;
      const myTurn = !gameObj.winner && gameObj.turn === myCode;
      let statusLine = '';
      if (gameObj.winner === 'DRAW') {
        statusLine = "It's a Draw!";
      } else if (gameObj.winner) {
        statusLine = gameObj.winner === myCode
          ? '🎉 You Won!'
          : `🏆 ${gameObj.winner === gameObj.pX ? gameObj.pXName : gameObj.pOName} Won!`;
      } else {
        statusLine = myTurn
          ? `Your Turn (${amX ? 'X' : 'O'})`
          : `Waiting for ${amX ? gameObj.pOName : gameObj.pXName}...`;
      }

      card.innerHTML = `
        <div class="game-card-header">
          <span class="game-badge">❌ Tic-Tac-Toe</span>
          <span style="font-size:11px; color:var(--muted);">You: ${amX ? 'X' : 'O'}</span>
        </div>
        <div class="game-status-text">${escapeHtml(statusLine)}</div>
        <div class="ttt-grid"></div>
        ${gameObj.winner ? `<button class="game-rematch-btn" type="button">Play Again</button>` : ''}
      `;

      const grid = card.querySelector('.ttt-grid');
      gameObj.board.forEach((val, idx) => {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'ttt-cell' + (val === 'X' ? ' x-mark' : (val === 'O' ? ' o-mark' : ''));
        cell.innerText = val;
        cell.disabled = Boolean(gameObj.winner || !myTurn || val !== '');
        cell.onclick = () => handleTttMove(gameObj.gameId, idx);
        grid.appendChild(cell);
      });

      const rematchBtn = card.querySelector('.game-rematch-btn');
      if (rematchBtn) rematchBtn.onclick = () => startNew('ttt');

    } else if (gameObj.kind === 'c4') {
      const amP1 = gameObj.p1 === myCode;
      const myTurn = !gameObj.winner && gameObj.turn === myCode;
      let statusLine = '';
      if (gameObj.winner === 'DRAW') {
        statusLine = 'Board Full — Draw!';
      } else if (gameObj.winner) {
        statusLine = gameObj.winner === myCode
          ? '🎉 You Connected 4!'
          : `🏆 ${gameObj.winner === gameObj.p1 ? gameObj.p1Name : gameObj.p2Name} Won!`;
      } else {
        statusLine = myTurn
          ? `Your Turn (${amP1 ? 'Emerald' : 'Amber'})`
          : `Waiting for ${amP1 ? gameObj.p2Name : gameObj.p1Name}...`;
      }

      card.innerHTML = `
        <div class="game-card-header">
          <span class="game-badge">🟢 Connect 4</span>
          <span style="font-size:11px; color:var(--muted);">${amP1 ? 'Emerald' : 'Amber'}</span>
        </div>
        <div class="game-status-text">${escapeHtml(statusLine)}</div>
        <div class="c4-grid"></div>
        ${gameObj.winner ? `<button class="game-rematch-btn" type="button">Play Again</button>` : ''}
      `;

      const grid = card.querySelector('.c4-grid');
      for (let idx = 0; idx < 42; idx++) {
        const col = idx % 7;
        const val = gameObj.board[idx];
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'c4-cell' + (val === 1 ? ' p1' : (val === 2 ? ' p2' : ''));
        cell.disabled = Boolean(gameObj.winner || !myTurn || gameObj.board[col] !== 0);
        cell.onclick = () => handleC4Drop(gameObj.gameId, col);
        grid.appendChild(cell);
      }

      const rematchBtn = card.querySelector('.game-rematch-btn');
      if (rematchBtn) rematchBtn.onclick = () => startNew('c4');

    } else if (gameObj.kind === 'trivia') {
      const votes = gameObj.votes || {};
      const myVote = votes[myCode];
      const hasVoted = Boolean(myVote);

      card.innerHTML = `
        <div class="game-card-header">
          <span class="game-badge">🧠 Quick Trivia</span>
          <span style="font-size:11px; color:var(--muted);">${Object.keys(votes).length} answered</span>
        </div>
        <div class="trivia-question">${escapeHtml(gameObj.q)}</div>
        <div class="trivia-options"></div>
        ${hasVoted ? `<button class="game-rematch-btn" type="button">Next Question</button>` : ''}
      `;

      const optsBox = card.querySelector('.trivia-options');
      gameObj.opts.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'trivia-opt-btn';

        if (hasVoted) {
          if (idx === gameObj.ans) btn.classList.add('correct');
          else if (myVote.choice === idx) btn.classList.add('wrong');
        }
        btn.disabled = hasVoted;

        const votersForOpt = Object.values(votes)
          .filter(v => v.choice === idx)
          .map(v => v.name);
        const votersHtml = hasVoted && votersForOpt.length > 0
          ? `<span class="trivia-voters">${escapeHtml(votersForOpt.join(', '))}</span>`
          : '';

        btn.innerHTML = `<span>${escapeHtml(optText)}</span>${votersHtml}`;
        btn.onclick = () => handleTriviaVote(gameObj.gameId, idx);
        optsBox.appendChild(btn);
      });

      const nextBtn = card.querySelector('.game-rematch-btn');
      if (nextBtn) nextBtn.onclick = () => startNew('trivia');
    }

    return card;
  }

  return { init, handleIncomingSync, renderGameCard };
})();
