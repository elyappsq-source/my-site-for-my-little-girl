(() => {
  "use strict";

  const titles = [
    "",
    "Письмецо аболтусу",
    "Почта под ёлкой",
    "Что-то я тут не помню",
    "Наши огни над городом",
  ];

  function button(text, className = "ql-action") {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = text;
    return element;
  }

  function gamePanel(root, description) {
    const game = document.createElement("div");
    game.className = "ql";
    const copy = document.createElement("p");
    copy.className = "ql-intro";
    copy.textContent = description;
    game.append(copy);
    root.replaceChildren(game);
    return game;
  }

  function feedback() {
    const message = document.createElement("p");
    message.className = "ql-feedback";
    message.setAttribute("role", "status");
    return message;
  }

  function showStage(game, name) {
    const heading = document.createElement("p");
    heading.className = "ql-stage";
    heading.textContent = name;
    heading.tabIndex = -1;
    game.prepend(heading);
    heading.focus({ preventScroll: true });
    const scroller = game.closest("dialog");
    if (scroller) scroller.scrollTop = 0;
  }

  const letterKey = "busya-winter-letter-v1";

  function loadLetter() {
    try {
      const saved = JSON.parse(localStorage.getItem(letterKey));
      if (typeof saved?.note === "string" && Array.isArray(saved.reasons)) return saved;
    } catch {}
    return { note: "", reasons: [] };
  }

  function letter(root, { onComplete }) {
    const game = gamePanel(root, "Элюсик, напиши мне пару строчек про нас. И ещё хотя бы три штуки, за что любишь своего аболтуса. Можно пять, я ж не против.");
    const form = document.createElement("form");
    form.className = "ql-letter";
    const draft = loadLetter();
    const letterLabel = document.createElement("label");
    const textarea = document.createElement("textarea");
    textarea.rows = 3;
    textarea.maxLength = 1000;
    textarea.placeholder = "Аболтус, я тебе давно хотела сказать…";
    textarea.value = draft.note;
    letterLabel.append("Письмецо", textarea);
    const reasons = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = "За что люблю тебя";
    reasons.append(legend);
    const reasonFields = [];
    const status = feedback();
    const controls = document.createElement("div");
    controls.className = "ql-row";
    const more = button("+ Ещё одна причина", "ql-secondary");
    const hint = button("А если не знаю, с чего начать?", "ql-secondary");
    controls.append(more, hint);
    const privateNote = document.createElement("p");
    privateNote.className = "ql-small";
    privateNote.textContent = "Письмецо останется на этом устройстве.";
    const send = button("Сложить письмецо ♡");
    send.type = "submit";

    function getLetter() {
      return { note: textarea.value.trim(), reasons: reasonFields.map(field => field.value.trim()) };
    }

    function save() {
      try { localStorage.setItem(letterKey, JSON.stringify(getLetter())); } catch {}
    }

    function addReason(value = "") {
      const label = document.createElement("label");
      const number = document.createElement("span");
      const input = document.createElement("input");
      number.textContent = `${reasonFields.length + 1}.`;
      input.setAttribute("aria-label", `Причина ${reasonFields.length + 1}`);
      input.maxLength = 200;
      input.value = typeof value === "string" ? value : "";
      label.append(number, input);
      reasons.append(label);
      reasonFields.push(input);
      more.hidden = reasonFields.length >= 5;
      return input;
    }

    for (let index = 0; index < Math.min(5, Math.max(3, draft.reasons.length)); index++) {
      addReason(draft.reasons[index]);
    }
    more.addEventListener("click", () => {
      if (reasonFields.length < 5) addReason().focus();
    });
    hint.addEventListener("click", () => {
      status.textContent = "Попробуй так: «Мне с тобой …», «Мне нравится, когда мы …», «Я улыбаюсь, когда ты …». Даже пару слов можно, если они твои.";
    });
    form.addEventListener("input", save);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const entry = getLetter();
      const filled = entry.reasons.filter(Boolean);
      if (!entry.note || filled.length < 3) {
        status.textContent = !entry.note
          ? "Коть, напиши хоть строчку."
          : `Ещё ${3 - filled.length} ${filled.length === 2 ? "причина" : "причины"}, и письмецо готово.`;
        const empty = reasonFields.find(field => !field.value.trim());
        (entry.note ? empty : textarea)?.focus();
        return;
      }
      save();
      letterSeal(root, { note: entry.note, reasons: filled }, onComplete);
    });
    form.append(letterLabel, reasons, controls, status, privateNote, send);
    game.append(form);
  }

  function letterSeal(root, entry, onComplete) {
    const game = gamePanel(root, "Выбирай, чем запечатать. Я бы сердечко поставил.");
    const envelope = document.createElement("div");
    envelope.className = "ql-envelope";
    envelope.setAttribute("aria-hidden", "true");
    const wax = document.createElement("span");
    envelope.append(wax);
    const seals = document.createElement("div");
    seals.className = "ql-row";
    const confirm = button("Запечатать письмо", "ql-action ql-seal-confirm");
    const options = [["♡", "Сердце", "heart"], ["✦", "Звёздочка", "star"], ["❄", "Снежинка", "flake"]];
    const choices = options.map(([symbol, name, ornament]) => {
      const stamp = button(symbol, "ql-secondary ql-seal-choice");
      stamp.dataset.ornament = ornament;
      stamp.setAttribute("aria-label", name);
      stamp.addEventListener("click", () => {
        wax.textContent = symbol;
        wax.dataset.ornament = ornament;
        choices.forEach(choice => choice.setAttribute("aria-pressed", String(choice === stamp)));
      });
      return stamp;
    });
    wax.textContent = options[0][0];
    wax.dataset.ornament = options[0][2];
    choices.forEach((choice, index) => choice.setAttribute("aria-pressed", String(index === 0)));
    confirm.addEventListener("click", () => onComplete({ letter: entry }), { once: true });
    seals.append(...choices);
    game.append(envelope, seals, confirm);
    showStage(game, "Письмо готово ♡");
  }

  const postRounds = [
    {
      title: "Клочки в кармане",
      intro: "Зай, записка под ёлкой развалилась. Тапай по клочкам в том порядке, в котором я их писал.",
      items: [
        "Когда за окном пойдёт снег,",
        "я позову тебя под плед.",
        "Ты опять стащишь себе его половину,",
        "а я сделаю вид, что ругаюсь,",
        "чтоб был повод подвинуться ближе.",
      ],
      order: [3, 0, 4, 2, 1],
    },
    {
      title: "Письмо из будущего",
      intro: "Элечка, там ещё один конверт. Собери и его, от первой строчки до подписи.",
      items: [
        "Элюсик, если откроем это через год,",
        "давай вспомним, как искали ключи этой зимой.",
        "глянем, сколько фоток успели наделать,",
        "и найдём ту, где мы опять ржём вместо того, чтоб нормально сфоткаться.",
        "В общем, не забывай целовать меня утром.",
        "Твой всё тот же аболтус.",
      ],
      order: [4, 2, 5, 0, 3, 1],
    },
    {
      title: "Гирлянда над почтой",
      intro: "Почта откроется, когда разложишь игрушки слева направо. Фонарик с краю слева. Колокольчик сразу после сердца. Снежинка между фонариком и сердцем. Бантик сразу перед снежинкой. Звезда правее колокольчика.",
      items: ["Фонарик", "Бантик", "Снежинка", "Сердце", "Колокольчик", "Звезда"],
      order: [2, 4, 5, 0, 1, 3],
      message: "Вот, теперь на нашей почте наконец горит свет. Поцелуй за каждую лампочку, договорились?",
    },
  ];

  function postcard(root, { onComplete }) {
    orderRound(root, 0, onComplete);
  }

  function orderRound(root, round, onComplete) {
    const { title, intro, items, order, message } = postRounds[round];
    const game = gamePanel(root, intro);
    const pool = document.createElement("div");
    pool.className = "ql-scraps";
    const status = feedback();
    const selection = [];
    const radios = [];
    let marked = -1;
    const check = button(message ? "Зажечь гирлянду ✦" : "Прочитать записку ♡", "ql-action ql-check");
    const hint = button("Подскажи, что дальше", "ql-secondary ql-hint");
    const clear = button("Собрать заново", "ql-secondary");

    function update(message) {
      radios.forEach(({ chip, number, index }) => {
        const order = selection.indexOf(index);
        number.textContent = order < 0 ? "·" : String(order + 1);
        chip.setAttribute("aria-pressed", String(order >= 0));
        chip.setAttribute("aria-label", items[index] + (order >= 0 ? ", место " + (order + 1) : ""));
        chip.classList.toggle("ql-marked", marked === index);
      });
      check.disabled = selection.length !== items.length;
      status.textContent = message || `На месте ${selection.length} из ${items.length}`;
    }

    for (const index of order) {
      const chip = button("", "ql-scrap");
      const number = document.createElement("span");
      number.setAttribute("aria-hidden", "true");
      chip.append(number, items[index]);
      chip.addEventListener("click", () => {
        const position = selection.indexOf(index);
        if (position >= 0) selection.splice(position, 1);
        else selection.push(index);
        marked = -1;
        update();
      });
      pool.append(chip);
      radios.push({ chip, number, index });
    }
    function firstMixup() {
      const mismatch = selection.findIndex((entry, order) => order !== entry);
      return mismatch >= 0 ? mismatch : selection.length;
    }

    check.addEventListener("click", () => {
      const mixup = firstMixup();
      if (mixup !== items.length) {
        update(`На месте ${mixup + 1} что-то перепуталось. Тапни по выбранному, чтобы снять его, или возьми подсказку.`);
        return;
      }
      const result = gamePanel(root, message || items.join(" "));
      result.classList.add("ql-postcard");
      const next = button(message ? "Забрать ключик ♡" : "Открыть следующий конверт", "ql-action ql-advance");
      next.addEventListener("click", () => {
        if (round + 1 === postRounds.length) onComplete();
        else orderRound(root, round + 1, onComplete);
      }, { once: true });
      result.append(next);
      showStage(result, title);
    });
    hint.addEventListener("click", () => {
      const mixup = firstMixup();
      if (mixup === items.length) {
        update("Всё на месте, солнышко!");
        return;
      }
      selection.splice(mixup);
      marked = mixup;
      update(mixup === 0 ? "Начни вот с этого." : `Подсветил, что поставить на место ${mixup + 1}.`);
    });
    clear.addEventListener("click", () => {
      selection.length = 0;
      marked = -1;
      update();
    });
    const controls = document.createElement("div");
    controls.className = "ql-row";
    controls.append(hint, clear);
    game.append(pool, status, controls, check);
    update();
    showStage(game, `Конверт ${round + 1} из ${postRounds.length} · ${title}`);
  }

  const memoryFrames = [
    ["memory-066.jpg", "Обнимашки"],
    ["memory-068.jpg", "Тот вечер"],
    ["memory-073.jpg", "Вместе у зеркала"],
    ["memory-084.jpg", "Мы на улице"],
    ["cat-055.jpg", "Первый котик"],
    ["cat-062.jpg", "Второй котик"],
  ];
  const memoryOrder = [2, 4, 0, 3, 5, 1, 4, 2, 1, 5, 3, 0];

  function developFilm(root, options) {
    const game = gamePanel(root, "Эля, тут наши фотки и котики вперемешку. Открывай по две карточки и ищи одинаковые.");
    const board = document.createElement("div");
    board.className = "ql-memory";
    board.setAttribute("role", "group");
    board.setAttribute("aria-label", "Пары кадров");
    const status = feedback();
    const hint = button("Посвети на пару", "ql-secondary ql-memory-hint");
    const next = button("Открыть проявленный архив", "ql-action ql-develop");
    next.hidden = true;
    const matched = new Set();
    let opened = [];
    let suggested = [];

    const tiles = memoryOrder.map((frame, position) => {
      const [file] = memoryFrames[frame];
      const tile = button("", "ql-pair");
      const cover = document.createElement("span");
      cover.textContent = "✦";
      cover.setAttribute("aria-hidden", "true");
      const image = document.createElement("img");
      image.src = "assets/archive/" + file;
      image.alt = "";
      image.draggable = false;
      tile.append(cover, image);
      tile.addEventListener("click", () => reveal(position));
      board.append(tile);
      return tile;
    });

    function render(message) {
      tiles.forEach((tile, position) => {
        const frame = memoryOrder[position];
        const paired = matched.has(frame);
        const visible = paired || opened.includes(position);
        tile.classList.toggle("ql-open", visible);
        tile.classList.toggle("ql-paired", paired);
        tile.classList.toggle("ql-marked", suggested.includes(position));
        tile.setAttribute("aria-pressed", String(visible));
        tile.setAttribute("aria-disabled", String(paired));
        tile.setAttribute("aria-label", "Кадр " + (position + 1) + (visible ? " · " + memoryFrames[frame][1] : "") + (paired ? ", пара найдена" : ""));
      });
      status.textContent = message || `Проявилось пар: ${matched.size} из ${memoryFrames.length}`;
      next.hidden = matched.size !== memoryFrames.length;
      hint.hidden = !next.hidden;
    }

    function reveal(position) {
      if (matched.has(memoryOrder[position])) return;
      if (opened.length === 2) opened = [];
      if (opened.includes(position)) return;
      if (!suggested.includes(position)) suggested = [];
      opened.push(position);
      if (opened.length < 2) {
        render();
        return;
      }
      const [first, second] = opened.map(index => memoryOrder[index]);
      if (first === second) {
        matched.add(first);
        opened = [];
        suggested = [];
        render(matched.size === memoryFrames.length ? "Все пары на месте. Теперь глянь остальные фотки, там есть прикол." : "");
      } else {
        render("Разные кадры. Следующим тапом свернёшь их и откроешь новый.");
      }
    }

    hint.addEventListener("click", () => {
      const candidate = memoryOrder[opened[0]];
      const frame = opened.length === 1 ? candidate : memoryOrder.find(item => !matched.has(item));
      if (frame === undefined) return;
      if (opened.length !== 1) opened = [];
      suggested = memoryOrder.flatMap((item, index) => item === frame && !opened.includes(index) ? [index] : []);
      render("Тапни по подсвеченным кадрам.");
    });
    next.addEventListener("click", () => album(root, options), { once: true });
    game.append(board, status, hint, next);
    render();
    showStage(game, "1 из 2 · Проявка плёнки");
  }

  function album(root, { onComplete, assets }) {
    const game = gamePanel(root, "Коть, глянь на эти фотки. Я одну фотку подделал. Угадаешь какую?");
    const pictures = assets?.photoPuzzle?.filter(photo => photo.src) ?? [];
    const status = feedback();
    if (pictures.length < 2 || !pictures.some(photo => photo.edited)) {
      status.textContent = "Фотки потерялись в сугробе. Держи ключик, котёнок.";
      const fallback = button("Взять ключик ♡");
      fallback.addEventListener("click", () => onComplete());
      game.append(status, fallback);
      return;
    }
    const gallery = document.createElement("div");
    gallery.className = "ql-album";
    const preview = document.createElement("div");
    preview.className = "ql-preview";
    preview.hidden = true;
    const zoom = button("", "ql-preview-photo");
    zoom.setAttribute("aria-label", "Увеличить фотографию");
    const zoomImage = document.createElement("img");
    const zoomLabel = document.createElement("span");
    zoomLabel.textContent = "⊕";
    zoomLabel.setAttribute("aria-hidden", "true");
    zoom.append(zoomImage, zoomLabel);
    const select = button("Вот эта не такая ♡");
    const back = button("К остальным кадрам", "ql-secondary");
    const hint = button("Глянь со мной", "ql-secondary");
    const attempts = new Set();
    let active = -1;
    let hinted = false;
    const thumbs = pictures.map((picture, index) => {
      const tile = button("", "ql-print");
      const image = document.createElement("img");
      image.src = picture.src;
      image.alt = "";
      if (picture.position) image.style.objectPosition = picture.position;
      const label = document.createElement("span");
      label.textContent = "Кадр " + (index + 1);
      tile.append(image, label);
      tile.addEventListener("click", () => {
        active = index;
        swap();
      });
      gallery.append(tile);
      return tile;
    });

    function swap() {
      gallery.hidden = active !== -1;
      preview.hidden = active === -1;
      zoom.classList.remove("ql-enlarged");
      zoom.setAttribute("aria-label", "Увеличить фотографию");
      zoomLabel.textContent = "⊕";
      if (active >= 0) {
        zoomImage.src = pictures[active].src;
        zoomImage.alt = "Кадр " + (active + 1);
        zoom.focus({ preventScroll: true });
      }
    }

    zoom.addEventListener("click", () => {
      const enlarged = zoom.classList.toggle("ql-enlarged");
      zoom.setAttribute("aria-label", enlarged ? "Уменьшить фотографию" : "Увеличить фотографию");
      zoomLabel.textContent = enlarged ? "⊖" : "⊕";
    });
    back.addEventListener("click", () => {
      const tile = thumbs[active];
      active = -1;
      swap();
      tile?.focus({ preventScroll: true });
    });
    select.addEventListener("click", () => {
      if (active < 0) return;
      if (pictures[active].edited) {
        onComplete();
        return;
      }
      attempts.add(active);
      thumbs[active].classList.add("ql-checked");
      status.textContent = attempts.size >= 2
        ? "Эта тоже настоящая. Приглядись к плечам и к тому, что вокруг шеи."
        : "Этот кадр настоящий, зай. Можно посмотреть другой.";
      back.click();
    });
    hint.addEventListener("click", () => {
      status.textContent = hinted
        ? "Посмотри кадр " + (pictures.findIndex(photo => photo.edited) + 1) + " поближе. Что там с воротником?"
        : "Приглядись, во что ты одета. Посмотри на воротники.";
      hinted = true;
    });
    preview.append(zoom, select, back);
    game.append(gallery, preview, status, hint);
    showStage(game, "2 из 2 · Кадр из будущего");
  }

  const skies = [
    {
      title: "Звезда на макушке",
      intro: "Солнышко, собери контур пятиконечной звезды. Начни сверху, дальше иди вправо по краю, чередуя внешний луч и впадинку. В конце вернись к началу.",
      outline: [[50, 10], [61, 37], [89, 39], [67, 55], [75, 85], [50, 69], [25, 85], [33, 55], [11, 39], [39, 37]],
      decoys: [[50, 52], [15, 17], [85, 17]],
      result: "Ого, светит! Тащи её к ёлке.",
    },
    {
      title: "Ёлочка",
      intro: "Красатулька, теперь обведи ёлку с верхушки по правым веткам, через ствол и вверх по левым. Начальная звезда должна замкнуть контур.",
      outline: [[50, 10], [75, 39], [61, 39], [85, 70], [61, 70], [61, 89], [39, 89], [39, 70], [15, 70], [39, 39], [25, 39]],
      decoys: [[17, 18], [84, 18], [50, 55]],
      result: "Ёлка на месте. Осталось кое-что только для нас.",
    },
    {
      title: "Сердечко",
      intro: "Котёнок, последний огонёк для нас двоих. Иди с нижней точки по левому краю сердечка, через две верхушки обратно вниз.",
      outline: [[50, 88], [22, 61], [13, 36], [28, 20], [50, 33], [72, 20], [87, 36], [78, 61]],
      decoys: [[44, 11], [50, 57], [10, 78], [91, 77]],
      result: "Вот, сердечко для тебя, Элечка. Люблю.",
    },
  ];

  function beam(board, [fromX, fromY], [toX, toY]) {
    const line = document.createElement("i");
    line.className = "ql-beam";
    const deltaX = toX - fromX;
    const deltaY = toY - fromY;
    line.style.setProperty("--x", fromX + "%");
    line.style.setProperty("--y", fromY + "%");
    line.style.setProperty("--span", Math.hypot(deltaX, deltaY) + "%");
    line.style.setProperty("--angle", Math.atan2(deltaY, deltaX) + "rad");
    board.append(line);
  }

  function constellation(root, { onComplete }) {
    skyRound(root, 0, onComplete);
  }

  function skyRound(root, round, onComplete) {
    const sky = skies[round];
    const { outline, decoys } = sky;
    const game = gamePanel(root, sky.intro);
    const board = document.createElement("div");
    board.className = "ql-sky";
    board.setAttribute("role", "group");
    board.setAttribute("aria-label", "Созвездие");
    const status = feedback();
    let step = 0;
    const hint = button("Мигни следующей звёздочкой", "ql-secondary ql-sky-hint");
    const nextRound = button(round + 1 === skies.length ? "Забрать ключ под сердцем ♡" : "Посмотреть на следующий огонёк", "ql-action ql-advance");
    nextRound.hidden = true;
    const stars = [...outline, ...decoys].map(([x, y], index) => {
      const star = button(index === 0 ? "✷" : "✦", "ql-star");
      star.setAttribute("aria-label", `Звезда ${index + 1}, слева ${x}%, сверху ${y}%`);
      star.style.setProperty("--x", x + "%");
      star.style.setProperty("--y", y + "%");
      star.classList.toggle("ql-starter", index === 0);
      star.addEventListener("click", () => {
        if (step > outline.length) return;
        const next = step % outline.length;
        if (index !== next) {
          status.textContent = "Эту пока оставим. Посмотри, куда ведёт контур, зай.";
          return;
        }
        stars.forEach(item => item.classList.remove("ql-marked"));
        star.classList.add("ql-linked");
        if (step > 0) beam(board, outline[(step - 1) % outline.length], outline[next]);
        if (step === outline.length) {
          step++;
          board.classList.add("ql-lit-sky");
          hint.hidden = true;
          nextRound.hidden = false;
          status.textContent = sky.result;
          return;
        }
        step++;
        status.textContent = step === outline.length
          ? "Осталось замкнуть контур. Тапни по самой первой звезде."
          : `Зажжено звёзд: ${step} из ${outline.length}`;
      });
      board.append(star);
      return star;
    });
    hint.addEventListener("click", () => {
      const next = step % outline.length;
      stars[next].classList.add("ql-marked");
      status.textContent = `Подсветил звезду ${next + 1}.`;
    });
    nextRound.addEventListener("click", () => {
      if (round + 1 === skies.length) onComplete();
      else skyRound(root, round + 1, onComplete);
    }, { once: true });
    game.append(board, status, hint, nextRound);
    showStage(game, `Огонёк ${round + 1} из ${skies.length} · ${sky.title}`);
  }

  const levels = [null, letter, postcard, developFilm, constellation];
  window.QuestLevels = {
    title(number) { return titles[number - 1] ?? ""; },
    mount(number, root, options) {
      const level = levels[number - 1];
      if (!level || !root) return;
      level(root, options);
    },
    readLetter: loadLetter,
  };
})();
