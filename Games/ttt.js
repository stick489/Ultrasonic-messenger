/* games/ttt.js — 1v1 Tic-Tac-Toe */
(() => {
  if (!document.getElementById('ttt-game-styles')) {
    const style = document.createElement('style');
    style.id = 'ttt-game-styles';
    style.textContent = `
      .ttt-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; max-width: 225px; margin: 0 auto 10px; }
      .ttt-cell {
        aspect-ratio: 1; background: #232c2a; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px;
        font-size: 26px; font-weight: 800; color: #f3f5f4; display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .ttt-cell:hover:not(:disabled) { background: #2c3835; transform: scale(1.03); }
      .ttt-cell:disabled { cursor: default; }
      .ttt-cell.x-mark { color: #19b86b; }
      .ttt-cell.o-mark { color: #f59e0b; }
    `;
    document.head.appendChild(style);
  }

  function checkWinner(b) {
    for (const [a, c, d] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return null;
  }

  window.GameLoader.register('ttt', {
    create(ctx, kind, gameId) {
      return {
        gameId, kind: 'ttt', board: Array(9).fill(''), turn: 'X',
        p1Code: ctx.myCode, p1Name: ctx.myName,
        p2Code: (ctx.chat && !ctx.chat.isGroup) ? ctx.chat.code : null,
        p2Name: (ctx.chat && !ctx.chat.isGroup) ? ctx.chat.name : 'Opponent',
        winner: null, draw: false
      };
    },

    render(card, game, ctx) {
      let myMark = null;
      if (game.p1Code === ctx.myCode) myMark = 'X';
      else if (game.p2Code === ctx.myCode) myMark = 'O';
      else if (!game.p2Code && game.p1Code !== ctx.myCode) myMark = 'O';

      const isOver = Boolean(game.winner || game.draw);
      const isMyTurn = !isOver && myMark === game.turn;
      const statusText = game.winner
        ? `🏆 ${game.winner === 'X' ? game.p1Name : (game.p2Name || 'Player O')} (${game.winner}) wins!`
        : (game.draw ? "🤝 It's a draw!" : (isMyTurn ? `Your turn (${myMark})` : `Waiting for ${game.turn === 'X' ? game.p1Name : (game.p2Name || 'Opponent')} (${game.turn})...`));

      card.innerHTML = `
        <div class="game-card-header"><span class="game-badge">❌ Tic-Tac-Toe</span><span style="font-size:11px;color:var(--muted);">X vs O</span></div>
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
          const win = checkWinner(nextBoard);
          ctx.commit(ctx.activeChatCode, {
            ...game, board: nextBoard,
            p2Code: game.p2Code || (myMark === 'O' ? ctx.myCode : null),
            p2Name: myMark === 'O' ? ctx.myName : game.p2Name,
            turn: myMark === 'X' ? 'O' : 'X',
            winner: win, draw: !win && nextBoard.every(v => v !== '')
          });
        };
        grid.appendChild(btn);
      });

      if (isOver) {
        card.querySelector('.game-rematch-btn').onclick = () => {
          ctx.commit(ctx.activeChatCode, { ...game, board: Array(9).fill(''), turn: 'X', winner: null, draw: false });
        };
      }
    }
  });
})();
