/* games/trivia.js — 1v1 & Group Quick Trivia */
(() => {
  if (!document.getElementById('trivia-game-styles')) {
    const style = document.createElement('style');
    style.id = 'trivia-game-styles';
    style.textContent = `
      .trivia-question { font-size: 13.5px; font-weight: 600; color: #fff; margin-bottom: 10px; line-height: 1.4; text-align: left; }
      .trivia-options { display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
      .trivia-opt-btn {
        background: #232c2a; border: 1px solid rgba(255,255,255,0.12); color: #f3f5f4; padding: 9px 12px;
        border-radius: 11px; font-size: 12.5px; text-align: left; cursor: pointer; display: flex; justify-content: space-between; align-items: center;
      }
      .trivia-opt-btn:hover:not(:disabled) { background: #2b3633; border-color: rgba(25,184,107,0.45); }
      .trivia-opt-btn.correct { background: rgba(25,184,107,0.22); border-color: #19b86b; color: #fff; font-weight: 600; }
      .trivia-opt-btn.wrong { background: rgba(239,68,68,0.15); border-color: rgba(239,68,68,0.45); color: #fca5a5; }
      .trivia-voters { font-size: 10.5px; color: #8b9693; }
    `;
    document.head.appendChild(style);
  }

  const QUESTIONS = [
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

  const pickRandom = () => QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];

  window.GameLoader.register('trivia', {
    create(ctx, kind, gameId) {
      const qObj = pickRandom();
      return { gameId, kind: 'trivia', question: qObj.q, options: qObj.opts, correctIdx: qObj.ans, answers: {} };
    },

    render(card, game, ctx) {
      const answers = game.answers || {};
      const myAnswer = answers[ctx.myCode];
      const hasAnswered = Boolean(myAnswer);

      card.innerHTML = `
        <div class="game-card-header"><span class="game-badge">🧠 Quick Trivia</span><span style="font-size:11px;color:var(--muted);">${Object.keys(answers).length} answered</span></div>
        <div class="trivia-question">${ctx.escapeHtml(game.question)}</div>
        <div class="trivia-options"></div>
        <button type="button" class="game-rematch-btn">Next Question</button>
      `;

      const optsBox = card.querySelector('.trivia-options');
      game.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'trivia-opt-btn';
        const pickers = Object.values(answers).filter(a => a.choice === idx).map(a => a.name);
        if (hasAnswered) {
          if (idx === game.correctIdx) btn.classList.add('correct');
          else if (myAnswer.choice === idx) btn.classList.add('wrong');
        }
        btn.disabled = hasAnswered;
        btn.innerHTML = `<span>${ctx.escapeHtml(optText)}</span><span class="trivia-voters">${pickers.length ? ctx.escapeHtml(pickers.join(', ')) : ''}</span>`;
        btn.onclick = () => {
          if (hasAnswered) return;
          ctx.commit(ctx.activeChatCode, { ...game, answers: { ...answers, [ctx.myCode]: { name: ctx.myName, choice: idx } } });
        };
        optsBox.appendChild(btn);
      });

      card.querySelector('.game-rematch-btn').onclick = () => {
        const nextQ = pickRandom();
        ctx.commit(ctx.activeChatCode, { ...game, question: nextQ.q, options: nextQ.opts, correctIdx: nextQ.ans, answers: {} });
      };
    }
  });
})();
