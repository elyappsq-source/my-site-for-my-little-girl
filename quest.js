"use strict";

const config = {
  pin: "2803",
  attempts: 5,
  pinSeconds: 120,
  lockMs: 2000,
  revealMs: 2050,
  flightMs: 10800,
};

const $ = (id) => document.getElementById(id);
const views = [...document.querySelectorAll(".view")];
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

let screen = "cover";

function show(screenId) {
  screen = screenId;
  for (const view of views) {
    view.hidden = view.id !== screenId;
  }
  window.scrollTo(0, 0);
  const heading = $(screenId + "-title");
  if (heading) {
    heading.focus({ preventScroll: true });
  }
}

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function addSnow() {
  const random = seededRandom(12);
  const flakes = document.createDocumentFragment();
  for (let index = 0; index < 47; index++) {
    const flake = document.createElement("i");
    flake.className = "flake";
    flake.style.setProperty("--x", `${random() * 100}%`);
    flake.style.setProperty("--y", `${random() * 100}%`);
    flake.style.setProperty("--size", `${1 + random() * 2.4}px`);
    flake.style.setProperty("--alpha", 0.12 + random() * 0.52);
    flake.style.setProperty("--period", `${9 + random() * 10}s`);
    flake.style.setProperty("--delay", `${-random() * 18}s`);
    flakes.append(flake);
  }
  $("flurries").append(flakes);
}

const choices = $("choices");
const noButton = $("no");
const coverNote = $("cover-note");
const escapeSpots = [0.09, 0.93, 0.33, 0.73, 0, 0.53, 1];
const noReplies = [
  "Опа, убежало.",
  "Зай, ты его напугала.",
  "Элюсик, ну ты упёртая ♡",
  "Коть, там подарочки вообще-то.",
];
let refusals = 0;

function placeNo() {
  const spot = escapeSpots[(refusals - 1) % escapeSpots.length];
  const travel = choices.clientWidth - noButton.offsetWidth;
  noButton.style.left = `${Math.max(0, travel) * spot}px`;
  noButton.style.top = `${choices.clientHeight - noButton.offsetHeight}px`;
}

noButton.addEventListener("click", () => {
  refusals++;
  const growth = 1 - Math.pow(0.73, refusals);
  choices.style.setProperty("--yes-width", `${61 + 39 * growth}%`);
  choices.style.setProperty("--yes-height", `${52 + 14 * growth}px`);
  choices.style.setProperty("--yes-type", `${15 + 3 * growth}px`);
  noButton.style.setProperty("--no-scale", 1 - 0.55 * growth);
  coverNote.textContent = noReplies[(refusals - 1) % noReplies.length];
  placeNo();
});

function resetCover() {
  refusals = 0;
  choices.removeAttribute("style");
  noButton.removeAttribute("style");
  coverNote.textContent = "Целую, твой аболтус ♡";
}

const timer = $("timer");
const time = $("time");
const pinStatus = $("pin-status");
const submitPinButton = $("submit-pin");
const pinProgress = $("pin-progress");
const slots = [...pinProgress.children];
const hint = $("hint");
const keypad = $("keypad");

let digits = "";
let tries = config.attempts;
let deadline = 0;
let clockId;

function renderDigits() {
  slots.forEach((slot, index) => {
    const filled = index < digits.length;
    slot.textContent = filled ? "●" : "·";
    slot.classList.toggle("filled", filled);
  });
  pinProgress.setAttribute("aria-label", `Пин-код, введено ${digits.length} из 4 цифр`);
  submitPinButton.disabled = digits.length !== 4;
}

function tick() {
  if (screen !== "pin") return;
  const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const formatted = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  if (time.textContent !== formatted) time.textContent = formatted;
  timer.classList.toggle("urgent", seconds <= 20);
  if (seconds === 0) playLock("Время вышло, котя…");
}

function beginPin() {
  if (screen !== "cover") return;
  digits = "";
  tries = config.attempts;
  pinStatus.textContent = `Попытки ${tries} из ${config.attempts}`;
  renderDigits();
  show("pin");
  deadline = Date.now() + config.pinSeconds * 1000;
  tick();
  clockId = window.setInterval(tick, 160);
}

