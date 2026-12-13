function shuffled(cards) {
  const deck = [...cards];
  for (let index = deck.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[swap]] = [deck[swap], deck[index]];
  }
  return deck;
}

function showSparks(board, ...targets) {
  const layer = document.createElement('span');
  layer.className = 'about-tools-sparks';
  layer.setAttribute('aria-hidden', 'true');
  const frame = board.getBoundingClientRect();

  for (const target of targets) {
    const box = target.getBoundingClientRect();
    const burst = document.createElement('span');
    burst.className = 'about-tools-spark-burst';
    burst.style.left = `${box.left - frame.left}px`;
    burst.style.top = `${box.top - frame.top}px`;
    burst.style.setProperty('--spark-width', `${box.width}px`);
    burst.style.setProperty('--spark-height', `${box.height}px`);
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const edge = document.createElement('span');
      edge.className = `about-tools-spark-edge about-tools-spark-edge--${side}`;
      edge.append(document.createElement('span'), document.createElement('span'));
      burst.append(edge);
    }
    layer.append(burst);
  }
  layer.addEventListener('animationend', () => layer.remove(), { once: true });
  layer.addEventListener('animationcancel', () => layer.remove(), { once: true });
  board.append(layer);
}

export function showResultSparks(dialog) {
  const layer = document.createElement('span');
  layer.className = 'about-tools-result-sparks';
  layer.setAttribute('aria-hidden', 'true');
  dialog.prepend(layer);

  function emitSparks() {
    const count = Math.min(110, 50 + Math.round(dialog.clientWidth / 24));
    const particles = Array.from({ length: count }, () => {
      const spark = document.createElement('span');
      spark.className = 'about-tools-result-spark';
      spark.style.insetInlineStart = `${Math.random() * 100}%`;
      spark.style.inlineSize = `${1 + Math.random() * 1.5}px`;
      spark.style.blockSize = `${3 + Math.random() * 7}px`;
      return spark;
    });
    layer.append(...particles);

    const animations = particles.map(spark => spark.animate(
      {
        opacity: [0, .95, .8, 0],
        offset: [0, .12, .8, 1],
        transform: ['translate(0, 0)', `translate(${(Math.random() - .5) * 28}px, calc(100dvh + 1rem))`],
      },
      { duration: 1500 + Math.random() * 1150, delay: Math.random() * 1600 },
    ));
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      particles.forEach(spark => spark.remove());
    });
  }

  emitSparks();
  const repeat = setInterval(emitSparks, 5000);

  return () => {
    clearInterval(repeat);
    layer.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    layer.remove();
  };
}

export function prepareToolsGame(board, noMotion, showResult) {
  const rows = [...board.querySelectorAll('ul')];
  const tools = [...board.querySelectorAll('li:not([hidden])')];
  const tiles = [...tools, ...tools.map(tile => tile.cloneNode(true))];
  const columns = tiles.length / 4;
  const controls = board.nextElementSibling;
  const status = controls.querySelector('[role="status"]');
  const actions = controls.querySelector('.about-tools-game-actions');
  const bonus = actions.querySelector('.about-tools-bonus');
  const reset = actions.querySelector('.flip-button');
  const starterTool = 'Figma';
  const bonusLimit = 7;
  let first = null;
  let mismatchTimer = null;
  let clearMismatch;
  let finishTimer;
  let matches;
  let bonuses;

  const cards = new Map(tiles.map(tile => {
    const button = tile.querySelector('button');
    const name = button.getAttribute('aria-label');
    const image = button.querySelector('img');
    const body = document.createElement('span');
    const front = document.createElement('span');
    const back = document.createElement('span');
    body.className = 'flip-button__body';
    body.setAttribute('aria-hidden', 'true');
    front.className = 'flip-button__face flip-button__face--front';
    back.className = 'flip-button__face flip-button__face--back';
    back.append(image);
    body.append(front, back);
    button.classList.add('flip-button', 'flip-button--manual');
    button.append(body);
    return [button, { tile, button, name, position: 0 }];
  }));

  while (rows.length < 4) {
    const row = rows[0].cloneNode(false);
    board.append(row);
    rows.push(row);
  }

  function setCard(card, open, matched = false) {
    card.button.setAttribute('aria-pressed', String(open));
    card.button.setAttribute('aria-label', open ? card.name : `Открыть карточку ${card.position}`);
    card.button.setAttribute('aria-disabled', String(matched));
  }

  function startGame() {
    for (const container of [board, actions]) {
      container.querySelectorAll('.about-tools-sparks').forEach(layer => layer.remove());
    }
    clearTimeout(mismatchTimer);
    clearTimeout(finishTimer);
    mismatchTimer = null;
    clearMismatch = null;
    first = null;
    matches = 1;
    bonuses = bonusLimit;
    updateStatus();
    updateBonus();
    shuffled(cards.values()).forEach((card, index) => {
      card.position = index + 1;
      const starter = card.name === starterTool;
      setCard(card, starter, starter);
      rows[Math.floor(index / columns)].append(card.tile);
    });
  }

  function updateStatus() {
    status.textContent = matches === tools.length ? 'Все пары найдены' : `Найдено пар: ${matches} из ${tools.length}`;
  }

  function updateBonus() {
    bonus.textContent = `Бонус ${bonuses}/${bonusLimit}`;
    bonus.setAttribute('aria-label', `Бонус: открыть пару. Осталось ${bonuses} из ${bonusLimit}`);
    bonus.setAttribute('aria-disabled', String(!bonuses || matches === tools.length));
  }

  function matchPair(card, other) {
    first = null;
    setCard(card, true, true);
    setCard(other, true, true);
    matches++;
    updateStatus();
    updateBonus();

    const finished = matches === tools.length;
    if (!noMotion()) {
      const targets = [card.tile, other.tile];
      if (finished) targets.push(board);
      showSparks(board, ...targets);
      if (finished) finishTimer = setTimeout(() => showResult(board), 640);
    } else if (finished) {
      showResult(board);
    }
  }

  bonus.addEventListener('click', () => {
    if (bonus.getAttribute('aria-disabled') === 'true') return;

    if (mismatchTimer !== null) {
      clearTimeout(mismatchTimer);
      clearMismatch();
    }

    const available = [...cards.values()].filter(card => card.button.getAttribute('aria-disabled') !== 'true');
    const card = available[Math.floor(Math.random() * available.length)];
    const other = available.find(candidate => candidate !== card && candidate.name === card.name);
    if (first && first !== card && first !== other) setCard(first, false);
    bonuses--;
    matchPair(card, other);
    if (!noMotion()) showSparks(actions, bonus);
  });

  board.addEventListener('click', event => {
    const card = cards.get(event.target.closest('button'));
    if (!card || mismatchTimer !== null || card.button.getAttribute('aria-pressed') === 'true') return;

    setCard(card, true);
    if (!first) {
      first = card;
      return;
    }

    const previous = first;
    if (previous.name === card.name) {
      matchPair(previous, card);
      return;
    }

    first = null;
    clearMismatch = () => {
      setCard(previous, false);
      setCard(card, false);
      mismatchTimer = null;
      clearMismatch = null;
    };
    mismatchTimer = setTimeout(clearMismatch, 850);
  });
  reset.addEventListener('click', startGame);
  startGame();
  board.classList.add('is-memory-game');
  controls.hidden = false;
  return startGame;
}
