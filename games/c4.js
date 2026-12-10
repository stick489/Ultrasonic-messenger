/* games/c4.js — 1v1 Connect 4 */
(() => {
  if (!document.getElementById('c4-game-styles')) {
    const style = document.createElement('style');
    style.id = 'c4-game-styles';
    style.textContent = `
      .c4-grid {
        display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; background: #121a18;
        border: 1px solid rgba(255,255,255,0.12); border-radius: 14px; padding: 8px; margin: 0 auto 10px;
      }
      .c4-cell { aspect-ratio: 1; border-radius: 50%; background: #232c2a; border: 1px solid rgba(255,255,255,0.06); cursor: pointer; padding: 0; }
      .c4-cell:hover:not(:disabled) { transform: scale(1.08); border-color: rgba(255,255,255,0.25); }
      .c4-cell.p1 { background: #19b86b; box-shadow: 0 0 10px rgba(25,184,107,0.5); }
      .c4-cell.p2 { background: #f59e0b; box-shadow: 0 0 10px rgba(245,158,11,0.5); }
    `;
    document.head.appendChild(style);
  }

  function checkWinner(b) {
    const idx = (r, c) => r * 7 + c;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
      const p = b[idx(r, c)];
      if (!p) continue;
      if (c + 3 < 7 && p === b[idx(r,c+1)] && p === b[idx(r,c+2)] && p === b[idx(r,c+3)]) return p;
      if (r + 3 < 6 && p === b[idx(r+1,c)] && p === b[idx(r+2,c)] && p === b[idx(r+3,c)]) return p;
      if (r + 3 < 6 && c + 3 < 7 && p === b[idx(r+1,c+1)] && p === b[idx(r+2,c+2)] && p === b[idx(r+3,c+3)]) return p;
      if (r - 3 >= 0 && c + 3 < 7 && p === b[idx(r-1,c+1)] && p === b[idx(r-2,c+2)] && p === b[idx(r-3,c+3)]) return p;
    }
    return 0;
  }

  window.GameLoader.register('c4', {
    create(ctx, kind, gameId) {
      return {
        gameId, kind: 'c4', board: Array(42).fill(0), turn: 1,
        p1Code: ctx.myCode, p1Name: ctx.myName,
        p2Code: (ctx.chat && !ctx.chat.isGroup) ? ctx.chat.code : null,
        p2Name: (ctx.chat && !ctx.chat.isGroup) ? ctx.chat.name : 'Opponent',
        winner: 0, draw: false
      };
    },

    render(card, game, ctx) {
      let myPlayer = 0;
      if (game.p1Code === ctx.myCode) myPlayer = 1;
      else if (game.p2Code === ctx.myCode) myPlayer = 2;
      else if (!game.p2Code && game.p1Code !== ctx.myCode) myPlayer = 2;

      const isOver = Boolean(game.winner || game.draw);
      const isMyTurn = !isOver && myPlayer === game.turn;
      const statusText = game.winner
        ? `🏆 ${game.winner === 1 ? game.p1Name : (game.p2Name || 'Amber')} wins Connect 4!`
        : (game.draw ? "🤝 Board full — Draw!" : (isMyTurn ? `Your turn (${myPlayer === 1 ? '🟢 Emerald' : '🟡 Amber'})` : `Waiting for ${game.turn === 1 ? game.p1Name : (game.p2Name || 'Opponent')}...`));

      card.innerHTML = `
        <div class="game-card-header"><span class="game-badge">🟢 Connect 4</span><span style="font-size:11px;color:var(--muted);">🟢 vs 🟡</span></div>
        <div class="game-status-text">${ctx.escapeHtml(statusText)}</div>
        <div class="c4-grid"></div>
        ${isOver ? `<button type="button" class="game-rematch-btn">Play Again</button>` : ''}
      `;

      const grid = card.querySelector('.c4-grid');
      for (let i = 0; i < 42; i++) {
        const col = i % 7, val = game.board[i];
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'c4-cell' + (val === 1 ? ' p1' : val === 2 ? ' p2' : '');
        cell.disabled = !isMyTurn || game.board[col] !== 0;
        cell.onclick = () => {
          if (!isMyTurn) return;
          let dropIdx = -1;
          for (let r = 5; r >= 0; r--) if (game.board[r * 7 + col] === 0) { dropIdx = r * 7 + col; break; }
          if (dropIdx === -1) return;
          const nextBoard = game.board.slice();
          nextBoard[dropIdx] = myPlayer;
          const win = checkWinner(nextBoard);
          ctx.commit(ctx.activeChatCode, {
            ...game, board: nextBoard,
            p2Code: game.p2Code || (myPlayer === 2 ? ctx.myCode : null),
            p2Name: myPlayer === 2 ? ctx.myName : game.p2Name,
            turn: myPlayer === 1 ? 2 : 1,
            winner: win, draw: !win && nextBoard.every(v => v !== 0)
          });
        };
        grid.appendChild(cell);
      }

      if (isOver) {
        card.querySelector('.game-rematch-btn').onclick = () => {
          ctx.commit(ctx.activeChatCode, { ...game, board: Array(42).fill(0), turn: 1, winner: 0, draw: false });
        };
      }
    }
  });
})();