function pressKey(key) {
  if (screen !== "pin" || hint.open) return;
  if (Date.now() >= deadline) {
    tick();
    return;
  }

  if (key === "submit") {
    checkPin();
  } else if (key === "erase") {
    digits = digits.slice(0, -1);
    renderDigits();
  } else if (digits.length < 4) {
    digits += key;
    renderDigits();
  }
}

function checkPin() {
  if (digits.length !== 4) return;
  if (digits === config.pin) {
    playLock("Котя, ты проиграла…");
    return;
  }

  tries--;
  if (tries === 0) {
    playLock("Попытки закончились, котя…");
    return;
  }
  pinStatus.textContent = `Мимо. Осталось ${tries} из ${config.attempts}`;
  digits = "";
  renderDigits();
  pinProgress.classList.remove("shake");
  window.requestAnimationFrame(() => pinProgress.classList.add("shake"));
}

$("yes").addEventListener("click", beginPin);
$("open-hint").addEventListener("click", () => hint.showModal());
keypad.addEventListener("click", (event) => {
  const key = event.target.closest("button[data-key]")?.dataset.key;
  if (key) pressKey(key);
});
document.addEventListener("keydown", (event) => {
  if (screen !== "pin" || hint.open || event.metaKey || event.ctrlKey || event.altKey) return;
  if (/^[0-9]$/.test(event.key)) {
    event.preventDefault();
    pressKey(event.key);
  } else if (event.key === "Backspace" || event.key === "Delete") {
    event.preventDefault();
    pressKey("erase");
  } else if (event.key === "Enter" && event.target.tagName !== "BUTTON") {
    event.preventDefault();
    pressKey("submit");
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) tick();
});

function playLock(line) {
  window.clearInterval(clockId);
  if (hint.open) hint.close();
  const lock = $("lock");
  const lockTitle = $("lock-title");
  const lockLine = $("lock-line");
  lock.classList.remove("revealed");
  lockTitle.textContent = "Доступ заблокирован";
  lockLine.textContent = line;
  show("lock");

  window.setTimeout(() => {
    lock.classList.add("revealed");
    lockTitle.textContent = "Да шучу я, коть!";
    lockLine.textContent = "Умничка, Элечка. Иди обниму ♡";
    window.setTimeout(startFlight, config.revealMs);
  }, config.lockMs);
}

const canvas = $("sky");
const context = canvas.getContext("2d", { alpha: false });
const photos = [...document.querySelectorAll(".orbit-print")];
const flightCaption = $("flight-caption");
const flightRandom = seededRandom(2804);
const palette = ["#fff0f8", "#ff8fc9", "#f8c3ec", "#b8a7ff", "#a4c6ff"];
const turn = Math.PI * 2;
const tunnel = Array.from({ length: 240 }, () => {
  const angle = flightRandom() * turn;
  const radius = 0.07 + 0.83 * Math.sqrt(flightRandom());
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    depth: flightRandom() * 1.8,
    size: 0.4 + flightRandom() * 1.6,
    color: palette[Math.floor(flightRandom() * palette.length)],
  };
});

const galaxy = Array.from({ length: 630 }, (_, index) => {
  const radius = 0.035 + Math.pow(flightRandom(), 1.26) * 0.96;
  return {
    radius,
    angle: ((index % 3) / 3) * turn + radius * 5 + (flightRandom() - 0.5) * (0.65 + radius),
    height: (flightRandom() - 0.5) * 0.075,
    size: 0.55 + flightRandom() * 1.2,
    alpha: 0.22 + flightRandom() * 0.69,
    color: palette[Math.floor(flightRandom() * palette.length)],
  };
});

const distantStars = Array.from({ length: 110 }, () => ({
  x: flightRandom(),
  y: flightRandom(),
  size: 0.4 + flightRandom() * 1.15,
  shimmer: flightRandom() * turn,
}));

let frameId;
let flightStarted;
let flightSize;

