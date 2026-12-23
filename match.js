(() => {
  "use strict";

  const width = 7;
  const size = width * width;
  const kinds = [
    { symbol: "♥", name: "Сердечко" },
    { symbol: "✦", name: "Звёздочка" },
    { symbol: "❄", name: "Снежинка" },
    { symbol: "◈", name: "Подарочек" },
    { symbol: "●", name: "Ёлочный шарик" },
  ];
  const frost = [2, 4, 8, 12, 14, 17, 20, 23, 25, 28, 31, 34, 36, 40, 44, 46];
  const thickFrost = [17, 23, 25, 31];
  const target = { hearts: 25, stars: 24, snow: 13 };
  const warmthCost = 5;
  const saveKey = "winter-quest-match-v1";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let savedGame;

  function make(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value) element.textContent = value;
    return element;
  }

  function button(className, value) {
    const element = make("button", className, value);
    element.type = "button";
    return element;
  }

  function randomKind() {
    return Math.floor(Math.random() * kinds.length);
  }

  function exchanged(board, a, b) {
    const next = board.slice();
    [next[a], next[b]] = [next[b], next[a]];
    return next;
  }

  function matches(board) {
    const hits = new Set();
    for (let lane = 0; lane < width; lane++) {
      for (const step of [1, width]) {
        const base = step === 1 ? lane * width : lane;
        let run = 1;
        for (let slot = 1; slot <= width; slot++) {
          const index = base + slot * step;
          if (slot < width && board[index] === board[index - step]) {
            run++;
          } else {
            if (run >= 3) {
              for (let offset = 1; offset <= run; offset++) hits.add(index - step * offset);
            }
            run = 1;
          }
        }
      }
    }
    return [...hits];
  }

  function neighbor(index, dx, dy) {
    const column = index % width + dx;
    const row = Math.floor(index / width) + dy;
    return column >= 0 && column < width && row >= 0 && row < width ? row * width + column : -1;
  }

  function bestMove(board, game) {
    let best;
    for (let a = 0; a < size; a++) {
      for (const b of [neighbor(a, 1, 0), neighbor(a, 0, 1)]) {
        if (b < 0 || board[a] === board[b]) continue;
        const next = exchanged(board, a, b);
        const hits = matches(next);
        if (!hits.length) continue;
        if (!game) return [a, b];
        const score = hits.reduce((sum, index) => {
          if (game.phase === 0) {
            const needed = (next[index] === 0 && game.hearts < target.hearts) ||
              (next[index] === 1 && game.stars < target.stars);
            return sum + (needed ? 7 : 1);
          }
          const needed = game.ice[index] || (next[index] === 2 && game.snow < target.snow);
          return sum + (needed ? 7 : 1);
        }, 0);
        if (!best || score > best.score) best = { move: [a, b], score };
      }
    }
    return best?.move;
  }

  function fillBoard() {
    for (let attempt = 0; attempt < 30; attempt++) {
      const board = [];
      for (let index = 0; index < size; index++) {
        const excluded = new Set();
        if (index % width >= 2 && board[index - 1] === board[index - 2]) excluded.add(board[index - 1]);
        if (index >= width * 2 && board[index - width] === board[index - width * 2]) excluded.add(board[index - width]);
        const options = kinds.map((_, kind) => kind).filter(kind => !excluded.has(kind));
        board.push(options[Math.floor(Math.random() * options.length)]);
      }
      if (bestMove(board)) return board;
    }

    // This pattern has one immediate swap at the top and no initial run.
    const board = Array.from({ length: size }, (_, i) => (Math.floor(i / width) * 2 + i % width) % kinds.length);
    board[1] = 0;
    board[width + 2] = 0;
    return board;
  }

  function collapse(board, hits) {
    const cleared = new Set(hits);
    const next = board.slice();
    for (let column = 0; column < width; column++) {
      let destination = (width - 1) * width + column;
      for (let source = destination; source >= 0; source -= width) {
        if (cleared.has(source)) continue;
        next[destination] = board[source];
        destination -= width;
      }
      for (; destination >= 0; destination -= width) next[destination] = randomKind();
    }
    return next;
  }

  function newGame(phase) {
    const ice = Array(size).fill(0);
    if (phase === 1) {
      frost.forEach(index => { ice[index] = thickFrost.includes(index) ? 2 : 1; });
    }
    return { phase, board: fillBoard(), ice, hearts: 0, stars: 0, snow: 0, warmth: 0 };
  }

  function loadGame() {
    if (savedGame) return savedGame;
    try {
      const state = JSON.parse(localStorage.getItem(saveKey));
      if ([0, 1].includes(state?.phase) && state?.board?.length === size && state?.ice?.length === size &&
        state.board.every(kind => Number.isInteger(kind) && kind >= 0 && kind < kinds.length) &&
        state.ice.every(layer => Number.isInteger(layer) && layer >= 0 && layer <= 2) &&
        [state.hearts, state.stars, state.snow].every(count => Number.isInteger(count) && count >= 0)) {
        const warmth = Number.isInteger(state.warmth) ? Math.min(warmthCost * 2, Math.max(0, state.warmth)) : 0;
        return { ...state, warmth };
      }
    } catch { /* The board also works without storage. */ }
    return newGame(0);
  }

  function saveGame(game) {
    savedGame = game;
    try { localStorage.setItem(saveKey, JSON.stringify(game)); } catch {}
  }

  function clearGame() {
    savedGame = null;
    try { localStorage.removeItem(saveKey); } catch {}
  }

  function won(game) {
    return game.phase === 0
      ? game.hearts >= target.hearts && game.stars >= target.stars
      : game.snow >= target.snow && !game.ice.some(Boolean);
  }

  function settle(game, swapped) {
    const steps = [];
    const next = { ...game, board: swapped, ice: game.ice.slice() };
    if (game.phase === 1) next.warmth = Math.min(warmthCost * 2, game.warmth + 1);
    for (let cascade = 0; cascade < 10; cascade++) {
      const hits = matches(next.board);
      if (!hits.length) break;
      for (const index of hits) {
        const kind = next.board[index];
        if (kind === 0) next.hearts = Math.min(target.hearts, next.hearts + 1);
        if (kind === 1) next.stars = Math.min(target.stars, next.stars + 1);
        if (kind === 2) next.snow = Math.min(target.snow, next.snow + 1);
        next.ice[index] = Math.max(0, next.ice[index] - 1);
      }
      const before = next.board;
      next.board = collapse(before, hits);
      steps.push({ hits, after: { ...next, ice: next.ice.slice() } });
    }
    const mixed = matches(next.board).length > 0 || !bestMove(next.board);
    if (mixed && !won(next)) next.board = fillBoard();
    return { steps, next, mixed };
  }

  function mount(root, { onComplete }) {
    let game = loadGame();
    let selected = -1;
    let focus = 0;
    let locked = false;
    let completed = false;
    let gesture;
    let ignoreClickUntil = 0;

    const shell = make("div", "mq");
    const header = make("div", "mq-header");
    const stage = make("p", "mq-stage");
    const instructions = make("p", "mq-instructions");
    const goals = make("div", "mq-goals");
    const board = make("div", "mq-board");
    board.setAttribute("role", "group");
    board.setAttribute("aria-label", "Поле с ёлочными игрушками");
    const status = make("p", "mq-status");
    status.setAttribute("role", "status");
    const controls = make("div", "mq-controls");
    const hint = button("mq-tool", "Подсвети ход");
    const mix = button("mq-tool", "Перемешать");
    const warm = button("mq-tool mq-warm", "Согреть льдинку ♨");
    warm.hidden = true;
    const forward = button("mq-next", "Дальше к игрушкам ↗");
    forward.hidden = true;
    controls.append(hint, mix, warm);
    header.append(stage, instructions, goals);
    shell.append(header, controls, forward, board, status);
    root.replaceChildren(shell);

    const cells = Array.from({ length: size }, (_, index) => {
      const cell = button("mq-cell", "");
      cell.dataset.cell = index;
      cell.tabIndex = index === 0 ? 0 : -1;
      const token = make("span", "mq-token");
      token.setAttribute("aria-hidden", "true");
      cell.append(token);
      board.append(cell);
      return cell;
    });

    function goal(symbol, label, remaining, kind) {
      const item = make("div", "mq-goal");
      item.dataset.gem = kind;
      const icon = make("span", "mq-token", symbol);
      icon.setAttribute("aria-hidden", "true");
      const text = remaining === 0 ? "✓" : String(remaining);
      const count = make("span", "mq-count", text);
      count.setAttribute("aria-label", remaining === 0 ? label + " собраны" : label + ", осталось " + remaining);
      item.append(icon, count);
      return item;
    }

    function draw(state = game) {
      const first = state.phase === 0;
      stage.textContent = first ? "1/2 · Наряжаем ёлку" : "2/2 · Игрушки во льду";
      instructions.textContent = first
        ? "Элюсик, меняй соседние игрушки местами. Собери три или больше одинаковых в ряд."
        : "Теперь разбей лёд. Собирай ряды прямо по льдинкам. На светлых клетках лёд в два слоя.";
      goals.replaceChildren(...(first
        ? [goal("♥", "Сердечки", target.hearts - state.hearts, 0),
           goal("✦", "Звёздочки", target.stars - state.stars, 1)]
        : [goal("❄", "Снежинки", target.snow - state.snow, 2),
           goal("□", "Слои льда", state.ice.reduce((sum, value) => sum + value, 0), "ice")]));
      warm.hidden = first || state.warmth < warmthCost || !state.ice.some(Boolean);

      for (const [index, cell] of cells.entries()) {
        const kind = state.board[index];
        const ice = state.ice[index];
        cell.dataset.gem = kind;
        cell.dataset.ice = ice;
        cell.firstElementChild.textContent = kinds[kind].symbol;
        cell.classList.remove("mq-hinted", "mq-clearing", "mq-falling");
        cell.setAttribute("aria-label", kinds[kind].name + (ice ? ", слоёв льда " + ice : ""));
        cell.setAttribute("aria-pressed", String(selected === index));
      }
    }

    function setLocked(value) {
      locked = value;
      hint.disabled = value;
      mix.disabled = value;
      warm.disabled = value;
    }

    function pause(milliseconds) {
      return new Promise(resolve => setTimeout(resolve, reducedMotion.matches ? 0 : milliseconds));
    }

    function select(index) {
      selected = index;
      for (const [position, cell] of cells.entries()) {
        cell.classList.remove("mq-hinted");
        cell.setAttribute("aria-pressed", String(position === index));
      }
    }

    function finishPhase() {
      if (!shell.isConnected || completed || !won(game)) return;
      setLocked(true);
      if (game.phase === 0) {
        status.textContent = "Умничка, ёлку нарядили. Остались игрушки во льду.";
        controls.hidden = true;
        forward.hidden = false;
        forward.focus({ preventScroll: true });
      } else {
        completed = true;
        clearGame();
        onComplete();
      }
    }

    async function move(a, b) {
      if (locked || a < 0 || b < 0 || a === b) return;
      select(-1);
      setLocked(true);
      const swapped = exchanged(game.board, a, b);
      if (!reducedMotion.matches && cells[a].firstElementChild.animate) {
        const from = cells[a].getBoundingClientRect();
        const to = cells[b].getBoundingClientRect();
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        for (const [index, sign] of [[a, 1], [b, -1]]) {
          cells[index].firstElementChild.animate(
            [{ transform: "none" }, { transform: `translate(${dx * sign}px, ${dy * sign}px)` }],
            { duration: 155, easing: "ease-out" }
          );
        }
      }
      if (!matches(swapped).length) {
        await pause(155);
        status.textContent = "Эти две не подходят. Попробуй другие.";
        setLocked(false);
        return;
      }

      const initial = { ...game, board: swapped };
      const { steps, next, mixed } = settle(game, swapped);
      game = next;
      saveGame(game);
      await pause(150);
      for (const [index, step] of steps.entries()) {
        if (!shell.isConnected) return;
        if (index === 0) draw(initial);
        for (const hit of step.hits) cells[hit].classList.add("mq-clearing");
        if (index > 0) status.textContent = "Ещё ряд, пока игрушки падают! ✧";
        await pause(190);
        draw(step.after);
        const columns = new Set(step.hits.map(hit => hit % width));
        for (const [position, cell] of cells.entries()) {
          if (columns.has(position % width)) cell.classList.add("mq-falling");
        }
        await pause(190);
      }
      if (!shell.isConnected) return;
      draw();
      const fallback = mixed ? "Ходов не осталось, игрушки перемешались." : "Продолжай, коть.";
      status.textContent = steps.length >= 2 && !mixed ? "О, ещё ряд сам собрался!" : fallback;
      setLocked(false);
      finishPhase();
    }

    function choose(index) {
      if (locked || index < 0) return;
      if (selected === index) {
        select(-1);
        return;
      }
      if ([neighbor(index, 1, 0), neighbor(index, -1, 0), neighbor(index, 0, 1), neighbor(index, 0, -1)].includes(selected) && selected >= 0) {
        move(selected, index);
        return;
      }
      select(index);
    }

    function cellIndex(node) {
      return Number(node.closest(".mq-cell")?.dataset.cell ?? -1);
    }

    board.addEventListener("pointerdown", event => {
      if (locked || !event.isPrimary || event.button !== 0) return;
      const index = cellIndex(event.target);
      if (index < 0) return;
      gesture = { id: event.pointerId, index, x: event.clientX, y: event.clientY };
      if (event.pointerType !== "touch") cells[index].setPointerCapture(event.pointerId);
    });
    board.addEventListener("pointerup", event => {
      if (gesture?.id !== event.pointerId) return;
      const { index, x, y } = gesture;
      gesture = null;
      const dx = event.clientX - x;
      const dy = event.clientY - y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 13) return;
      ignoreClickUntil = performance.now() + 120;
      const horizontal = Math.abs(dx) >= Math.abs(dy);
      const next = neighbor(index, horizontal ? Math.sign(dx) : 0, horizontal ? 0 : Math.sign(dy));
      if (next >= 0) move(index, next);
    });
    board.addEventListener("pointercancel", () => { gesture = null; });
    board.addEventListener("click", event => {
      if (event.detail > 0 && performance.now() < ignoreClickUntil) return;
      choose(cellIndex(event.target));
    });
    board.addEventListener("focusin", event => {
      const index = cellIndex(event.target);
      if (index < 0) return;
      cells[focus].tabIndex = -1;
      focus = index;
      cells[focus].tabIndex = 0;
    });
    board.addEventListener("keydown", event => {
      const offsets = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const offset = offsets[event.key];
      if (!offset) return;
      event.preventDefault();
      const next = neighbor(focus, ...offset);
      if (next >= 0) cells[next].focus();
    });

    hint.addEventListener("click", () => {
      const move = bestMove(game.board, game);
      select(-1);
      if (!move) {
        mix.click();
        return;
      }
      for (const index of move) cells[index].classList.add("mq-hinted");
      const [first, second] = move.map(index => {
        const row = Math.floor(index / width) + 1;
        const column = index % width + 1;
        return `ряд ${row}, место ${column}`;
      });
      status.textContent = `Поменяй две подсвеченные игрушки: ${first} и ${second}.`;
    });
    mix.addEventListener("click", () => {
      game = { ...game, board: fillBoard() };
      selected = -1;
      saveGame(game);
      draw();
      status.textContent = "Игрушки на новых местах. Всё собранное осталось у тебя.";
    });
    warm.addEventListener("click", () => {
      if (locked || game.phase !== 1 || game.warmth < warmthCost) return;
      const layer = Math.max(...game.ice);
      if (!layer) return;
      const ice = game.ice.slice();
      const index = ice.indexOf(layer);
      ice[index]--;
      game = { ...game, ice, warmth: game.warmth - warmthCost };
      saveGame(game);
      draw();
      cells[index].classList.add("mq-hinted");
      status.textContent = "Один слой льда растаял.";
      finishPhase();
    });
    forward.addEventListener("click", () => {
      game = newGame(1);
      saveGame(game);
      select(-1);
      forward.hidden = true;
      controls.hidden = false;
      setLocked(false);
      draw();
      status.textContent = "Подо льдом те же игрушки. Собери ряд прямо на этих клетках.";
      cells[focus].focus();
    });

    draw();
    status.textContent = "Смахни игрушку на соседнюю или тапни по обеим.";
    finishPhase();
  }

  window.QuestMatch = { mount, title: "Игрушки для нашей ёлки" };
})();
