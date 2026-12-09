/* =========================================================================
   ULTRASONIC MESSENGER — MULTIPLAYER CHAT GAMES ENGINE (games.js)
   Includes:
   - Classic UNO (with Equal-Value +Card Stacking)
   - UNO No Mercy (25-Card Mercy Knockout, 0 Pass, 7 Swap, Discard All,
     Skip Everyone, Wild Reverse +4, Wild +6, Wild +10, Color Roulette,
     Draw Until Playable & Equal-Value +Card Stacking)
   - Chess (1v1 Full Rules)
   - Tic-Tac-Toe (1v1)
   - Connect 4 (1v1)
   - Quick Trivia (1v1 & Group)
   ========================================================================= */

const ChatGames = (() => {
  /* --- AUTO-INJECT UNO STYLES & GAME PICKER CARDS --- */
  function injectUnoAssets() {
    if (!document.getElementById('uno-games-styles')) {
      const style = document.createElement('style');
      style.id = 'uno-games-styles';
      style.textContent = `
        .game-card.uno-card-shell { max-width: 440px; }
        .game-badge.no-mercy { color: #f87171; }
        .game-pick-card.no-mercy-card:hover { border-color: #ef4444; }
        .game-pick-card.no-mercy-card .game-pick-icon {
          background: rgba(239, 68, 68, 0.16);
          color: #f87171;
        }
        .uno-players-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          justify-content: center;
          margin-bottom: 10px;
        }
        .uno-player-pill {
          background: #222b29;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 999px;
          padding: 4px 10px;
          font-size: 11px;
          color: #f3f5f4;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .uno-player-pill.active-turn {
          border-color: #19b86b;
          background: rgba(25, 184, 107, 0.16);
          font-weight: 700;
        }
        .uno-player-pill.eliminated {
          opacity: 0.45;
          text-decoration: line-through;
        }
        .uno-badge-uno {
          background: #ef4444;
          color: #fff;
          font-size: 9.5px;
          font-weight: 800;
          padding: 1px 5px;
          border-radius: 6px;
        }
        .uno-badge-danger {
          background: #f59e0b;
          color: #111;
          font-size: 9.5px;
          font-weight: 800;
          padding: 1px 5px;
          border-radius: 6px;
        }
        .uno-table-center {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          background: #121917;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 14px;
          padding: 12px;
          margin-bottom: 10px;
        }
        .uno-deck-btn {
          width: 68px;
          height: 96px;
          border-radius: 11px;
          background: linear-gradient(145deg, #27322f, #161d1b);
          border: 2px solid rgba(255, 255, 255, 0.22);
          color: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          cursor: pointer;
          padding: 5px;
          text-align: center;
          transition: transform 0.12s, border-color 0.15s;
        }
        .uno-deck-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          border-color: #19b86b;
        }
        .uno-deck-btn:disabled {
          opacity: 0.45;
          cursor: default;
        }
        .uno-deck-btn.penalty-draw {
          border-color: #ef4444;
          background: linear-gradient(145deg, #4a1919, #261111);
        }
        .uno-physical-card {
          width: 68px;
          height: 96px;
          border-radius: 11px;
          border: 2.5px solid #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 5px 6px;
          font-weight: 800;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
          box-shadow: 0 5px 12px rgba(0, 0, 0, 0.45);
          user-select: none;
        }
        .uno-physical-card.c-red { background: linear-gradient(155deg, #ef4444, #b91c1c); }
        .uno-physical-card.c-yellow { background: linear-gradient(155deg, #eab308, #a16207); }
        .uno-physical-card.c-green { background: linear-gradient(155deg, #22c55e, #15803d); }
        .uno-physical-card.c-blue { background: linear-gradient(155deg, #3b82f6, #1d4ed8); }
        .uno-physical-card.c-wild {
          background: conic-gradient(from 45deg, #ef4444 0 90deg, #3b82f6 90deg 180deg, #eab308 180deg 270deg, #22c55e 270deg 360deg);
        }
        .uno-card-corner {
          font-size: 9.5px;
          line-height: 1;
          align-self: flex-start;
        }
        .uno-card-corner.bottom {
          align-self: flex-end;
          transform: rotate(180deg);
        }
        .uno-card-center {
          background: rgba(15, 20, 19, 0.42);
          border-radius: 8px;
          padding: 3px 5px;
          font-size: 11px;
          line-height: 1.1;
          text-align: center;
          max-width: 100%;
          word-break: break-word;
        }
        .uno-active-color-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          border: 1px solid rgba(255, 255, 255, 0.25);
        }
        .uno-active-color-pill.c-red { background: #dc2626; color: #fff; }
        .uno-active-color-pill.c-yellow { background: #ca8a04; color: #fff; }
        .uno-active-color-pill.c-green { background: #16a34a; color: #fff; }
        .uno-active-color-pill.c-blue { background: #2563eb; color: #fff; }
        .uno-stack-banner {
          background: rgba(239, 68, 68, 0.16);
          border: 1px solid rgba(239, 68, 68, 0.45);
          color: #fecaca;
          border-radius: 10px;
          padding: 7px 10px;
          font-size: 11.5px;
          text-align: center;
          margin-bottom: 10px;
          line-height: 1.4;
        }
        .uno-sub-bar {
          background: #222b29;
          border: 1px solid rgba(25, 184, 107, 0.45);
          border-radius: 11px;
          padding: 8px;
          margin-bottom: 10px;
          text-align: center;
        }
        .uno-sub-bar-title {
          font-size: 11px;
          color: #e4eae8;
          margin-bottom: 6px;
          font-weight: 600;
        }
        .uno-color-choices {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
        }
        .uno-color-btn {
          border: 1.5px solid #fff;
          border-radius: 8px;
          padding: 7px 4px;
          font-size: 11px;
          font-weight: 800;
          color: #fff;
          cursor: pointer;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7);
        }
        .uno-color-btn.c-red { background: #dc2626; }
        .uno-color-btn.c-yellow { background: #ca8a04; }
        .uno-color-btn.c-green { background: #16a34a; }
        .uno-color-btn.c-blue { background: #2563eb; }
        .uno-target-choices {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          justify-content: center;
        }
        .uno-target-btn {
          background: #17201e;
          border: 1px solid #19b86b;
          color: #f3f5f4;
          border-radius: 8px;
          padding: 6px 10px;
          font-size: 11.5px;
          font-weight: 700;
          cursor: pointer;
        }
        .uno-target-btn:hover { background: rgba(25, 184, 107, 0.25); }
        .uno-hand-area {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          justify-content: center;
          max-height: 230px;
          overflow-y: auto;
          padding: 8px 2px 4px;
          margin-bottom: 8px;
        }
        .uno-hand-card {
          width: 56px;
          height: 80px;
          border-radius: 9px;
          border: 2px solid rgba(255, 255, 255, 0.85);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 4px;
          font-weight: 800;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85);
          cursor: pointer;
          transition: transform 0.12s, box-shadow 0.12s, opacity 0.12s;
        }
        .uno-hand-card.c-red { background: linear-gradient(155deg, #ef4444, #b91c1c); }
        .uno-hand-card.c-yellow { background: linear-gradient(155deg, #eab308, #a16207); }
        .uno-hand-card.c-green { background: linear-gradient(155deg, #22c55e, #15803d); }
        .uno-hand-card.c-blue { background: linear-gradient(155deg, #3b82f6, #1d4ed8); }
        .uno-hand-card.c-wild {
          background: conic-gradient(from 45deg, #ef4444 0 90deg, #3b82f6 90deg 180deg, #eab308 180deg 270deg, #22c55e 270deg 360deg);
        }
        .uno-hand-card.playable:hover {
          transform: translateY(-5px);
          box-shadow: 0 6px 14px rgba(25, 184, 107, 0.45);
        }
        .uno-hand-card.dimmed {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .uno-hand-card.stack-selected {
          transform: translateY(-7px);
          border-color: #fde047;
          box-shadow: 0 0 0 2.5px #fde047, 0 8px 16px rgba(250, 204, 21, 0.45);
        }
        .uno-hand-corner {
          font-size: 9px;
          line-height: 1;
          align-self: flex-start;
        }
        .uno-hand-center {
          background: rgba(15, 20, 19, 0.42);
          border-radius: 7px;
          padding: 2px 4px;
          font-size: 10px;
          line-height: 1.1;
          text-align: center;
          word-break: break-word;
        }
        .uno-action-row {
          display: flex;
          gap: 6px;
          margin-top: 4px;
        }
      `;
      document.head.appendChild(style);
    }

    const pickerList = document.querySelector('#gamesModal .game-picker-list');
    if (pickerList && !document.getElementById('startUnoBtn')) {
      const unoClassicCard = document.createElement('div');
      unoClassicCard.className = 'game-pick-card';
      unoClassicCard.id = 'startUnoBtn';
      unoClassicCard.innerHTML = `
        <div class="game-pick-icon">🃏</div>
        <div class="game-pick-info">
          <strong>UNO (Classic + Stackable +Cards)</strong>
          <span>1v1 &amp; Group • Stack equal-value +2 / +4 cards</span>
        </div>
      `;
      unoClassicCard.addEventListener('click', () => startNewGame('uno'));

      const unoNoMercyCard = document.createElement('div');
      unoNoMercyCard.className = 'game-pick-card no-mercy-card';
      unoNoMercyCard.id = 'startUnoNoMercyBtn';
      unoNoMercyCard.innerHTML = `
        <div class="game-pick-icon">🔥</div>
        <div class="game-pick-info">
          <strong>UNO No Mercy</strong>
          <span>25-card knockout, +6/+10, 0 Pass, 7 Swap &amp; +Stacking</span>
        </div>
      `;
      unoNoMercyCard.addEventListener('click', () => startNewGame('uno_nm'));

      pickerList.prepend(unoNoMercyCard);
      pickerList.prepend(unoClassicCard);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectUnoAssets);
  } else {
    injectUnoAssets();
  }

  /* =========================================================================
     1. UNO & UNO NO MERCY ENGINE (WITH EQUAL-VALUE +CARD STACKING)
     ========================================================================= */
  const UNO_COLORS = ['red', 'yellow', 'green', 'blue'];
  const unoUiState = new Map();

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildUnoDeck(isNoMercy) {
    const cards = [];
    let seq = 1;
    const makeCard = (color, value, drawVal = 0) => ({
      id: `u_${seq++}_${generateRandomSuffix()}`,
      color,
      value,
      drawVal
    });

    for (const color of UNO_COLORS) {
      cards.push(makeCard(color, '0', 0));
      for (let n = 1; n <= 9; n++) {
        cards.push(makeCard(color, String(n), 0));
        cards.push(makeCard(color, String(n), 0));
      }
      cards.push(makeCard(color, 'Skip', 0));
      cards.push(makeCard(color, 'Skip', 0));
      cards.push(makeCard(color, 'Reverse', 0));
      cards.push(makeCard(color, 'Reverse', 0));
      cards.push(makeCard(color, '+2', 2));
      cards.push(makeCard(color, '+2', 2));

      if (isNoMercy) {
        cards.push(makeCard(color, '+4', 4));
        cards.push(makeCard(color, '+4', 4));
        cards.push(makeCard(color, 'Discard All', 0));
        cards.push(makeCard(color, 'Discard All', 0));
        cards.push(makeCard(color, 'Skip Everyone', 0));
        cards.push(makeCard(color, 'Skip Everyone', 0));
      }
    }

    if (!isNoMercy) {
      for (let i = 0; i < 4; i++) {
        cards.push(makeCard('wild', 'Wild', 0));
        cards.push(makeCard('wild', 'Wild +4', 4));
      }
    } else {
      for (let i = 0; i < 4; i++) {
        cards.push(makeCard('wild', 'Wild', 0));
        cards.push(makeCard('wild', 'Wild Reverse +4', 4));
        cards.push(makeCard('wild', 'Wild +6', 6));
        cards.push(makeCard('wild', 'Wild +10', 10));
        cards.push(makeCard('wild', 'Color Roulette', 0));
      }
    }

    return shuffleArray(cards);
  }

  function drawCardsFromUnoDeck(game, count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      if (game.drawPile.length === 0) {
        if (game.discardPile.length <= 1) break;
        const top = game.discardPile[game.discardPile.length - 1];
        const rest = game.discardPile.slice(0, -1);
        game.drawPile = shuffleArray(rest);
        game.discardPile = [top];
      }
      if (game.drawPile.length > 0) {
        drawn.push(game.drawPile.pop());
      }
    }
    return drawn;
  }

  function createUnoGameState(gameId, isNoMercy, chat, myName) {
    const isGroup = Boolean(chat && chat.isGroup);
    const baseState = {
      gameId,
      kind: isNoMercy ? 'uno_nm' : 'uno',
      isNoMercy,
      status: isGroup ? 'lobby' : 'playing',
      players: [
        { code: myCode, name: myName, hand: [], eliminated: false }
      ],
      drawPile: [],
      discardPile: [],
      activeColor: 'red',
      turnIdx: 0,
      direction: 1,
      pendingDraw: 0,
      requiredStackValue: 0,
      lastLog: isGroup ? 'Waiting for players to join...' : 'Game started!',
      winnerText: ''
    };

    if (!isGroup && chat) {
      baseState.players.push({
        code: chat.code,
        name: chat.name,
        hand: [],
        eliminated: false
      });
      dealUnoHands(baseState);
    }

    return baseState;
  }

  function dealUnoHands(game) {
    game.drawPile = buildUnoDeck(game.isNoMercy);
    game.discardPile = [];
    game.direction = 1;
    game.turnIdx = 0;
    game.pendingDraw = 0;
    game.requiredStackValue = 0;
    game.status = 'playing';
    game.winnerText = '';

    for (const p of game.players) {
      p.eliminated = false;
      p.hand = drawCardsFromUnoDeck(game, 7);
    }

    // Pick a non-wild number card as the opening discard
    let starterIdx = game.drawPile.findIndex(c => c.color !== 'wild' && /^[0-9]$/.test(c.value));
    if (starterIdx === -1) starterIdx = 0;
    const [starter] = game.drawPile.splice(starterIdx, 1);
    game.discardPile.push(starter);
    game.activeColor = starter.color === 'wild' ? 'red' : starter.color;
    game.lastLog = `Dealt 7 cards each • Starting card: ${starter.color.toUpperCase()} ${starter.value}`;
  }

  function getActiveUnoPlayers(game) {
    return game.players.filter(p => !p.eliminated);
  }

  function getNextUnoPlayerIdx(game, fromIdx, steps = 1) {
    const n = game.players.length;
    if (n === 0) return 0;
    let idx = fromIdx;
    let remaining = steps;
    let guard = 0;
    while (remaining > 0 && guard < n * 4) {
      idx = (idx + game.direction + n) % n;
      if (!game.players[idx].eliminated) {
        remaining--;
      }
      guard++;
    }
    return idx;
  }

  function checkUnoKnockoutsAndWinner(game) {
    const active = getActiveUnoPlayers(game);

    // Check if anyone hit 0 cards
    for (const p of active) {
      if (p.hand.length === 0) {
        game.status = 'finished';
        game.winnerText = `🏆 ${p.name} wins ${game.isNoMercy ? 'UNO No Mercy' : 'UNO'}!`;
        game.lastLog = game.winnerText;
        return true;
      }
    }

    // Check 25-card Mercy Knockout Rule in UNO No Mercy
    if (game.isNoMercy) {
      for (const p of game.players) {
        if (!p.eliminated && p.hand.length >= 25) {
          p.eliminated = true;
          game.drawPile = shuffleArray(game.drawPile.concat(p.hand));
          p.hand = [];
          game.lastLog = `💀 ${p.name} hit 25+ cards — MERCY KNOCKOUT!`;
        }
      }

      const survivors = getActiveUnoPlayers(game);
      if (survivors.length === 1) {
        game.status = 'finished';
        game.winnerText = `🏆 ${survivors[0].name} wins by Mercy Knockout!`;
        game.lastLog = game.winnerText;
        return true;
      }
    }

    return false;
  }

  function canPlayNormalUnoCard(game, card) {
    const top = game.discardPile[game.discardPile.length - 1];
    if (!top) return true;
    if (card.color === 'wild') return true;
    if (card.color === game.activeColor) return true;
    if (card.value === top.value) return true;
    return false;
  }

  function getShortCardLabel(card) {
    const map = {
      'Discard All': 'DISC ALL',
      'Skip Everyone': 'SKIP ALL',
      'Wild Reverse +4': 'REV +4',
      'Wild +4': '+4',
      'Wild +6': '+6',
      'Wild +10': '+10',
      'Color Roulette': 'ROULETTE'
    };
    return map[card.value] || card.value;
  }

  function renderUno(card, game) {
    const chatCode = activeChatCode;
    const myName = getSafeDisplayName(document.getElementById('displayName').value, myCode);

    if (!unoUiState.has(game.gameId)) {
      unoUiState.set(game.gameId, {
        selectedStackIds: [],
        pendingWildCards: null,
        pendingSwapCard: null
      });
    }
    const ui = unoUiState.get(game.gameId);

    // 1. GROUP LOBBY VIEW
    if (game.status === 'lobby') {
      const alreadyJoined = game.players.some(p => p.code === myCode);
      card.innerHTML = `
        <div class="game-card-header">
          <span class="game-badge ${game.isNoMercy ? 'no-mercy' : ''}">
            ${game.isNoMercy ? '🔥 UNO No Mercy' : '🃏 Classic UNO'}
          </span>
          <span style="font-size:11px; color:var(--muted);">${game.players.length} player(s)</span>
        </div>
        <div class="game-status-text">Group Lobby • Join before dealing!</div>
        <div class="uno-players-strip">
          ${game.players.map(p => `<span class="uno-player-pill">${escapeHtml(p.name)}</span>`).join('')}
        </div>
        <div class="uno-action-row">
          ${!alreadyJoined
            ? `<button type="button" class="game-rematch-btn join-uno-btn">Join Game</button>`
            : ''}
          ${game.players.length >= 2
            ? `<button type="button" class="game-rematch-btn start-uno-lobby-btn" style="background:#19b86b; color:#052013;">Deal Cards &amp; Start</button>`
            : `<button type="button" class="game-rematch-btn" disabled style="opacity:0.5; cursor:default;">Need at least 2 players</button>`}
        </div>
      `;

      const joinBtn = card.querySelector('.join-uno-btn');
      if (joinBtn) {
        joinBtn.onclick = () => {
          const updated = JSON.parse(JSON.stringify(game));
          if (!updated.players.some(p => p.code === myCode)) {
            updated.players.push({ code: myCode, name: myName, hand: [], eliminated: false });
          }
          upsertGameMessage(chatCode, updated, false);
          broadcastGameState(chatCode, updated);
        };
      }

      const startBtn = card.querySelector('.start-uno-lobby-btn');
      if (startBtn) {
        startBtn.onclick = () => {
          const updated = JSON.parse(JSON.stringify(game));
          if (updated.players.length < 2) return;
          dealUnoHands(updated);
          upsertGameMessage(chatCode, updated, false);
          broadcastGameState(chatCode, updated);
        };
      }
      return;
    }

    // 2. ACTIVE / FINISHED UNO GAME VIEW
    const currentPlayer = game.players[game.turnIdx] || game.players[0];
    const myPlayerIdx = game.players.findIndex(p => p.code === myCode);
    const myPlayer = myPlayerIdx !== -1 ? game.players[myPlayerIdx] : null;
    const isMyTurn = game.status === 'playing' && myPlayer && !myPlayer.eliminated && currentPlayer.code === myCode;
    const topCard = game.discardPile[game.discardPile.length - 1];

    // Prune stale stack selections if hand changed or pendingDraw cleared
    if (!isMyTurn || game.pendingDraw === 0) {
      ui.selectedStackIds = [];
    } else if (myPlayer) {
      const handIds = new Set(myPlayer.hand.map(c => c.id));
      ui.selectedStackIds = ui.selectedStackIds.filter(id => handIds.has(id));
    }

    const dirArrow = game.direction === 1 ? '↻' : '↺';
    let statusLine = '';
    if (game.status === 'finished') {
      statusLine = game.winnerText || 'Game Over';
    } else if (isMyTurn) {
      statusLine = game.pendingDraw > 0
        ? `⚠️ YOUR TURN — Stack +${game.requiredStackValue} or draw +${game.pendingDraw}!`
        : `🟢 Your turn (${dirArrow})`;
    } else {
      statusLine = `Waiting for ${currentPlayer.name} (${dirArrow})...`;
    }

    const playersHtml = game.players.map((p, idx) => {
      const isTurn = game.status === 'playing' && idx === game.turnIdx && !p.eliminated;
      const count = p.eliminated ? 'OUT' : `${p.hand.length}`;
      const unoTag = (!p.eliminated && p.hand.length === 1) ? `<span class="uno-badge-uno">UNO!</span>` : '';
      const dangerTag = (game.isNoMercy && !p.eliminated && p.hand.length >= 20)
        ? `<span class="uno-badge-danger">${p.hand.length}/25</span>`
        : '';
      return `
        <span class="uno-player-pill ${isTurn ? 'active-turn' : ''} ${p.eliminated ? 'eliminated' : ''}">
          ${escapeHtml(p.name)} (${count}) ${unoTag}${dangerTag}
        </span>
      `;
    }).join('');

    card.innerHTML = `
      <div class="game-card-header">
        <span class="game-badge ${game.isNoMercy ? 'no-mercy' : ''}">
          ${game.isNoMercy ? '🔥 UNO No Mercy' : '🃏 Classic UNO'}
        </span>
        <span class="uno-active-color-pill c-${escapeHtml(game.activeColor)}">
          Color: ${escapeHtml(game.activeColor)}
        </span>
      </div>

      <div class="game-status-text">${escapeHtml(statusLine)}</div>
      <div class="uno-players-strip">${playersHtml}</div>

      ${game.pendingDraw > 0 && game.status === 'playing' ? `
        <div class="uno-stack-banner">
          <strong>Active Draw Stack: +${game.pendingDraw} cards</strong><br/>
          Stack draw card(s) totaling at least <strong>+${game.requiredStackValue}</strong> (e.g., two +2s on a +4) or draw ${game.pendingDraw}.
        </div>
      ` : ''}

      <div class="uno-table-center">
        <button type="button" class="uno-deck-btn ${game.pendingDraw > 0 ? 'penalty-draw' : ''}" ${!isMyTurn ? 'disabled' : ''}>
          <span style="font-size:18px;">🎴</span>
          <span style="font-size:10.5px; font-weight:800;">
            ${game.pendingDraw > 0 ? `DRAW +${game.pendingDraw}` : (game.isNoMercy ? 'DRAW TIL PLAY' : 'DRAW 1')}
          </span>
          <span style="font-size:9px; opacity:0.75;">${game.drawPile.length} left</span>
        </button>

        ${topCard ? `
          <div class="uno-physical-card c-${escapeHtml(topCard.color)}">
            <span class="uno-card-corner">${escapeHtml(getShortCardLabel(topCard))}</span>
            <span class="uno-card-center">${escapeHtml(getShortCardLabel(topCard))}</span>
            <span class="uno-card-corner bottom">${escapeHtml(getShortCardLabel(topCard))}</span>
          </div>
        ` : ''}
      </div>

      <div style="font-size:11px; color:var(--muted); text-align:center; margin-bottom:8px;">
        ${escapeHtml(game.lastLog || '')}
      </div>

      <div class="uno-sub-slot"></div>
      <div class="uno-hand-area"></div>
      <div class="uno-footer-slot"></div>
    `;

    // Draw Pile Button Handler
    const deckBtn = card.querySelector('.uno-deck-btn');
    if (deckBtn && isMyTurn) {
      deckBtn.onclick = () => {
        ui.selectedStackIds = [];
        ui.pendingWildCards = null;
        ui.pendingSwapCard = null;
        handleUnoDrawAction(chatCode, game, myPlayerIdx);
      };
    }

    // Sub-slot: Color Picker for Wilds OR Target Picker for 7-Swap
    const subSlot = card.querySelector('.uno-sub-slot');
    if (isMyTurn && ui.pendingWildCards) {
      const bar = document.createElement('div');
      bar.className = 'uno-sub-bar';
      bar.innerHTML = `
        <div class="uno-sub-bar-title">Choose the next active color:</div>
        <div class="uno-color-choices">
          ${UNO_COLORS.map(c => `<button type="button" class="uno-color-btn c-${c}" data-color="${c}">${c.toUpperCase()}</button>`).join('')}
        </div>
      `;
      bar.querySelectorAll('.uno-color-btn').forEach(btn => {
        btn.onclick = () => {
          const chosenColor = btn.getAttribute('data-color');
          const cardsToPlay = ui.pendingWildCards;
          ui.pendingWildCards = null;
          ui.selectedStackIds = [];
          executeUnoPlayCards(chatCode, game, myPlayerIdx, cardsToPlay, chosenColor, null);
        };
      });
      subSlot.appendChild(bar);
    } else if (isMyTurn && ui.pendingSwapCard) {
      const others = game.players
        .map((p, idx) => ({ p, idx }))
        .filter(item => !item.p.eliminated && item.idx !== myPlayerIdx);
      const bar = document.createElement('div');
      bar.className = 'uno-sub-bar';
      bar.innerHTML = `
        <div class="uno-sub-bar-title">7 Played! Choose a player to swap hands with:</div>
        <div class="uno-target-choices">
          ${others.map(o => `<button type="button" class="uno-target-btn" data-idx="${o.idx}">${escapeHtml(o.p.name)} (${o.p.hand.length})</button>`).join('')}
        </div>
      `;
      bar.querySelectorAll('.uno-target-btn').forEach(btn => {
        btn.onclick = () => {
          const targetIdx = Number(btn.getAttribute('data-idx'));
          const cardObj = ui.pendingSwapCard;
          ui.pendingSwapCard = null;
          executeUnoPlayCards(chatCode, game, myPlayerIdx, [cardObj], cardObj.color, targetIdx);
        };
      });
      subSlot.appendChild(bar);
    }

    // Render Player's Hand
    const handArea = card.querySelector('.uno-hand-area');
    if (myPlayer && !myPlayer.eliminated) {
      myPlayer.hand.forEach(hCard => {
        const isStackMode = isMyTurn && game.pendingDraw > 0;
        const isStackableCard = isStackMode && hCard.drawVal > 0;
        const isNormalPlayable = isMyTurn && game.pendingDraw === 0 && canPlayNormalUnoCard(game, hCard);
        const isSelectedForStack = ui.selectedStackIds.includes(hCard.id);

        const cBtn = document.createElement('button');
        cBtn.type = 'button';
        cBtn.className = `uno-hand-card c-${hCard.color}`;
        if (isStackableCard || isNormalPlayable) {
          cBtn.classList.add('playable');
        } else {
          cBtn.classList.add('dimmed');
        }
        if (isSelectedForStack) {
          cBtn.classList.add('stack-selected');
        }

        const shortLbl = getShortCardLabel(hCard);
        cBtn.innerHTML = `
          <span class="uno-hand-corner">${escapeHtml(shortLbl)}</span>
          <span class="uno-hand-center">${escapeHtml(shortLbl)}</span>
          <span class="uno-hand-corner" style="align-self:flex-end; transform:rotate(180deg);">${escapeHtml(shortLbl)}</span>
        `;

        cBtn.onclick = () => {
          if (!isMyTurn) return;
          ui.pendingWildCards = null;
          ui.pendingSwapCard = null;

          // Equal-value +card stacking mode
          if (game.pendingDraw > 0) {
            if (hCard.drawVal <= 0) return;
            const pos = ui.selectedStackIds.indexOf(hCard.id);
            if (pos === -1) {
              ui.selectedStackIds.push(hCard.id);
            } else {
              ui.selectedStackIds.splice(pos, 1);
            }
            renderActiveChat();
            return;
          }

          // Normal single-card play
          if (!canPlayNormalUnoCard(game, hCard)) return;

          if (hCard.color === 'wild') {
            ui.pendingWildCards = [hCard];
            renderActiveChat();
            return;
          }

          if (game.isNoMercy && hCard.value === '7') {
            const others = game.players
              .map((p, idx) => ({ p, idx }))
              .filter(item => !item.p.eliminated && item.idx !== myPlayerIdx);
            if (others.length === 1) {
              executeUnoPlayCards(chatCode, game, myPlayerIdx, [hCard], hCard.color, others[0].idx);
              return;
            } else if (others.length > 1) {
              ui.pendingSwapCard = hCard;
              renderActiveChat();
              return;
            }
          }

          executeUnoPlayCards(chatCode, game, myPlayerIdx, [hCard], hCard.color, null);
        };

        handArea.appendChild(cBtn);
      });
    } else if (myPlayer && myPlayer.eliminated) {
      handArea.innerHTML = `<div style="font-size:12px; color:#fca5a5; padding:8px;">You were eliminated by the 25-card Mercy rule!</div>`;
    }

    // Footer Slot: Stack Confirm Button OR Rematch Button
    const footerSlot = card.querySelector('.uno-footer-slot');
    if (isMyTurn && game.pendingDraw > 0) {
      const selectedCards = myPlayer.hand.filter(c => ui.selectedStackIds.includes(c.id));
      const selectedSum = selectedCards.reduce((sum, c) => sum + c.drawVal, 0);
      const meetsRequirement = selectedCards.length > 0 && selectedSum >= game.requiredStackValue;

      const stackBtn = document.createElement('button');
      stackBtn.type = 'button';
      stackBtn.className = 'game-rematch-btn';
      if (meetsRequirement) {
        stackBtn.style.background = '#19b86b';
        stackBtn.style.color = '#052013';
        stackBtn.innerText = `Stack ${selectedCards.length} Card(s) (+${selectedSum} → Total +${game.pendingDraw + selectedSum})`;
        stackBtn.onclick = () => {
          const hasWild = selectedCards.some(c => c.color === 'wild');
          if (hasWild) {
            ui.pendingWildCards = selectedCards;
            renderActiveChat();
            return;
          }
          const lastCard = selectedCards[selectedCards.length - 1];
          ui.selectedStackIds = [];
          executeUnoPlayCards(chatCode, game, myPlayerIdx, selectedCards, lastCard.color, null);
        };
      } else {
        stackBtn.disabled = true;
        stackBtn.style.opacity = '0.55';
        stackBtn.style.cursor = 'not-allowed';
        stackBtn.innerText = selectedCards.length === 0
          ? `Tap +cards above to match +${game.requiredStackValue} (or Draw +${game.pendingDraw})`
          : `Selected +${selectedSum} / +${game.requiredStackValue} needed — tap another +card`;
      }
      footerSlot.appendChild(stackBtn);
    }

    if (game.status === 'finished') {
      const rematchBtn = document.createElement('button');
      rematchBtn.type = 'button';
      rematchBtn.className = 'game-rematch-btn';
      rematchBtn.innerText = 'Play Again (Deal New Hand)';
      rematchBtn.onclick = () => {
        const updated = JSON.parse(JSON.stringify(game));
        dealUnoHands(updated);
        unoUiState.delete(game.gameId);
        upsertGameMessage(chatCode, updated, false);
        broadcastGameState(chatCode, updated);
      };
      footerSlot.appendChild(rematchBtn);
    }
  }

  function handleUnoDrawAction(chatCode, game, playerIdx) {
    const updated = JSON.parse(JSON.stringify(game));
    const player = updated.players[playerIdx];
    if (!player || player.eliminated) return;

    // 1. Accepting an active +card penalty stack
    if (updated.pendingDraw > 0) {
      const count = updated.pendingDraw;
      const drawn = drawCardsFromUnoDeck(updated, count);
      player.hand.push(...drawn);
      updated.pendingDraw = 0;
      updated.requiredStackValue = 0;
      updated.lastLog = `${player.name} drew ${drawn.length} penalty card(s)!`;

      if (checkUnoKnockoutsAndWinner(updated)) {
        upsertGameMessage(chatCode, updated, false);
        broadcastGameState(chatCode, updated);
        return;
      }

      updated.turnIdx = getNextUnoPlayerIdx(updated, playerIdx, 1);
      upsertGameMessage(chatCode, updated, false);
      broadcastGameState(chatCode, updated);
      return;
    }

    // 2. Normal Draw: UNO No Mercy ("Draw Until You Can Play") vs Classic UNO ("Draw 1")
    if (updated.isNoMercy) {
      let drawnCount = 0;
      let foundPlayable = false;
      while (drawnCount < 30 && player.hand.length < 25) {
        const [card] = drawCardsFromUnoDeck(updated, 1);
        if (!card) break;
        player.hand.push(card);
        drawnCount++;
        if (canPlayNormalUnoCard(updated, card)) {
          foundPlayable = true;
          break;
        }
      }

      updated.lastLog = foundPlayable
        ? `${player.name} drew ${drawnCount} card(s) until finding a playable card!`
        : `${player.name} drew ${drawnCount} card(s)!`;

      if (checkUnoKnockoutsAndWinner(updated)) {
        upsertGameMessage(chatCode, updated, false);
        broadcastGameState(chatCode, updated);
        return;
      }

      // If they didn't find a playable card, advance turn
      if (!foundPlayable) {
        updated.turnIdx = getNextUnoPlayerIdx(updated, playerIdx, 1);
      }
    } else {
      const [card] = drawCardsFromUnoDeck(updated, 1);
      if (card) {
        player.hand.push(card);
        if (canPlayNormalUnoCard(updated, card)) {
          updated.lastLog = `${player.name} drew a playable card!`;
        } else {
          updated.lastLog = `${player.name} drew 1 card and passed.`;
          updated.turnIdx = getNextUnoPlayerIdx(updated, playerIdx, 1);
        }
      } else {
        updated.turnIdx = getNextUnoPlayerIdx(updated, playerIdx, 1);
      }
    }

    upsertGameMessage(chatCode, updated, false);
    broadcastGameState(chatCode, updated);
  }

  function executeUnoPlayCards(chatCode, game, playerIdx, cardsToPlay, chosenColor, swapTargetIdx) {
    const updated = JSON.parse(JSON.stringify(game));
    const player = updated.players[playerIdx];
    if (!player || player.eliminated || !cardsToPlay || cardsToPlay.length === 0) return;

    // Remove played cards from player's hand and push to discard pile
    const playIds = new Set(cardsToPlay.map(c => c.id));
    const actualCards = player.hand.filter(c => playIds.has(c.id));
    if (actualCards.length === 0) return;

    player.hand = player.hand.filter(c => !playIds.has(c.id));
    updated.discardPile.push(...actualCards);

    const lastCard = actualCards[actualCards.length - 1];
    updated.activeColor = chosenColor && chosenColor !== 'wild'
      ? chosenColor
      : (lastCard.color !== 'wild' ? lastCard.color : updated.activeColor);

    const totalStackAdded = actualCards.reduce((sum, c) => sum + (c.drawVal || 0), 0);
    const maxCardDrawVal = actualCards.reduce((max, c) => Math.max(max, c.drawVal || 0), 0);

    let stepAdvance = 1;
    let logMsg = actualCards.length > 1
      ? `${player.name} stacked ${actualCards.length} cards (+${totalStackAdded})!`
      : `${player.name} played ${updated.activeColor.toUpperCase()} ${lastCard.value}`;

    // Handle Draw Stack Escalation
    if (totalStackAdded > 0) {
      updated.pendingDraw += totalStackAdded;
      updated.requiredStackValue = Math.max(updated.requiredStackValue, maxCardDrawVal);
      logMsg += ` • Stack is now +${updated.pendingDraw}!`;
    }

    // Handle Special Card Effects
    const activeCount = getActiveUnoPlayers(updated).length;

    if (lastCard.value === 'Reverse' || lastCard.value === 'Wild Reverse +4') {
      updated.direction *= -1;
      if (activeCount === 2 && lastCard.value === 'Reverse') {
        stepAdvance = 0; // In 2-player Classic UNO, Reverse acts like Skip
      }
      logMsg += ' • Direction reversed!';
    } else if (lastCard.value === 'Skip') {
      stepAdvance = 2;
      logMsg += ' • Next player skipped!';
    } else if (lastCard.value === 'Skip Everyone') {
      stepAdvance = 0;
      logMsg += ' • Everyone skipped — your turn again!';
    } else if (lastCard.value === 'Discard All') {
      const matching = player.hand.filter(c => c.color === lastCard.color);
      if (matching.length > 0) {
        player.hand = player.hand.filter(c => c.color !== lastCard.color);
        updated.discardPile.push(...matching);
        logMsg += ` • Discarded ${matching.length} extra ${lastCard.color} card(s)!`;
      }
    } else if (updated.isNoMercy && lastCard.value === '0') {
      // Pass all active players' hands in turn direction
      const activeIndices = updated.players
        .map((p, idx) => (!p.eliminated ? idx : -1))
        .filter(idx => idx !== -1);
      if (activeIndices.length >= 2) {
        const savedHands = activeIndices.map(idx => updated.players[idx].hand);
        for (let i = 0; i < activeIndices.length; i++) {
          const fromPos = updated.direction === 1
            ? (i - 1 + activeIndices.length) % activeIndices.length
            : (i + 1) % activeIndices.length;
          updated.players[activeIndices[i]].hand = savedHands[fromPos];
        }
        logMsg += ' • 0 Played: All hands passed!';
      }
    } else if (updated.isNoMercy && lastCard.value === '7' && typeof swapTargetIdx === 'number') {
      const targetPlayer = updated.players[swapTargetIdx];
      if (targetPlayer && !targetPlayer.eliminated) {
        const tempHand = player.hand;
        player.hand = targetPlayer.hand;
        targetPlayer.hand = tempHand;
        logMsg += ` • 7 Played: Swapped hands with ${targetPlayer.name}!`;
      }
    } else if (lastCard.value === 'Color Roulette') {
      const victimIdx = getNextUnoPlayerIdx(updated, playerIdx, 1);
      const victim = updated.players[victimIdx];
      if (victim && !victim.eliminated) {
        let drawnCount = 0;
        while (drawnCount < 30 && victim.hand.length < 25) {
          const [drawn] = drawCardsFromUnoDeck(updated, 1);
          if (!drawn) break;
          victim.hand.push(drawn);
          drawnCount++;
          if (drawn.color === updated.activeColor) break;
        }
        logMsg += ` • Color Roulette (${updated.activeColor.toUpperCase()}): ${victim.name} drew ${drawnCount} card(s)!`;
        stepAdvance = 2; // Victim loses their turn after Color Roulette
      }
    }

    if (player.hand.length === 1) {
      logMsg += ` • ⚠️ ${player.name} yells UNO!`;
    }
    updated.lastLog = logMsg;

    if (checkUnoKnockoutsAndWinner(updated)) {
      upsertGameMessage(chatCode, updated, false);
      broadcastGameState(chatCode, updated);
      return;
    }

    updated.turnIdx = stepAdvance === 0
      ? playerIdx
      : getNextUnoPlayerIdx(updated, playerIdx, stepAdvance);

    upsertGameMessage(chatCode, updated, false);
    broadcastGameState(chatCode, updated);
  }

  /* =========================================================================
     2. TRIVIA, CHESS, TIC-TAC-TOE & CONNECT 4 ENGINES
     ========================================================================= */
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

  const cloneBoard = (board) => board.map(row => row.slice());
  const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const pieceColor = (p) => (p ? p[0] : null);
  const pieceType = (p) => (p ? p[1] : null);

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
    const pawnDir = byColor === 'w' ? -1 : 1;
    const pawnRow = targetR - pawnDir;
    for (const dc of [-1, 1]) {
      const pc = targetC + dc;
      if (inBounds(pawnRow, pc) && board[pawnRow][pc] === byColor + 'P') return true;
    }

    const knightDeltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (const [dr, dc] of knightDeltas) {
      const nr = targetR + dr, nc = targetC + dc;
      if (inBounds(nr, nc) && board[nr][nc] === byColor + 'N') return true;
    }

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = targetR + dr, kc = targetC + dc;
        if (inBounds(kr, kc) && board[kr][kc] === byColor + 'K') return true;
      }
    }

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
    return isSquareAttacked(board, kingPos[0], kingPos[1], color === 'w' ? 'b' : 'w');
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

      const r1 = r + dir;
      if (inBounds(r1, c) && !board[r1][c]) {
        moves.push({ from: [r, c], to: [r1, c], promotion: r1 === promRow });
        const r2 = r + dir * 2;
        if (r === startRow && !board[r2][c]) {
          moves.push({ from: [r, c], to: [r2, c], doublePawn: true });
        }
      }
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

      const homeRow = color === 'w' ? 7 : 0;
      const rights = state.castling || {};
      if (r === homeRow && c === 4 && !isInCheck(board, color)) {
        const kRight = color === 'w' ? rights.wK : rights.bK;
        if (kRight && board[homeRow][7] === color + 'R' && !board[homeRow][5] && !board[homeRow][6]) {
          if (!isSquareAttacked(board, homeRow, 5, enemy) && !isSquareAttacked(board, homeRow, 6, enemy)) {
            moves.push({ from: [r, c], to: [homeRow, 6], castle: 'K' });
          }
        }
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
    if (move.enPassant) next[fr][tc] = null;
    if (move.castle === 'K') {
      next[fr][5] = next[fr][7];
      next[fr][7] = null;
    } else if (move.castle === 'Q') {
      next[fr][3] = next[fr][0];
      next[fr][0] = null;
    }
    next[tr][tc] = move.promotion ? (color + (promoPiece || 'Q')) : piece;
    return next;
  }

  function getLegalMovesFrom(state, r, c) {
    const piece = state.board[r][c];
    if (!piece || pieceColor(piece) !== state.turn) return [];
    const color = state.turn;
    return generatePseudoMoves(state, r, c).filter(m => !isInCheck(applyMoveToBoard(state.board, m, 'Q'), color));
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
    return minors.length <= 1;
  }

  /* --- MODAL LAUNCHER & SYNC DISPATCH --- */
  function openGamesModal() {
    if (!activeChatCode) return;
    injectUnoAssets();
    document.getElementById('gamesModal').classList.remove('hidden');
  }

  function closeGamesModal() {
    document.getElementById('gamesModal').classList.add('hidden');
  }

  function startNewGame(kind) {
    const chatCode = activeChatCode;
    if (!chatCode) return;
    const chat = chats.get(chatCode);
    if (!chat) return;

    closeGamesModal();

    const myName = getSafeDisplayName(document.getElementById('displayName').value, myCode);
    const gameId = `game_${myCode}_${Date.now()}_${generateRandomSuffix()}`;
    let gameState = null;

    if (kind === 'uno' || kind === 'uno_nm') {
      gameState = createUnoGameState(gameId, kind === 'uno_nm', chat, myName);
    } else if (kind === 'chess') {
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
    const chat = chats.get(chatCode);
    if (!chat) return;
    const topic = chat.isGroup ? (GROUP_TOPIC_PREFIX + chatCode) : (TOPIC_PREFIX + chatCode);
    const myName = getSafeDisplayName(document.getElementById('displayName').value, myCode);

    sendPublishPacket(topic, JSON.stringify({
      type: 'GAME_SYNC',
      from: myCode,
      name: myName,
      game: gameState
    }));
  }

  function upsertGameMessage(chatCode, gameState, isIncoming) {
    const chat = chats.get(chatCode);
    if (!chat) return;

    const labelMap = {
      uno: '🃏 UNO match',
      uno_nm: '🔥 UNO No Mercy match',
      chess: '♟️ Chess match',
      ttt: '🎮 Tic-Tac-Toe game',
      c4: '🟢 Connect 4 game',
      trivia: '🧠 Quick Trivia'
    };
    const label = labelMap[gameState.kind] || '🎮 Mini-game';

    const existing = chat.messages.find(m => m.type === 'game' && m.game && m.game.gameId === gameState.gameId);
    if (existing) {
      existing.game = gameState;
      existing.text = label;
    } else {
      chat.messages.push({
        id: gameState.gameId,
        type: 'game',
        text: label,
        time: formatTimeNow(),
        game: gameState
      });
      if (isIncoming && activeChatCode !== chatCode) {
        chat.unread = (chat.unread || 0) + 1;
      }
    }

    persistCurrentAccount();
    renderChatList();
    if (activeChatCode === chatCode) renderActiveChat();
  }

  function handleIncomingSync(chatCode, data) {
    if (!data || !data.game || !data.game.gameId) return;
    const chat = chats.get(chatCode);
    if (!chat) return;

    const alreadyExists = chat.messages.some(m => m.type === 'game' && m.game && m.game.gameId === data.game.gameId);
    upsertGameMessage(chatCode, data.game, true);

    if (!alreadyExists) {
      const senderName = getSafeDisplayName(data.name, data.from);
      const niceTitle = data.game.kind === 'uno_nm' ? 'UNO No Mercy' : data.game.kind.toUpperCase();
      triggerVisualAlert(chatCode, `${senderName} started ${niceTitle}`, 'Tap to play');
    }
  }

  const chessUiState = new Map();

  function renderGameCard(game) {
    injectUnoAssets();
    const card = document.createElement('div');
    card.className = 'game-card'
      + (game.kind === 'chess' ? ' chess-card' : '')
      + ((game.kind === 'uno' || game.kind === 'uno_nm') ? ' uno-card-shell' : '');

    if (game.kind === 'uno' || game.kind === 'uno_nm') renderUno(card, game);
    else if (game.kind === 'chess') renderChess(card, game);
    else if (game.kind === 'ttt') renderTicTacToe(card, game);
    else if (game.kind === 'c4') renderConnect4(card, game);
    else if (game.kind === 'trivia') renderTrivia(card, game);

    return card;
  }

  /* --- CHESS RENDERER & MOVE EXECUTION --- */
  function renderChess(card, game) {
    const myName = getSafeDisplayName(document.getElementById('displayName').value, myCode);
    const chatCode = activeChatCode;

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

    const legalMoves = (isMyTurn && ui.selected) ? getLegalMovesFrom(game, ui.selected[0], ui.selected[1]) : [];
    const checkedKing = game.inCheck ? findKing(game.board, game.turn) : null;

    card.innerHTML = `
      <div class="game-card-header">
        <span class="game-badge">♞ Chess (1v1)</span>
        <span style="font-size:11px; color:var(--muted);">
          ♔ ${escapeHtml(game.whiteName)} vs ♚ ${escapeHtml(game.blackName || 'Open')}
        </span>
      </div>
      <div class="game-status-text">${escapeHtml(statusText)}</div>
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
          executeChessMove(chatCode, game, move, pType, myName);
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

        if (ui.selected && ui.selected[0] === r && ui.selected[1] === c) sq.classList.add('selected');
        if (game.lastMove && ((game.lastMove.from[0] === r && game.lastMove.from[1] === c) || (game.lastMove.to[0] === r && game.lastMove.to[1] === c))) {
          sq.classList.add('last-move');
        }
        if (checkedKing && checkedKing[0] === r && checkedKing[1] === c) sq.classList.add('in-check');

        const matchedMove = legalMoves.find(m => m.to[0] === r && m.to[1] === c);
        if (matchedMove) sq.classList.add(piece || matchedMove.enPassant ? 'legal-capture' : 'legal-dot');

        if (piece) {
          const span = document.createElement('span');
          span.className = pieceColor(piece) === 'w' ? 'chess-piece-w' : 'chess-piece-b';
          span.innerText = CHESS_GLYPHS[piece];
          sq.appendChild(span);
        }

        sq.onclick = () => {
          if (!isMyTurn) return;
          ui.pendingPromo = null;

          if (matchedMove) {
            if (matchedMove.promotion) {
              ui.pendingPromo = matchedMove;
              renderActiveChat();
              return;
            }
            ui.selected = null;
            executeChessMove(chatCode, game, matchedMove, 'Q', myName);
            return;
          }

          if (piece && pieceColor(piece) === mySide) {
            ui.selected = (ui.selected && ui.selected[0] === r && ui.selected[1] === c) ? null : [r, c];
            renderActiveChat();
          } else if (ui.selected) {
            ui.selected = null;
            renderActiveChat();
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

  function executeChessMove(chatCode, game, move, promoPiece, myName) {
    const [fr, fc] = move.from;
    const [tr, tc] = move.to;
    const movingPiece = game.board[fr][fc];
    const capturedPiece = game.board[tr][tc];
    const color = pieceColor(movingPiece);
    const nextTurn = color === 'w' ? 'b' : 'w';

    const nextBoard = applyMoveToBoard(game.board, move, promoPiece);

    const castling = { ...(game.castling || { wK: true, wQ: true, bK: true, bQ: true }) };
    if (movingPiece === 'wK') { castling.wK = false; castling.wQ = false; }
    if (movingPiece === 'bK') { castling.bK = false; castling.bQ = false; }
    if ((fr === 7 && fc === 0) || (tr === 7 && tc === 0)) castling.wQ = false;
    if ((fr === 7 && fc === 7) || (tr === 7 && tc === 7)) castling.wK = false;
    if ((fr === 0 && fc === 0) || (tr === 0 && tc === 0)) castling.bQ = false;
    if ((fr === 0 && fc === 7) || (tr === 0 && tc === 7)) castling.bK = false;

    const enPassant = move.doublePawn ? [(fr + tr) / 2, fc] : null;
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

  /* --- TIC-TAC-TOE RENDERER --- */
  function checkTttWinner(b) {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a, c, d] of lines) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return null;
  }

  function renderTicTacToe(card, game) {
    const myName = getSafeDisplayName(document.getElementById('displayName').value, myCode);
    const chatCode = activeChatCode;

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
      <div class="game-status-text">${escapeHtml(statusText)}</div>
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
        const reset = { ...game, board: Array(9).fill(''), turn: 'X', winner: null, draw: false };
        upsertGameMessage(chatCode, reset, false);
        broadcastGameState(chatCode, reset);
      };
    }
  }

  /* --- CONNECT 4 RENDERER --- */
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
    const myName = getSafeDisplayName(document.getElementById('displayName').value, myCode);
    const chatCode = activeChatCode;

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
      <div class="game-status-text">${escapeHtml(statusText)}</div>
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
        const reset = { ...game, board: Array(42).fill(0), turn: 1, winner: 0, draw: false };
        upsertGameMessage(chatCode, reset, false);
        broadcastGameState(chatCode, reset);
      };
    }
  }

  /* --- QUICK TRIVIA RENDERER --- */
  function renderTrivia(card, game) {
    const myName = getSafeDisplayName(document.getElementById('displayName').value, myCode);
    const chatCode = activeChatCode;
    const answers = game.answers || {};
    const myAnswer = answers[myCode];
    const hasAnswered = Boolean(myAnswer);

    card.innerHTML = `
      <div class="game-card-header">
        <span class="game-badge">🧠 Quick Trivia</span>
        <span style="font-size:11px; color:var(--muted);">${Object.keys(answers).length} answered</span>
      </div>
      <div class="trivia-question">${escapeHtml(game.question)}</div>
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
        <span>${escapeHtml(optText)}</span>
        <span class="trivia-voters">${pickers.length ? escapeHtml(pickers.join(', ')) : ''}</span>
      `;

      btn.onclick = () => {
        if (hasAnswered) return;
        const updated = {
          ...game,
          answers: { ...answers, [myCode]: { name: myName, choice: idx } }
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

  return {
    openGamesModal,
    closeGamesModal,
    startNewGame,
    handleIncomingSync,
    renderGameCard
  };
})();