function resizeFlight() {
  const bounds = canvas.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 1.65);
  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  if (context) context.setTransform(scale, 0, 0, scale, 0, 0);
  flightSize = { width: bounds.width, height: bounds.height, photo: photos[0].offsetWidth };
}

function clamp(value) {
  return Math.min(1, Math.max(0, value));
}

function smooth(value) {
  const amount = clamp(value);
  return amount * amount * (3 - 2 * amount);
}

function glow(x, y, radius, color) {
  const light = context.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, "transparent");
  context.fillStyle = light;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawTunnel(seconds, x, y, size, alpha) {
  const travel = seconds * 0.26 + Math.pow(seconds, 1.85) * 0.12;
  const streak = Math.min(0.21, 0.013 + seconds * 0.045);
  for (const star of tunnel) {
    const depth = 1.89 - (star.depth + travel) % 1.8;
    const stretch = size * 0.75 / depth;
    const sx = x + star.x * stretch;
    const sy = y + star.y * stretch;
    if (sx < -60 || sy < -60 || sx > flightSize.width + 60 || sy > flightSize.height + 60) continue;

    const tail = size * 0.75 / (depth + streak);
    const width = Math.min(2.9, star.size * 0.68 / depth);
    context.globalAlpha = alpha * clamp(1.33 - depth / 2);
    context.strokeStyle = star.color;
    context.lineWidth = width;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(x + star.x * tail, y + star.y * tail);
    context.lineTo(sx, sy);
    context.stroke();
  }
}

function drawGalaxy(seconds, x, y, radius, alpha) {
  const tilt = 0.25 + 0.18 * smooth((seconds - 3) / 2.5);
  const spin = seconds * 0.3;
  for (const star of galaxy) {
    const angle = star.angle + spin;
    const dx = Math.cos(angle) * star.radius * radius;
    const depth = Math.sin(angle) * star.radius;
    const sx = x + dx;
    const sy = y + (depth * tilt + star.height) * radius - dx * 0.13;
    const size = star.size * (1 + depth * 0.48);
    context.globalAlpha = star.alpha * alpha * (0.73 + depth * 0.24);
    context.fillStyle = star.color;
    context.fillRect(sx, sy, size, size);
  }
}

function drawDistantStars(seconds, width, height, alpha) {
  context.fillStyle = "#ddc6ec";
  for (const star of distantStars) {
    const shimmer = 0.5 + Math.sin(star.shimmer + seconds * 1.4) * 0.23;
    context.globalAlpha = shimmer * alpha;
    context.fillRect(star.x * width, star.y * height, star.size, star.size);
  }
}

