(() => {
  "use strict";

  const asset = (name) => "assets/archive/" + name + ".jpg";
  const gifts = [
    { name: "Заколочки", file: "hair-clips", note: "Элюсик, держи заколочки. Я их ещё до игры хотел тебе отдать.", color: "#ffc4e6" },
    { name: "Курточка", file: "winter-jacket", note: "Чтоб ты не мёрзла, зай. Руки всё равно будешь у меня греть.", color: "#d8d0fa" },
    { name: "Фуглер, целых 45 см", file: "fuggler-45", note: "Коть, ну посмотри на эту морду. Как увидел, так и понял, кому он нужен.", color: "#ffb3cf" },
    { name: "Розовая в полосочку", file: "pink-stripes", note: "Увидел эту полосатую и сразу подумал, что тебе пойдёт.", color: "#ffd0e3" },
    { name: "Та самая кофта с мехом", file: "archive-fur-hoodie", note: "Эль, это та самая кофта с фотки. Потом наденешь, и сделаем кадр ещё раз.", color: "#cfc2f1" },
    { name: "Архивный топ Hollister", file: "hollister-top", note: "И на сладкое топ, Элечка. Потом покажешь, как сидит?", color: "#eedafb" },
  ];
  const keys = [
    "Умничка, зайка!",
    "Письмо прочитаю рядом с тобой ♡",
    "Всё разложила, умничка",
    "Элюсик, спалила меня",
    "Последний ключик, любимка",
  ];
  const assets = {
    photoPuzzle: [
      { src: asset("memory-084"), position: "center 42%" },
      { src: asset("memory-073"), position: "center" },
      { src: asset("memory-mirror-edited"), edited: true, position: "center 56%" },
      { src: asset("memory-066"), position: "center 42%" },
    ],
  };
  const memories = [
    ["memory-068", "Вы обнимаетесь на фоне заката"],
    ["memory-070", "Вы вместе с забавным фильтром"],
    ["memory-084", "Ваш совместный кадр на улице"],
    ["memory-086", "Ваше селфи с собачьими ушками"],
  ];
  const film = [
    ["memory-068", "Тот вечер", "Я бы ещё постоял с тобой там, даже когда совсем стемнело."],
    ["memory-069", "Твои глаза", "Эль, я опять залип на твои глаза."],
    ["memory-070", "Наши лица", "Мы тут вообще пытались сделать нормальную фотку?"],
    ["memory-066", "Просто прижаться", "Коть, хочу вот так же к тебе прижаться."],
    ["memory-084", "Давай ещё одну", "Зай, давай ещё одну фотку. Да, я знаю, я уже говорил."],
  ];

  const map = document.getElementById("world-map");
  const shell = document.querySelector(".game-shell");
  const layer = document.getElementById("portal-animation");
  const dialog = document.getElementById("game-dialog");
  const panel = document.getElementById("game-panel");
  const nextButton = document.getElementById("game-next");
  const bagButton = document.getElementById("open-bag");
  const filmButton = document.getElementById("open-film");
  const count = document.getElementById("bag-count");
  const guide = document.getElementById("game-line");
  const stateKey = "busya-winter-progress-v2";

  let state = readProgress();
  let mounted = false;
  let busy = false;
  let panelType = "";
  let taskDraft;

  function readProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(stateKey));
      if (saved?.entered && Number.isInteger(saved.collected) && saved.collected >= 0 && saved.collected <= gifts.length) {
        return {
          entered: true,
          collected: saved.collected,
          ready: saved.ready === true && saved.collected > 0 && saved.collected < gifts.length,
        };
      }
    } catch { /* The quest can run with storage disabled. */ }
    return { entered: false, collected: 0, ready: false };
  }

  function save() {
    try {
      localStorage.setItem(stateKey, JSON.stringify(state));
    } catch { /* Continue with the in-memory state. */ }
  }

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(text, className, action) {
    const node = make("button", className, text);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function image(file, alt) {
    const img = make("img");
    img.src = asset(file);
    img.alt = alt;
    img.decoding = "async";
    return img;
  }

  function giftImage(gift, alt) {
    const img = make("img");
    img.src = "assets/gifts/" + gift.file + ".jpg";
    img.addEventListener("error", () => { img.src = asset(gift.file); }, { once: true });
    img.alt = alt;
    img.decoding = "async";
    return img;
  }

  function renderMap() {
    const completed = Math.max(0, state.collected - 1);
    window.QuestWorld.update({ completed, ready: state.ready ? state.collected : null });
    count.textContent = state.collected + "/" + gifts.length;
    bagButton.setAttribute("aria-label", `Сумка, собрано ${state.collected} из ${gifts.length} подарков`);
    filmButton.setAttribute("aria-label", `Наша фотоплёнка, открыто ${completed} из ${film.length} кадров`);
    filmButton.classList.toggle("film-ready", completed > 0);

    if (state.collected === 0) {
      guide.textContent = "Смотри, у меня уже кое-что для тебя есть.";
      nextButton.textContent = "Забрать ♡";
    } else if (state.collected === gifts.length) {
      guide.textContent = "Все ворота открыли, Элюсик!";
      nextButton.textContent = "Наш финал ♡";
    } else if (state.ready) {
      guide.textContent = "Ключик у тебя. Теперь открой ворота " + state.collected + ".";
      nextButton.textContent = "Открыть ворота";
    } else {
      guide.textContent = "Ищи ворота " + state.collected + " на снежной тропинке.";
      nextButton.textContent = "К воротам " + state.collected;
    }
  }

  function enter() {
    if (!mounted) {
      window.QuestWorld.mount(map, { onPortal: choosePortal, onMemory: number => showPrint(number - 1) });
      mounted = true;
    }
    state.entered = true;
    save();
    window.QuestIntro.showGame();
    renderMap();
    if (state.collected === 0) showGift(0);
  }

  function closePanel() {
    if (dialog.open) dialog.close();
    panelType = "";
    panel.replaceChildren();
    nextButton.focus({ preventScroll: true });
  }

  function showPanel(type, strap, title, { close = closePanel } = {}) {
    panelType = type;
    dialog.dataset.panel = type;
    delete dialog.dataset.level;
    panel.replaceChildren();
    dialog.scrollTop = 0;
    const header = make("div", "game-panel-top");
    header.append(make("p", "eyebrow", strap));
    if (close) {
      const closeButton = button("×", "game-close", close);
      closeButton.setAttribute("aria-label", "Закрыть окошко");
      header.append(closeButton);
    }
    const heading = make("h3", "game-panel-heading", title);
    heading.id = "game-panel-title";
    heading.tabIndex = -1;
    panel.append(header, heading);
    if (!dialog.open) dialog.showModal();
    heading.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    return panel;
  }

  function choosePortal(number) {
    if (busy || number < 1 || number >= gifts.length || number !== state.collected) return;
    if (state.ready) {
      openDoor(number);
      return;
    }

    const title = number === 1 ? window.QuestMatch.title : window.QuestLevels.title(number);
    const body = showPanel("task", "Ворота " + number + " / 5", title);
    dialog.dataset.level = number;
    if (taskDraft?.number === number) {
      body.append(taskDraft.node);
      return;
    }

    const task = make("div", "quest-task");
    body.append(task);
    const options = {
      assets,
      onComplete() {
        if (!dialog.open || !panel.contains(task) || panelType !== "task" || number !== state.collected || state.ready) return;
        taskDraft = undefined;
        state.ready = true;
        save();
        renderMap();
        showKey(number);
      },
    };
    if (number === 1) window.QuestMatch.mount(task, options);
    else {
      taskDraft = { number, node: task };
      window.QuestLevels.mount(number, task, options);
    }
  }

  function showKey(number) {
    const body = showPanel("key", "Ключ " + number + " / 5", keys[number - 1]);
    const key = make("div", "reward-key");
    key.setAttribute("aria-hidden", "true");
    key.append(make("span", "reward-key-heart", "♡"), make("i", "reward-key-shaft"));
    body.append(key, make("p", "game-panel-note", "Лови ключик. За воротами уже кое-что ждёт."),
      button("Открыть ворота ↗", "button panel-action", () => openDoor(number)));
  }

  async function openDoor(number) {
    if (busy || !state.ready || state.collected !== number) return;
    busy = true;
    closePanel();
    shell.inert = true;
    try {
      await window.QuestWorld.animateDoor(number, layer);
    } finally {
      busy = false;
      shell.inert = false;
    }
    showGift(number);
  }

  function showGift(index, fromBag = false) {
    const gift = gifts[index];
    if (!gift) return;
    const strap = index === 0 ? "Первый подарочек" : "За воротами " + index;
    const body = showPanel(fromBag ? "kept" : "reward", strap, gift.name, { close: fromBag ? showBag : null });
    const frame = make("figure", "reward-frame");
    frame.style.setProperty("--gift-color", gift.color);
    frame.append(giftImage(gift, gift.name));
    const glint = make("span", "reward-glint");
    glint.setAttribute("aria-hidden", "true");
    const sticker = make("span", "reward-sticker", "♡");
    sticker.setAttribute("aria-hidden", "true");
    frame.append(glint, sticker);
    body.append(frame, make("p", "game-panel-note", gift.note));

    if (fromBag) {
      body.append(button("К остальным подаркам", "button panel-action", showBag));
    } else {
      body.append(button("Забрать ♡", "button panel-action", () => {
        if (index !== state.collected || panelType !== "reward") return;
        state.collected++;
        state.ready = false;
        save();
        renderMap();
        if (state.collected === gifts.length) showFinale();
        else closePanel();
      }));
    }
  }

  function showBag() {
    if (busy) return;
    const body = showPanel("bag", count.textContent + " собрано", "Твои подарочки");
    const collection = make("div", "bag-grid");
    gifts.forEach((gift, index) => {
      if (index < state.collected) {
        const tile = button("", "bag-tile", () => showGift(index, true));
        tile.append(giftImage(gift, ""), make("span", "", gift.name));
        collection.append(tile);
      } else {
        const tile = make("div", "bag-tile bag-empty");
        tile.append(make("span", "", "✧"), make("small", "", index === 0 ? "Первый подарок" : "Ворота " + index));
        collection.append(tile);
      }
    });
    body.append(collection);
    if (state.collected >= 3 && window.QuestLevels.readLetter().note) {
      body.append(button("Открыть письмецо ♡", "game-link", showLetter));
    }
    body.append(button("Пересмотреть вступление ↺", "game-link", () => {
      closePanel();
      window.QuestIntro.replay();
    }));
  }

  function showLetter() {
    const body = showPanel("letter", "Сохранилось на этом устройстве", "Твоё письмецо", { close: showBag });
    const letter = window.QuestLevels.readLetter();
    body.append(make("p", "saved-note", letter.note));
    const reasons = make("ol", "saved-reasons");
    for (const reason of letter.reasons.filter(Boolean)) {
      reasons.append(make("li", "", reason));
    }
    body.append(reasons, button("Обратно к подарочкам", "button panel-action", showBag));
  }

  function showFilm() {
    if (busy) return;
    const opened = Math.max(0, state.collected - 1);
    const body = showPanel("film", opened + " / " + film.length + " кадров", "Наша фотоплёнка");
    const grid = make("div", "film-grid");
    film.forEach(([file, label], index) => {
      if (index >= opened) {
        const tile = make("div", "film-tile film-pending");
        tile.append(make("span", "film-window", "✧"), make("small", "", "За воротами " + (index + 1)));
        grid.append(tile);
      } else {
        const tile = button("", "film-tile", () => showPrint(index));
        const frame = make("span", "film-window");
        frame.append(image(file, ""));
        tile.append(frame, make("small", "", label));
        grid.append(tile);
      }
    });
    body.append(grid);
  }

  function showPrint(index) {
    if (index < 0 || index >= state.collected - 1) return;
    const [file, title, caption] = film[index];
    const body = showPanel("print", "Наша фотоплёнка", title, { close: showFilm });
    const frame = make("figure", "film-print");
    frame.append(image(file, title));
    body.append(frame, make("p", "game-panel-note", caption),
      button("К остальным кадрам", "button panel-action", showFilm));
  }

  function showFinale() {
    const body = showPanel("finale", "Все подарки у тебя ♡", "С Новым годом, Элечка!");
    const burst = make("div", "finale-burst");
    burst.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 16; index++) {
      const spark = make("i", "", index % 4 === 0 ? "♡" : "✦");
      spark.style.setProperty("--angle", index * 22.5 + "deg");
      spark.style.setProperty("--distance", 80 + (index * 37) % 126 + "px");
      spark.style.setProperty("--delay", (index % 5) * 55 + "ms");
      burst.append(spark);
    }
    const strip = make("div", "finale-strip");
    for (const [file, alt] of memories) {
      const frame = make("figure");
      frame.append(image(file, alt));
      strip.append(frame);
    }
    body.append(burst, strip, make("p", "game-panel-note",
      "Элюсик, я пока делал игру, опять пересмотрел все наши фотки. Давай ещё одну под ёлкой? Иди сюда, я соскучился. Люблю тебя."),
      button("Иду к тебе ♡", "button panel-action", closePanel));
  }

  function act() {
    if (busy) return;
    if (state.collected === 0) showGift(0);
    else if (state.collected === gifts.length) showFinale();
    else if (state.ready || !window.QuestWorld.goToPortal?.(state.collected)) choosePortal(state.collected);
  }

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (panelType === "reward") return;
    if (panelType === "kept" || panelType === "letter") showBag();
    else if (panelType === "print") showFilm();
    else closePanel();
  });
  nextButton.addEventListener("click", act);
  bagButton.addEventListener("click", showBag);
  filmButton.addEventListener("click", showFilm);

  window.QuestGame = { enter };
  if (state.entered) enter();
})();
