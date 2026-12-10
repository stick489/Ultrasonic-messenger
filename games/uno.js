/* games/uno.js — Classic UNO & UNO No Mercy (with Equal-Value +Card Stacking) */
(() => {
  if (!document.getElementById('uno-game-styles')) {
    const style = document.createElement('style');
    style.id = 'uno-game-styles';
    style.textContent = `
      .game-card.uno-card-shell { max-width: 440px; }
      .game-badge.no-mercy { color: #f87171; }
      .uno-players-strip { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-bottom: 10px; }
      .uno-player-pill {
        background: #222b29; border: 1px solid rgba(255,255,255,0.12); border-radius: 999px;
        padding: 4px 10px; font-size: 11px; color: #f3f5f4; display: inline-flex; align-items: center; gap: 5px;
      }
      .uno-player-pill.active-turn { border-color: #19b86b; background: rgba(25,184,107,0.16); font-weight: 700; }
      .uno-player-pill.eliminated { opacity: 0.45; text-decoration: line-through; }
      .uno-badge-uno { background: #ef4444; color: #fff; font-size: 9.5px; font-weight: 800; padding: 1px 5px; border-radius: 6px; }
      .uno-badge-danger { background: #f59e0b; color: #111; font-size: 9.5px; font-weight: 800; padding: 1px 5px; border-radius: 6px; }
      .uno-table-center {
        display: flex; align-items: center; justify-content: center; gap: 14px;
        background: #121917; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 12px; margin-bottom: 10px;
      }
      .uno-deck-btn {
        width: 68px; height: 96px; border-radius: 11px; background: linear-gradient(145deg, #27322f, #161d1b);
        border: 2px solid rgba(255,255,255,0.22); color: #fff; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 4px; cursor: pointer; padding: 5px; text-align: center;
      }
      .uno-deck-btn:hover:not(:disabled) { transform: translateY(-2px); border-color: #19b86b; }
      .uno-deck-btn:disabled { opacity: 0.45; cursor: default; }
      .uno-deck-btn.penalty-draw { border-color: #ef4444; background: linear-gradient(145deg, #4a1919, #261111); }
      .uno-physical-card {
        width: 68px; height: 96px; border-radius: 11px; border: 2.5px solid #fff;
        display: flex; flex-direction: column; align-items: center; justify-content: space-between;
        padding: 5px 6px; font-weight: 800; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.8);
        box-shadow: 0 5px 12px rgba(0,0,0,0.45); user-select: none;
      }
      .uno-physical-card.c-red, .uno-hand-card.c-red { background: linear-gradient(155deg, #ef4444, #b91c1c); }
      .uno-physical-card.c-yellow, .uno-hand-card.c-yellow { background: linear-gradient(155deg, #eab308, #a16207); }
      .uno-physical-card.c-green, .uno-hand-card.c-green { background: linear-gradient(155deg, #22c55e, #15803d); }
      .uno-physical-card.c-blue, .uno-hand-card.c-blue { background: linear-gradient(155deg, #3b82f6, #1d4ed8); }
      .uno-physical-card.c-wild, .uno-hand-card.c-wild {
        background: conic-gradient(from 45deg, #ef4444 0 90deg, #3b82f6 90deg 180deg, #eab308 180deg 270deg, #22c55e 270deg 360deg);
      }
      .uno-card-corner { font-size: 9.5px; line-height: 1; align-self: flex-start; }
      .uno-card-corner.bottom { align-self: flex-end; transform: rotate(180deg); }
      .uno-card-center {
        background: rgba(15,20,19,0.42); border-radius: 8px; padding: 3px 5px;
        font-size: 11px; line-height: 1.1; text-align: center; max-width: 100%; word-break: break-word;
      }
      .uno-active-color-pill {
        display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px;
        font-size: 11px; font-weight: 800; text-transform: uppercase; border: 1px solid rgba(255,255,255,0.25); color: #fff;
      }
      .uno-active-color-pill.c-red { background: #dc2626; }
      .uno-active-color-pill.c-yellow { background: #ca8a04; }
      .uno-active-color-pill.c-green { background: #16a34a; }
      .uno-active-color-pill.c-blue { background: #2563eb; }
      .uno-stack-banner {
        background: rgba(239,68,68,0.16); border: 1px solid rgba(239,68,68,0.45); color: #fecaca;
        border-radius: 10px; padding: 7px 10px; font-size: 11.5px; text-align: center; margin-bottom: 10px; line-height: 1.4;
      }
      .uno-sub-bar {
        background: #222b29; border: 1px solid rgba(25,184,107,0.45); border-radius: 11px;
        padding: 8px; margin-bottom: 10px; text-align: center;
      }
      .uno-sub-bar-title { font-size: 11px; color: #e4eae8; margin-bottom: 6px; font-weight: 600; }
      .uno-color-choices { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
      .uno-color-btn {
        border: 1.5px solid #fff; border-radius: 8px; padding: 7px 4px; font-size: 11px;
        font-weight: 800; color: #fff; cursor: pointer; text-shadow: 0 1px 2px rgba(0,0,0,0.7);
      }
      .uno-color-btn.c-red { background: #dc2626; }
      .uno-color-btn.c-yellow { background: #ca8a04; }
      .uno-color-btn.c-green { background: #16a34a; }
      .uno-color-btn.c-blue { background: #2563eb; }
      .uno-target-choices { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
      .uno-target-btn {
        background: #17201e; border: 1px solid #19b86b; color: #f3f5f4;
        border-radius: 8px; padding: 6px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer;
      }
      .uno-target-btn:hover { background: rgba(25,184,107,0.25); }
      .uno-hand-area {
        display: flex; flex-wrap: wrap; gap: 6px; justify-content: center;
        max-height: 230px; overflow-y: auto; padding: 8px 2px 4px; margin-bottom: 8px;
      }
      .uno-hand-card {
        width: 56px; height: 80px; border-radius: 9px; border: 2px solid rgba(255,255,255,0.85);
        display: flex; flex-direction: column; align-items: center; justify-content: space-between;
        padding: 4px; font-weight: 800; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.85); cursor: pointer;
      }
      .uno-hand-card.playable:hover { transform: translateY(-5px); box-shadow: 0 6px 14px rgba(25,184,107,0.45); }
      .uno-hand-card.dimmed { opacity: 0.4; cursor: not-allowed; }
      .uno-hand-card.stack-selected { transform: translateY(-7px); border-color: #fde047; box-shadow: 0 0 0 2.5px #fde047; }
      .uno-hand-corner { font-size: 9px; line-height: 1; align-self: flex-start; }
      .uno-hand-center {
        background: rgba(15,20,19,0.42); border-radius: 7px; padding: 2px 4px;
        font-size: 10px; line-height: 1.1; text-align: center; word-break: break-word;
      }
      .uno-action-row { display: flex; gap: 6px; margin-top: 4px; }
    `;
    document.head.appendChild(style);
  }

  const UNO_COLORS = ['red', 'yellow', 'green', 'blue'];
  const uiState = new Map();

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildUnoDeck(isNoMercy, suffixFn) {
    const cards = [];
    let seq = 1;
    const makeCard = (color, value, drawVal = 0) => ({
      id: `u_${seq++}_${suffixFn()}`,
      color, value, drawVal
    });

    for (const color of UNO_COLORS) {
      cards.push(makeCard(color, '0', 0));
      for (let n = 1; n <= 9; n++) {
        cards.push(makeCard(color, String(n), 0));
        cards.push(makeCard(color, String(n), 0));
      }
      cards.push(makeCard(color, 'Skip', 0), makeCard(color, 'Skip', 0));
      cards.push(makeCard(color, 'Reverse', 0), makeCard(color, 'Reverse', 0));
      cards.push(makeCard(color, '+2', 2), makeCard(color, '+2', 2));

      if (isNoMercy) {
        cards.push(makeCard(color, '+4', 4), makeCard(color, '+4', 4));
        cards.push(makeCard(color, 'Discard All', 0), makeCard(color, 'Discard All', 0));
        cards.push(makeCard(color, 'Skip Everyone', 0), makeCard(color, 'Skip Everyone', 0));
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

  function drawCards(game, count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      if (game.drawPile.length === 0) {
        if (game.discardPile.length <= 1) break;
        const top = game.discardPile[game.discardPile.length - 1];
        game.drawPile = shuffleArray(game.discardPile.slice(0, -1));
        game.discardPile = [top];
      }
      if (game.drawPile.length > 0) drawn.push(game.drawPile.pop());
    }
    return drawn;
  }

  function dealHands(game, suffixFn) {
    game.drawPile = buildUnoDeck(game.isNoMercy, suffixFn);
    game.discardPile = [];
    game.direction = 1;
    game.turnIdx = 0;
    game.pendingDraw = 0;
    game.requiredStackValue = 0;
    game.status = 'playing';
    game.winnerText = '';

    for (const p of game.players) {
      p.eliminated = false;
      p.hand = drawCards(game, 7);
    }

    let starterIdx = game.drawPile.findIndex(c => c.color !== 'wild' && /^[0-9]$/.test(c.value));
    if (starterIdx === -1) starterIdx = 0;
    const [starter] = game.drawPile.splice(starterIdx, 1);
    game.discardPile.push(starter);
    game.activeColor = starter.color === 'wild' ? 'red' : starter.color;
    game.lastLog = `Dealt 7 cards each • Starting card: ${starter.color.toUpperCase()} ${starter.value}`;
  }

  function getActivePlayers(game) { return game.players.filter(p => !p.eliminated); }

  function getNextPlayerIdx(game, fromIdx, steps = 1) {
    const n = game.players.length;
    if (n === 0) return 0;
    let idx = fromIdx, remaining = steps, guard = 0;
    while (remaining > 0 && guard < n * 4) {
      idx = (idx + game.direction + n) % n;
      if (!game.players[idx].eliminated) remaining--;
      guard++;
    }
    return idx;
  }

  function checkKnockoutsAndWinner(game) {
    for (const p of getActivePlayers(game)) {
      if (p.hand.length === 0) {
        game.status = 'finished';
        game.winnerText = `🏆 ${p.name} wins ${game.isNoMercy ? 'UNO No Mercy' : 'UNO'}!`;
        game.lastLog = game.winnerText;
        return true;
      }
    }
    if (game.isNoMercy) {
      for (const p of game.players) {
        if (!p.eliminated && p.hand.length >= 25) {
          p.eliminated = true;
          game.drawPile = shuffleArray(game.drawPile.concat(p.hand));
          p.hand = [];
          game.lastLog = `💀 ${p.name} hit 25+ cards — MERCY KNOCKOUT!`;
        }
      }
      const survivors = getActivePlayers(game);
      if (survivors.length === 1) {
        game.status = 'finished';
        game.winnerText = `🏆 ${survivors[0].name} wins by Mercy Knockout!`;
        game.lastLog = game.winnerText;
        return true;
      }
    }
    return false;
  }

  function canPlayNormalCard(game, card) {
    const top = game.discardPile[game.discardPile.length - 1];
    if (!top) return true;
    return card.color === 'wild' || card.color === game.activeColor || card.value === top.value;
  }

  function shortLabel(card) {
    return ({
      'Discard All': 'DISC ALL',
      'Skip Everyone': 'SKIP ALL',
      'Wild Reverse +4': 'REV +4',
      'Wild +4': '+4',
      'Wild +6': '+6',
      'Wild +10': '+10',
      'Color Roulette': 'ROULETTE'
    })[card.value] || card.value;
  }

  function handleDraw(ctx, game, playerIdx) {
    const updated = JSON.parse(JSON.stringify(game));
    const player = updated.players[playerIdx];
    if (!player || player.eliminated) return;

    if (updated.pendingDraw > 0) {
      const drawn = drawCards(updated, updated.pendingDraw);
      player.hand.push(...drawn);
      updated.pendingDraw = 0;
      updated.requiredStackValue = 0;
      updated.lastLog = `${player.name} drew ${drawn.length} penalty card(s)!`;
      if (!checkKnockoutsAndWinner(updated)) updated.turnIdx = getNextPlayerIdx(updated, playerIdx, 1);
      ctx.commit(ctx.activeChatCode, updated);
      return;
    }

    if (updated.isNoMercy) {
      let drawnCount = 0, foundPlayable = false;
      while (drawnCount < 30 && player.hand.length < 25) {
        const [card] = drawCards(updated, 1);
        if (!card) break;
        player.hand.push(card);
        drawnCount++;
        if (canPlayNormalCard(updated, card)) { foundPlayable = true; break; }
      }
      updated.lastLog = foundPlayable
        ? `${player.name} drew ${drawnCount} card(s) until finding a playable card!`
        : `${player.name} drew ${drawnCount} card(s)!`;
      if (!checkKnockoutsAndWinner(updated) && !foundPlayable) {
        updated.turnIdx = getNextPlayerIdx(updated, playerIdx, 1);
      }
    } else {
      const [card] = drawCards(updated, 1);
      if (card) {
        player.hand.push(card);
        if (canPlayNormalCard(updated, card)) {
          updated.lastLog = `${player.name} drew a playable card!`;
        } else {
          updated.lastLog = `${player.name} drew 1 card and passed.`;
          updated.turnIdx = getNextPlayerIdx(updated, playerIdx, 1);
        }
      } else {
        updated.turnIdx = getNextPlayerIdx(updated, playerIdx, 1);
      }
    }
    ctx.commit(ctx.activeChatCode, updated);
  }

  function executePlay(ctx, game, playerIdx, cardsToPlay, chosenColor, swapTargetIdx) {
    const updated = JSON.parse(JSON.stringify(game));
    const player = updated.players[playerIdx];
    if (!player || player.eliminated || !cardsToPlay || cardsToPlay.length === 0) return;

    const playIds = new Set(cardsToPlay.map(c => c.id));
    const actualCards = player.hand.filter(c => playIds.has(c.id));
    if (actualCards.length === 0) return;

    player.hand = player.hand.filter(c => !playIds.has(c.id));
    updated.discardPile.push(...actualCards);

    const lastCard = actualCards[actualCards.length - 1];
    updated.activeColor = (chosenColor && chosenColor !== 'wild')
      ? chosenColor
      : (lastCard.color !== 'wild' ? lastCard.color : updated.activeColor);

    const totalStackAdded = actualCards.reduce((sum, c) => sum + (c.drawVal || 0), 0);
    const maxCardDrawVal = actualCards.reduce((max, c) => Math.max(max, c.drawVal || 0), 0);

    let stepAdvance = 1;
    let logMsg = actualCards.length > 1
      ? `${player.name} stacked ${actualCards.length} cards (+${totalStackAdded})!`
      : `${player.name} played ${updated.activeColor.toUpperCase()} ${lastCard.value}`;

    if (totalStackAdded > 0) {
      updated.pendingDraw += totalStackAdded;
      updated.requiredStackValue = Math.max(updated.requiredStackValue, maxCardDrawVal);
      logMsg += ` • Stack is now +${updated.pendingDraw}!`;
    }

    const activeCount = getActivePlayers(updated).length;
    if (lastCard.value === 'Reverse' || lastCard.value === 'Wild Reverse +4') {
      updated.direction *= -1;
      if (activeCount === 2 && lastCard.value === 'Reverse') stepAdvance = 0;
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
      const activeIndices = updated.players.map((p, idx) => (!p.eliminated ? idx : -1)).filter(idx => idx !== -1);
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
        const tmp = player.hand;
        player.hand = targetPlayer.hand;
        targetPlayer.hand = tmp;
        logMsg += ` • 7 Played: Swapped hands with ${targetPlayer.name}!`;
      }
    } else if (lastCard.value === 'Color Roulette') {
      const victimIdx = getNextPlayerIdx(updated, playerIdx, 1);
      const victim = updated.players[victimIdx];
      if (victim && !victim.eliminated) {
        let drawnCount = 0;
        while (drawnCount < 30 && victim.hand.length < 25) {
          const [drawn] = drawCards(updated, 1);
          if (!drawn) break;
          victim.hand.push(drawn);
          drawnCount++;
          if (drawn.color === updated.activeColor) break;
        }
        logMsg += ` • Color Roulette (${updated.activeColor.toUpperCase()}): ${victim.name} drew ${drawnCount} card(s)!`;
        stepAdvance = 2;
      }
    }

    if (player.hand.length === 1) logMsg += ` • ⚠️ ${player.name} yells UNO!`;
    updated.lastLog = logMsg;

    if (checkKnockoutsAndWinner(updated)) {
      ctx.commit(ctx.activeChatCode, updated);
      return;
    }

    updated.turnIdx = stepAdvance === 0 ? playerIdx : getNextPlayerIdx(updated, playerIdx, stepAdvance);
    ctx.commit(ctx.activeChatCode, updated);
  }

  const unoHandler = {
    create(ctx, kind, gameId) {
      const isNoMercy = kind === 'uno_nm';
      const isGroup = Boolean(ctx.chat && ctx.chat.isGroup);
      const state = {
        gameId, kind, isNoMercy,
        status: isGroup ? 'lobby' : 'playing',
        players: [{ code: ctx.myCode, name: ctx.myName, hand: [], eliminated: false }],
        drawPile: [], discardPile: [], activeColor: 'red',
        turnIdx: 0, direction: 1, pendingDraw: 0, requiredStackValue: 0,
        lastLog: isGroup ? 'Waiting for players to join...' : 'Game started!',
        winnerText: ''
      };
      if (!isGroup && ctx.chat) {
        state.players.push({ code: ctx.chat.code, name: ctx.chat.name, hand: [], eliminated: false });
        dealHands(state, ctx.generateRandomSuffix);
      }
      return state;
    },

    render(card, game, ctx) {
      card.classList.add('uno-card-shell');
      if (!uiState.has(game.gameId)) {
        uiState.set(game.gameId, { selectedStackIds: [], pendingWildCards: null, pendingSwapCard: null });
      }
      const ui = uiState.get(game.gameId);

      if (game.status === 'lobby') {
        const joined = game.players.some(p => p.code === ctx.myCode);
        card.innerHTML = `
          <div class="game-card-header">
            <span class="game-badge ${game.isNoMercy ? 'no-mercy' : ''}">${game.isNoMercy ? '🔥 UNO No Mercy' : '🃏 Classic UNO'}</span>
            <span style="font-size:11px; color:var(--muted);">${game.players.length} player(s)</span>
          </div>
          <div class="game-status-text">Group Lobby • Join before dealing!</div>
          <div class="uno-players-strip">
            ${game.players.map(p => `<span class="uno-player-pill">${ctx.escapeHtml(p.name)}</span>`).join('')}
          </div>
          <div class="uno-action-row">
            ${!joined ? `<button type="button" class="game-rematch-btn join-btn">Join Game</button>` : ''}
            ${game.players.length >= 2
              ? `<button type="button" class="game-rematch-btn deal-btn" style="background:#19b86b;color:#052013;">Deal Cards &amp; Start</button>`
              : `<button type="button" class="game-rematch-btn" disabled style="opacity:0.5;">Need 2+ players</button>`}
          </div>
        `;
        const joinBtn = card.querySelector('.join-btn');
        if (joinBtn) joinBtn.onclick = () => {
          const updated = JSON.parse(JSON.stringify(game));
          if (!updated.players.some(p => p.code === ctx.myCode)) {
            updated.players.push({ code: ctx.myCode, name: ctx.myName, hand: [], eliminated: false });
          }
          ctx.commit(ctx.activeChatCode, updated);
        };
        const dealBtn = card.querySelector('.deal-btn');
        if (dealBtn) dealBtn.onclick = () => {
          const updated = JSON.parse(JSON.stringify(game));
          dealHands(updated, ctx.generateRandomSuffix);
          ctx.commit(ctx.activeChatCode, updated);
        };
        return;
      }

      const currentPlayer = game.players[game.turnIdx] || game.players[0];
      const myPlayerIdx = game.players.findIndex(p => p.code === ctx.myCode);
      const myPlayer = myPlayerIdx !== -1 ? game.players[myPlayerIdx] : null;
      const isMyTurn = game.status === 'playing' && myPlayer && !myPlayer.eliminated && currentPlayer.code === ctx.myCode;
      const topCard = game.discardPile[game.discardPile.length - 1];

      if (!isMyTurn || game.pendingDraw === 0) ui.selectedStackIds = [];
      else if (myPlayer) {
        const handIds = new Set(myPlayer.hand.map(c => c.id));
        ui.selectedStackIds = ui.selectedStackIds.filter(id => handIds.has(id));
      }

      const dirArrow = game.direction === 1 ? '↻' : '↺';
      const statusLine = game.status === 'finished'
        ? (game.winnerText || 'Game Over')
        : (isMyTurn
          ? (game.pendingDraw > 0 ? `⚠️ YOUR TURN — Stack +${game.requiredStackValue} or draw +${game.pendingDraw}!` : `🟢 Your turn (${dirArrow})`)
          : `Waiting for ${currentPlayer.name} (${dirArrow})...`);

      card.innerHTML = `
        <div class="game-card-header">
          <span class="game-badge ${game.isNoMercy ? 'no-mercy' : ''}">${game.isNoMercy ? '🔥 UNO No Mercy' : '🃏 Classic UNO'}</span>
          <span class="uno-active-color-pill c-${ctx.escapeHtml(game.activeColor)}">Color: ${ctx.escapeHtml(game.activeColor)}</span>
        </div>
        <div class="game-status-text">${ctx.escapeHtml(statusLine)}</div>
        <div class="uno-players-strip">
          ${game.players.map((p, idx) => `
            <span class="uno-player-pill ${(game.status === 'playing' && idx === game.turnIdx && !p.eliminated) ? 'active-turn' : ''} ${p.eliminated ? 'eliminated' : ''}">
              ${ctx.escapeHtml(p.name)} (${p.eliminated ? 'OUT' : p.hand.length})
              ${(!p.eliminated && p.hand.length === 1) ? '<span class="uno-badge-uno">UNO!</span>' : ''}
              ${(game.isNoMercy && !p.eliminated && p.hand.length >= 20) ? `<span class="uno-badge-danger">${p.hand.length}/25</span>` : ''}
            </span>
          `).join('')}
        </div>
        ${game.pendingDraw > 0 && game.status === 'playing' ? `
          <div class="uno-stack-banner">
            <strong>Active Draw Stack: +${game.pendingDraw} cards</strong><br/>
            Stack draw card(s) totaling at least <strong>+${game.requiredStackValue}</strong> or draw ${game.pendingDraw}.
          </div>
        ` : ''}
        <div class="uno-table-center">
          <button type="button" class="uno-deck-btn ${game.pendingDraw > 0 ? 'penalty-draw' : ''}" ${!isMyTurn ? 'disabled' : ''}>
            <span style="font-size:18px;">🎴</span>
            <span style="font-size:10.5px;font-weight:800;">${game.pendingDraw > 0 ? `DRAW +${game.pendingDraw}` : (game.isNoMercy ? 'DRAW TIL PLAY' : 'DRAW 1')}</span>
            <span style="font-size:9px;opacity:0.75;">${game.drawPile.length} left</span>
          </button>
          ${topCard ? `
            <div class="uno-physical-card c-${ctx.escapeHtml(topCard.color)}">
              <span class="uno-card-corner">${ctx.escapeHtml(shortLabel(topCard))}</span>
              <span class="uno-card-center">${ctx.escapeHtml(shortLabel(topCard))}</span>
              <span class="uno-card-corner bottom">${ctx.escapeHtml(shortLabel(topCard))}</span>
            </div>
          ` : ''}
        </div>
        <div style="font-size:11px;color:var(--muted);text-align:center;margin-bottom:8px;">${ctx.escapeHtml(game.lastLog || '')}</div>
        <div class="uno-sub-slot"></div>
        <div class="uno-hand-area"></div>
        <div class="uno-footer-slot"></div>
      `;

      const deckBtn = card.querySelector('.uno-deck-btn');
      if (deckBtn && isMyTurn) {
        deckBtn.onclick = () => {
          ui.selectedStackIds = [];
          ui.pendingWildCards = null;
          ui.pendingSwapCard = null;
          handleDraw(ctx, game, myPlayerIdx);
        };
      }

      const subSlot = card.querySelector('.uno-sub-slot');
      if (isMyTurn && ui.pendingWildCards) {
        const bar = document.createElement('div');
        bar.className = 'uno-sub-bar';
        bar.innerHTML = `<div class="uno-sub-bar-title">Choose next color:</div><div class="uno-color-choices">${UNO_COLORS.map(c => `<button type="button" class="uno-color-btn c-${c}" data-c="${c}">${c.toUpperCase()}</button>`).join('')}</div>`;
        bar.querySelectorAll('.uno-color-btn').forEach(btn => {
          btn.onclick = () => {
            const chosen = btn.getAttribute('data-c');
            const cards = ui.pendingWildCards;
            ui.pendingWildCards = null;
            ui.selectedStackIds = [];
            executePlay(ctx, game, myPlayerIdx, cards, chosen, null);
          };
        });
        subSlot.appendChild(bar);
      } else if (isMyTurn && ui.pendingSwapCard) {
        const others = game.players.map((p, idx) => ({ p, idx })).filter(x => !x.p.eliminated && x.idx !== myPlayerIdx);
        const bar = document.createElement('div');
        bar.className = 'uno-sub-bar';
        bar.innerHTML = `<div class="uno-sub-bar-title">7 Played! Swap hands with:</div><div class="uno-target-choices">${others.map(o => `<button type="button" class="uno-target-btn" data-i="${o.idx}">${ctx.escapeHtml(o.p.name)} (${o.p.hand.length})</button>`).join('')}</div>`;
        bar.querySelectorAll('.uno-target-btn').forEach(btn => {
          btn.onclick = () => {
            const targetIdx = Number(btn.getAttribute('data-i'));
            const cObj = ui.pendingSwapCard;
            ui.pendingSwapCard = null;
            executePlay(ctx, game, myPlayerIdx, [cObj], cObj.color, targetIdx);
          };
        });
        subSlot.appendChild(bar);
      }

      const handArea = card.querySelector('.uno-hand-area');
      if (myPlayer && !myPlayer.eliminated) {
        myPlayer.hand.forEach(hCard => {
          const isStackable = isMyTurn && game.pendingDraw > 0 && hCard.drawVal > 0;
          const isPlayable = isMyTurn && game.pendingDraw === 0 && canPlayNormalCard(game, hCard);
          const isSelected = ui.selectedStackIds.includes(hCard.id);

          const cBtn = document.createElement('button');
          cBtn.type = 'button';
          cBtn.className = `uno-hand-card c-${hCard.color} ${(isStackable || isPlayable) ? 'playable' : 'dimmed'} ${isSelected ? 'stack-selected' : ''}`;
          const lbl = shortLabel(hCard);
          cBtn.innerHTML = `<span class="uno-hand-corner">${ctx.escapeHtml(lbl)}</span><span class="uno-hand-center">${ctx.escapeHtml(lbl)}</span><span class="uno-hand-corner" style="align-self:flex-end;transform:rotate(180deg);">${ctx.escapeHtml(lbl)}</span>`;

          cBtn.onclick = () => {
            if (!isMyTurn) return;
            ui.pendingWildCards = null;
            ui.pendingSwapCard = null;

            if (game.pendingDraw > 0) {
              if (hCard.drawVal <= 0) return;
              const pos = ui.selectedStackIds.indexOf(hCard.id);
              if (pos === -1) ui.selectedStackIds.push(hCard.id);
              else ui.selectedStackIds.splice(pos, 1);
              ctx.rerender();
              return;
            }

            if (!canPlayNormalCard(game, hCard)) return;
            if (hCard.color === 'wild') { ui.pendingWildCards = [hCard]; ctx.rerender(); return; }

            if (game.isNoMercy && hCard.value === '7') {
              const others = game.players.map((p, idx) => ({ p, idx })).filter(x => !x.p.eliminated && x.idx !== myPlayerIdx);
              if (others.length === 1) { executePlay(ctx, game, myPlayerIdx, [hCard], hCard.color, others[0].idx); return; }
              if (others.length > 1) { ui.pendingSwapCard = hCard; ctx.rerender(); return; }
            }
            executePlay(ctx, game, myPlayerIdx, [hCard], hCard.color, null);
          };
          handArea.appendChild(cBtn);
        });
      }

      const footerSlot = card.querySelector('.uno-footer-slot');
      if (isMyTurn && game.pendingDraw > 0) {
        const selectedCards = myPlayer.hand.filter(c => ui.selectedStackIds.includes(c.id));
        const selectedSum = selectedCards.reduce((sum, c) => sum + c.drawVal, 0);
        const meets = selectedCards.length > 0 && selectedSum >= game.requiredStackValue;
        const stackBtn = document.createElement('button');
        stackBtn.type = 'button';
        stackBtn.className = 'game-rematch-btn';
        if (meets) {
          stackBtn.style.background = '#19b86b';
          stackBtn.style.color = '#052013';
          stackBtn.innerText = `Stack ${selectedCards.length} Card(s) (+${selectedSum} → Total +${game.pendingDraw + selectedSum})`;
          stackBtn.onclick = () => {
            if (selectedCards.some(c => c.color === 'wild')) { ui.pendingWildCards = selectedCards; ctx.rerender(); return; }
            ui.selectedStackIds = [];
            executePlay(ctx, game, myPlayerIdx, selectedCards, selectedCards[selectedCards.length - 1].color, null);
          };
        } else {
          stackBtn.disabled = true;
          stackBtn.style.opacity = '0.55';
          stackBtn.innerText = selectedCards.length === 0
            ? `Tap +cards above to match +${game.requiredStackValue} (or Draw +${game.pendingDraw})`
            : `Selected +${selectedSum} / +${game.requiredStackValue} needed`;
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
          dealHands(updated, ctx.generateRandomSuffix);
          uiState.delete(game.gameId);
          ctx.commit(ctx.activeChatCode, updated);
        };
        footerSlot.appendChild(rematchBtn);
      }
    }
  };

  window.GameLoader.register('uno', unoHandler);
  window.GameLoader.register('uno_nm', unoHandler);
})();