function positionPhotos(seconds, width, height, opacity) {
  const centerY = height * 0.58;
  const photoRadius = Math.min(width * 0.35, 285);
  photos.forEach((photo, index) => {
    const phase = ((index + 0.09) / photos.length) * turn + seconds * 0.58;
    const depth = Math.sin(phase);
    const x = width / 2 + Math.cos(phase) * photoRadius - flightSize.photo / 2;
    const y = centerY + depth * Math.min(height * 0.17, 119) - flightSize.photo * 0.45;
    const scale = 0.83 + depth * 0.21;
    photo.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${Math.cos(phase) * 17}deg) scale(${scale})`;
    photo.style.opacity = opacity * (0.78 + depth * 0.22);
    photo.style.zIndex = Math.round(50 + depth * 40);
  });
}

function paintFlight(seconds) {
  const { width, height } = flightSize;
  const size = Math.min(width, height);
  const opening = smooth((seconds - 2.25) / 2.1);
  const x = width * 0.5 + Math.sin(seconds * 0.74) * size * 0.12 * (1 - opening);
  const y = height * (0.47 + opening * 0.09);

  if (context) {
    context.globalAlpha = 1;
    context.fillStyle = "#130e1c";
    context.fillRect(0, 0, width, height);
    glow(width * 0.28, height * 0.66, Math.max(width, height) * 0.44, "#792d6d81");
    glow(width * 0.8, height * 0.41, Math.max(width, height) * 0.39, "#513c896b");
    glow(x, y, size * (0.17 + opening * 0.33), "#c365b584");

    if (opening < 1) drawTunnel(seconds, x, y, size, 1 - opening * 0.93);
    if (opening > 0) {
      drawDistantStars(seconds, width, height, opening * 0.69);
      context.globalAlpha = opening * 0.74;
      glow(x - size * 0.36, y + size * 0.12, size * 0.33, "#ad4e935f");
      glow(x + size * 0.31, y - size * 0.09, size * 0.29, "#8675db67");
      drawGalaxy(seconds, x, y, Math.max(width * 0.58, size * 0.78), opening);
    }

    context.globalAlpha = 1;
    glow(x, y, size * (0.07 + opening * 0.055), "#eea2dfcf");
    glow(x, y, 11 + opening * 4, "#fff0fd");
  }

  positionPhotos(seconds, width, height, smooth((seconds - 3.9) / 1.45));
}

function fly(now) {
  if (screen !== "flight") return;
  if (flightStarted === undefined) flightStarted = now;
  const elapsed = now - flightStarted;
  const duration = motion.matches ? 2400 : config.flightMs;
  if (elapsed >= duration) {
    finishFlight();
    return;
  }
  const seconds = motion.matches ? 6 : elapsed / 1000;
  paintFlight(seconds);
  flightCaption.classList.toggle("visible", motion.matches || elapsed < 2150 || elapsed > 5050);
  if (elapsed > 5050 && elapsed < 8200) flightCaption.lastElementChild.textContent = "Смотри, это мы ♡";
  if (elapsed >= 8200) flightCaption.lastElementChild.textContent = "Ща прилетим, зай";
  frameId = window.requestAnimationFrame(fly);
}

function startFlight() {
  flightStarted = undefined;
  flightCaption.lastElementChild.textContent = "Зай, держись за меня";
  flightCaption.classList.remove("visible");
  show("flight");
  resizeFlight();
  $("skip-flight").focus({ preventScroll: true });
  frameId = window.requestAnimationFrame(fly);
}

function finishFlight() {
  if (screen !== "flight") return;
  window.cancelAnimationFrame(frameId);
  show("gate");
}

$("skip-flight").addEventListener("click", finishFlight);
window.addEventListener("resize", () => {
  if (screen === "flight") resizeFlight();
  if (screen === "cover" && refusals) placeNo();
});

const giftButton = $("open-gift");
const gift = giftButton.querySelector(".gift");
let pullStart = null;
let unwrapped = false;

function openGift() {
  if (screen !== "gate" || unwrapped) return;
  unwrapped = true;
  giftButton.classList.add("unwrapped");
  window.setTimeout(() => window.QuestGame.enter(), motion.matches ? 60 : 590);
}

function finishPull() {
  pullStart = null;
  if (!unwrapped) gift.style.removeProperty("--pull");
}

giftButton.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0 || !gift.contains(event.target)) return;
  pullStart = { x: event.clientX, y: event.clientY, distance: 0 };
  if (event.pointerType !== "touch") giftButton.setPointerCapture(event.pointerId);
});
giftButton.addEventListener("pointermove", (event) => {
  if (!event.isPrimary || !pullStart || unwrapped) return;
  const x = event.clientX - pullStart.x;
  const y = event.clientY - pullStart.y;
  pullStart.distance = Math.min(64, Math.max(0, x, y));
  gift.style.setProperty("--pull", `${pullStart.distance}px`);
});
giftButton.addEventListener("pointerup", () => {
  if (pullStart?.distance >= 55) openGift();
  finishPull();
});
giftButton.addEventListener("pointercancel", finishPull);
giftButton.addEventListener("lostpointercapture", finishPull);
giftButton.addEventListener("click", openGift);

function replayIntro() {
  resetCover();
  unwrapped = false;
  giftButton.classList.remove("unwrapped");
  finishPull();
  show("cover");
}

window.QuestIntro = { showGame: () => show("game"), replay: replayIntro };

addSnow();
