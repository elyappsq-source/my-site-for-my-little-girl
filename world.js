(() => {
  "use strict";

  const W = 280;
  const H = 1280;
  const gates = [
    { x: 193, y: 208, title: "Ёлочная площадь", tint: "#b1d9ff", effect: "✧" },
    { x: 74, y: 435, title: "Морозный каток", tint: "#c5f3b2", effect: "✸" },
    { x: 197, y: 669, title: "Почта под омелой", tint: "#ffb9cf", effect: "✿" },
    { x: 78, y: 903, title: "Переулок плёнки", tint: "#e1c4ff", effect: "◇" },
    { x: 181, y: 1152, title: "Поляна звёзд", tint: "#ff94b9", effect: "♥" },
  ];

  const route = [
    [35, 122], [53, 144], [175, 139], [195, 164], [193, 221],
    [197, 250], [175, 276], [68, 294], [49, 329], [76, 378], [74, 448],
    [90, 483], [150, 500], [211, 519], [218, 563], [198, 606], [197, 682],
    [175, 715], [77, 729], [50, 776], [79, 833], [78, 916],
    [82, 955], [151, 984], [219, 1000], [226, 1045], [181, 1085], [181, 1165],
    [151, 1207], [113, 1223],
  ];

  const sights = [
    { x: 107, y: 192, name: "Под ёлкой", mark: "✷", line: "Эль, глянь какая ёлка." },
    { x: 216, y: 403, name: "У катка", mark: "✧", line: "Пойдём за руку, коть. Тут скользко." },
    { x: 95, y: 635, name: "У почты", mark: "♡", line: "Коть, глянь, тебе там письмо." },
    { x: 206, y: 871, name: "У фотобудки", mark: "▣", line: "Иди ближе, давай фотку." },
    { x: 91, y: 1120, name: "Под звёздами", mark: "✦", line: "Загадывай желание, Элюсик. Только вслух не говори." },
  ];

  const colors = {
    night: "#20182e",
    lilac: "#bcb2dc",
    snow: "#e9def5",
    white: "#f7eafd",
    shadow: "#9b8cb9",
    deep: "#392b4a",
    rose: "#ed8eab",
    lamp: "#ffd39b",
  };

  let world;

  function make(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value) element.textContent = value;
    return element;
  }

  function rng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function drawTown(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const random = rng(817);

    function box(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    }

    function shape(points, color) {
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function ellipse(x, y, rx, ry, color) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function line(points, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
    }

    function fir(x, y, h, decorated = false) {
      const tone = decorated ? "#35555c" : "#635677";
      ellipse(x, y + h, h * 0.3, h * 0.07, "#7361804d");
      box(x - 2, y + h - 10, 4, 12, "#564560");
      for (let tier = 0; tier < 4; tier++) {
        const top = y + tier * h * 0.17;
        const span = (0.17 + tier * 0.044) * h;
        shape([[x, top], [x + span, top + h * 0.42], [x + 2, top + h * 0.47], [x - span, top + h * 0.42]], tone);
        shape([[x, top], [x + span * 0.84, top + h * 0.34], [x + 2, top + h * 0.29], [x - span * 0.84, top + h * 0.34]], colors.snow);
      }
      if (!decorated) return;
      box(x - 1, y - 5, 3, 10, colors.lamp);
      box(x - 5, y - 1, 11, 3, colors.lamp);
      for (let light = 0; light < 25; light++) {
        const dy = 9 + random() * (h - 14);
        const dx = (random() - 0.5) * dy * 0.55;
        box(x + dx, y + dy, 3, 3, [colors.rose, colors.lamp, "#c8e8fd"][light % 3]);
      }
    }

    function cabin(x, y, w, wall) {
      box(x, y, w, 23, wall);
      box(x + w * 0.67, y + 9, 8, 14, "#2c213d");
      box(x + 4, y + 6, 9, 7, colors.lamp);
      box(x + 8, y + 6, 1, 7, "#a86f86");
      box(x + w - 7, y - 10, 4, 9, "#60516b");
      shape([[x - 5, y + 1], [x + w / 2, y - 19], [x + w + 5, y + 1]], "#50425d");
      shape([[x - 5, y - 1], [x + w / 2, y - 20], [x + w + 5, y - 1], [x + w - 1, y - 1], [x + w / 2, y - 14], [x + 2, y + 1]], colors.white);
      box(x - 1, y + 23, w + 2, 2, "#c9badd");
    }

    function post(x, y) {
      box(x, y + 4, 2, 16, "#5f5272");
      box(x - 3, y, 8, 7, "#634f70");
      box(x - 2, y + 1, 6, 5, colors.lamp);
      box(x - 3, y - 1, 8, 1, colors.white);
    }

    function parcel(x, y, shade, w = 12) {
      box(x - 1, y + 1, w + 2, 8, "#735369");
      box(x, y, w, 7, shade);
      box(x + Math.floor(w / 2) - 1, y, 2, 8, "#f8d3c3");
      box(x, y + 3, w, 1, "#f8d3c3");
      line([[x + w / 2 - 3, y - 2], [x + w / 2, y], [x + w / 2 + 3, y - 2]], "#ecc7d8", 1);
    }

    function festoon(x, y, span, dip) {
      const points = [];
      for (let j = 0; j <= 10; j++) points.push([x + j * span / 10, y + Math.sin(j * Math.PI / 10) * dip]);
      line(points, "#654b67", 1);
      const bulbs = ["#ff86b1", "#ffe4a8", "#c5e8ff", "#d5fac9"];
      points.forEach(([bx, by], bulb) => {
        box(bx - 1, by + 1, 3, 4, bulbs[bulb % bulbs.length]);
        box(bx, by + 2, 1, 1, "#fff5fb");
      });
    }

    function snowman(x, y) {
      ellipse(x, y + 20, 13, 4, "#78648966");
      ellipse(x, y + 13, 9, 10, "#e5d6ef");
      ellipse(x, y + 10, 8, 10, colors.white);
      ellipse(x, y, 6, 7, colors.white);
      box(x - 5, y + 4, 10, 2, "#d36e96");
      box(x + 3, y + 5, 3, 7, "#d36e96");
      box(x - 2, y - 1, 1, 1, "#30243b");
      box(x + 3, y - 1, 1, 1, "#30243b");
      box(x + 1, y + 1, 4, 1, "#cf845d");
    }

    const ground = ctx.createLinearGradient(0, 82, 0, H);
    ground.addColorStop(0, "#e9daf3");
    ground.addColorStop(0.23, "#ece5f6");
    ground.addColorStop(0.36, "#c6cce9");
    ground.addColorStop(0.53, "#efdbef");
    ground.addColorStop(0.69, "#c6b8da");
    ground.addColorStop(0.78, "#a995c4");
    ground.addColorStop(1, "#685885");
    box(0, 0, W, H, ground);

    const sky = ctx.createLinearGradient(0, 0, 0, 104);
    sky.addColorStop(0, "#312043");
    sky.addColorStop(0.65, "#74537f");
    sky.addColorStop(1, "#c48ca8");
    box(0, 0, W, 105, sky);
    for (let i = 0; i < 80; i++) {
      box(random() * W, random() * 76, 1 + Number(i % 15 === 0), 1, i % 4 === 0 ? "#fff0cd" : "#a999c3");
    }
    ellipse(231, 30, 11, 12, "#ffe4c5");
    ellipse(237, 25, 8, 10, "#5b436b");
    shape([[0, 76], [34, 39], [68, 75], [104, 56], [135, 80], [174, 45], [207, 80], [245, 60], [280, 77], [280, 106], [0, 106]], "#816892");
    shape([[0, 83], [22, 72], [52, 83], [88, 66], [137, 83], [178, 62], [213, 86], [254, 71], [280, 86], [280, 110], [0, 110]], "#af91b4");
    shape([[0, 99], [33, 99], [72, 90], [142, 100], [192, 90], [256, 91], [280, 106], [280, 122], [0, 122]], "#e8d9f1");

    for (let i = 0; i < 1250; i++) {
      const y = 110 + random() * (H - 110);
      box(random() * W, y, 1 + i % 6, 1, i % 4 ? "#fff2fe75" : "#d2bde775");
    }

    ellipse(210, 407, 69, 75, "#8997bc");
    ellipse(210, 405, 64, 71, "#92aed0");
    ellipse(211, 403, 59, 67, "#adcee5");
    for (let i = 0; i < 115; i++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random());
      const x = 209 + Math.cos(angle) * radius * 54;
      const y = 401 + Math.sin(angle) * radius * 60;
      box(x, y, 1 + i % 15, 1, i % 3 ? "#c9e8edb8" : "#849ebe8f");
    }
    line([[176, 416], [196, 436], [223, 437], [242, 419], [237, 393], [215, 380], [192, 387]], "#ecf6ffba", 2);
    line([[199, 404], [207, 395], [222, 396], [231, 407], [225, 418]], "#e8f4ffe0", 1);

    line(route, "#9d8bb7b5", 26);
    line(route, "#d3bededd", 19);
    line(route, "#eee0edc0", 11);
    for (const [x, y] of route) {
      box(x - 3, y + 3, 5, 1, "#bdb0cf");
      box(x + 2, y - 3, 4, 1, "#f6eafa");
    }

    const woodedEdges = [
      [10, 101, 30], [263, 102, 30], [15, 215, 38], [254, 242, 31],
      [33, 271, 34], [246, 281, 39], [11, 312, 51], [258, 301, 39],
      [31, 475, 32], [250, 474, 38], [24, 524, 44], [267, 529, 45],
      [22, 654, 32], [253, 650, 54], [21, 713, 44], [249, 711, 40],
      [20, 801, 45], [255, 791, 40], [12, 933, 53], [249, 938, 63],
      [28, 987, 51], [261, 983, 48], [22, 1063, 64], [256, 1025, 43],
      [24, 1180, 49], [263, 1172, 62], [42, 1224, 55], [245, 1222, 59],
    ];
    woodedEdges.forEach(args => fir(...args));

    cabin(36, 97, 37, "#996d85");
    cabin(92, 83, 39, "#a27692");
    cabin(211, 111, 32, "#856581");
    cabin(240, 182, 33, "#966681");
    fir(105, 117, 86, true);
    festoon(17, 146, 65, 16);
    festoon(205, 143, 62, 16);
    parcel(74, 204, "#ad628d");
    parcel(87, 206, "#aa91b7");
    parcel(116, 212, "#865774");
    parcel(103, 217, "#c67592");
    parcel(128, 207, "#a98396");
    snowman(145, 183);

    [[146, 347], [182, 323], [234, 329], [262, 352], [264, 461], [245, 479]].forEach(args => post(...args));
    festoon(146, 343, 89, 11);
    festoon(181, 326, 77, 12);
    snowman(102, 358);
    snowman(117, 465);
    cabin(19, 399, 28, "#8286a6");

    box(44, 582, 99, 46, "#724461");
    box(47, 580, 94, 43, "#a46586");
    for (let stripe = 0; stripe < 10; stripe++) {
      box(45 + stripe * 10, 580, 10, 16, stripe % 2 ? "#f8dce2" : "#d575a0");
    }
    shape([[43, 578], [49, 567], [137, 568], [145, 579], [143, 583], [45, 583]], "#f7eafd");
    box(54, 600, 50, 16, "#4e354c");
    box(57, 601, 43, 10, "#ffd2a1");
    box(112, 603, 15, 22, "#754268");
    box(115, 611, 3, 2, "#f2c2d7");
    parcel(56, 624, "#8f739b");
    parcel(73, 629, "#bf6388");
    parcel(108, 630, "#d68aa6");
    post(146, 609);
    post(171, 651);
    festoon(143, 576, 112, 14);

    box(166, 799, 77, 67, "#453454");
    box(169, 802, 71, 62, "#694f81");
    box(175, 810, 49, 13, "#312741");
    for (let notch = 0; notch < 7; notch++) box(178 + notch * 7, 813, 3, 6, "#eab2d9");
    box(176, 829, 19, 34, "#2e223d");
    box(199, 830, 34, 25, "#584778");
    box(202, 833, 28, 19, "#a286b9");
    box(209, 835, 13, 14, "#ead0e9");
    box(211, 837, 9, 8, "#705d83");
    shape([[159, 802], [166, 791], [236, 792], [248, 803]], "#efe0f2");
    parcel(227, 872, "#f290b0", 8);
    post(148, 860);
    post(243, 847);
    festoon(148, 860, 96, 13);

    ellipse(117, 1159, 92, 76, "#7f678f");
    ellipse(117, 1159, 87, 70, "#9884ad");
    ellipse(117, 1156, 78, 64, "#a897b9");
    const heart = [[108, 1158], [76, 1131], [72, 1113], [83, 1103], [98, 1105],
      [110, 1116], [123, 1105], [137, 1104], [151, 1114], [150, 1130], [108, 1158]];
    line(heart, "#645076", 8);
    line(heart, "#d397c5", 5);
    line(heart, "#ffd9ee", 2);
    post(75, 1181);
    post(192, 1205);
    post(215, 1146);
    festoon(119, 1084, 141, 13);

    [[148, 236], [82, 276], [143, 512], [213, 584], [159, 717], [107, 775], [113, 952], [190, 988], [172, 1058]].forEach(args => post(...args));
  }

  function sprite(isKatya) {
    const sprite = make("canvas", "qw-person");
    sprite.width = 17;
    sprite.height = 23;
    sprite.setAttribute("aria-hidden", "true");
    const ctx = sprite.getContext("2d");
    if (!ctx) return sprite;
    const hair = isKatya ? "#241929" : "#35222c";
    const jacket = isKatya ? "#52374e" : "#30283c";
    const glint = isKatya ? "#e88daf" : "#9290b0";
    const skin = "#ffe1d2";
    function pixel(x, y, width, height, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
    }
    pixel(4, 20, 10, 2, "#786b95");
    pixel(4, 15, 4, 5, "#312538");
    pixel(9, 15, 4, 5, "#312538");
    pixel(3, 19, 5, 2, "#4e3e5a");
    pixel(9, 19, 5, 2, "#4e3e5a");
    pixel(4, 12, 9, 5, jacket);
    pixel(2, 12, 3, 4, jacket);
    pixel(12, 12, 3, 4, jacket);
    pixel(5, 11, 6, 2, glint);
    pixel(7, 13, 1, 3, glint);
    pixel(4, 2, 9, 8, hair);
    pixel(5, 1, 7, 2, hair);
    pixel(3, 4, 11, 4, hair);
    pixel(5, 5, 7, 5, skin);
    pixel(6, 7, 1, 1, "#392536");
    pixel(10, 7, 1, 1, "#392536");
    pixel(7, 9, 3, 1, "#eb9aa5");
    pixel(4, 3, 7, 2, hair);
    pixel(10, 4, 3, 2, hair);
    pixel(4, 4, 2, 2, hair);
    if (isKatya) {
      pixel(3, 6, 2, 7, hair);
      pixel(12, 5, 2, 9, hair);
      pixel(12, 6, 1, 5, glint);
      pixel(3, 4, 1, 2, "#f2c5e0");
    } else {
      pixel(3, 3, 2, 2, hair);
      pixel(11, 2, 3, 3, hair);
      pixel(7, 2, 3, 1, "#714a4d");
    }
    return sprite;
  }

  function setPosition(element, x, y) {
    element.style.setProperty("--x", x / W * 100 + "%");
    element.style.setProperty("--y", y / H * 100 + "%");
  }

  function walk(points) {
    if (!world) return;
    window.cancelAnimationFrame(world.walkFrame);
    const active = world;
    const stops = [active.pose, ...points];
    const distances = stops.slice(1).map(([x, y], i) => Math.hypot(x - stops[i][0], y - stops[i][1]));
    const length = distances.reduce((total, distance) => total + distance, 0);
    const duration = Math.min(1850, Math.max(260, length * 4.1));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function move(position) {
      active.pose = position;
      setPosition(active.couple, ...position);
    }

    if (reduced || length < 1) {
      move(stops.at(-1));
      active.couple.classList.remove("qw-walking");
      return;
    }
    active.couple.classList.add("qw-walking");
    const start = performance.now();
    function frame(time) {
      const progress = Math.min(1, Math.max(0, (time - start) / duration));
      if (progress === 1) {
        move(stops.at(-1));
        active.couple.classList.remove("qw-walking");
        return;
      }
      let remaining = length * progress;
      let segment = 0;
      while (segment < distances.length - 1 && remaining >= distances[segment]) {
        remaining -= distances[segment++];
      }
      const [x, y] = stops[segment];
      const [nextX, nextY] = stops[segment + 1];
      const fraction = remaining / (distances[segment] || 1);
      move([x + (nextX - x) * fraction, y + (nextY - y) * fraction]);
      active.walkFrame = window.requestAnimationFrame(frame);
    }
    active.walkFrame = window.requestAnimationFrame(frame);
  }

  function nearestRouteIndex([x, y]) {
    let bestIndex = 0;
    let bestDistance = Infinity;
    route.forEach(([px, py], index) => {
      const distance = (x - px) ** 2 + (y - py) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });
    return bestIndex;
  }

  function walkToGate(gate) {
    const destination = [gate.x, gate.y + 34];
    if (Math.hypot(destination[0] - world.pose[0], destination[1] - world.pose[1]) < 45) {
      walk([destination]);
      return;
    }
    const from = nearestRouteIndex(world.pose);
    const to = nearestRouteIndex(destination);
    const trail = from <= to ? route.slice(from, to + 1) : route.slice(to, from + 1).reverse();
    walk([...trail, destination]);
  }

  function updateCameraLabel(active) {
    const center = (active.viewport.scrollTop + active.viewport.clientHeight * 0.5) / active.scene.clientHeight * H;
    if (!Number.isFinite(center)) return;
    const stop = gates.reduce((nearest, gate, index) => Math.abs(gate.y - center) < Math.abs(gates[nearest].y - center) ? index : nearest, 0);
    if (active.visibleStop !== stop) {
      active.visibleStop = stop;
      active.zoneName.textContent = gates[stop].title;
      active.zoneNumber.textContent = (stop + 1) + "/" + gates.length;
    }
    const atEnd = active.viewport.scrollTop + active.viewport.clientHeight >= active.viewport.scrollHeight - 3;
    active.camera.classList.toggle("qw-at-end", atEnd);
  }

  function focusCamera(gate, behavior = "smooth") {
    if (!world.viewport.clientHeight) return;
    const y = gate.y / H * world.scene.clientHeight;
    const top = Math.max(0, y - world.viewport.clientHeight * 0.52);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    world.viewport.scrollTo({ top, behavior: reduced ? "auto" : behavior });
    updateCameraLabel(world);
  }

  function goToPortal(number) {
    const button = world?.buttons[number - 1];
    if (!button || button.disabled || !world.viewport.clientHeight) return false;
    const gate = gates[number - 1];
    walkToGate(gate);
    button.focus({ preventScroll: true });
    focusCamera(gate);
    return true;
  }

  function mount(root, hooks) {
    if (!root || typeof hooks?.onPortal !== "function") return;
    window.cancelAnimationFrame(world?.walkFrame);
    window.clearTimeout(world?.sightTimer);
    world?.resizeObserver?.disconnect();
    const camera = make("div", "qw-camera");
    const viewport = make("div", "qw-scroll");
    viewport.tabIndex = 0;
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", "Карта зимнего города, прокручивается вниз");
    const scene = make("div", "qw-scene");
    scene.style.aspectRatio = W + " / " + H;
    viewport.append(scene);
    const hud = make("div", "qw-camera-hud");
    hud.setAttribute("aria-hidden", "true");
    const zoneName = make("span", "qw-zone", gates[0].title);
    const zoneNumber = make("span", "qw-zone-count", "1/5");
    hud.append(zoneName, zoneNumber);
    const sightNote = make("p", "qw-sight-note");
    sightNote.setAttribute("role", "status");
    sightNote.hidden = true;
    camera.append(viewport, hud, sightNote);

    const map = make("canvas", "qw-town");
    map.width = W;
    map.height = H;
    map.setAttribute("aria-hidden", "true");
    drawTown(map);
    scene.append(map);
    const snowfall = make("div", "qw-snow");
    snowfall.setAttribute("aria-hidden", "true");
    const random = rng(16);
    for (let i = 0; i < 33; i++) {
      const snow = make("i", "qw-flake");
      snow.style.setProperty("--x", random() * 100 + "%");
      snow.style.setProperty("--t", 5 + random() * 7 + "s");
      snow.style.setProperty("--offset", -random() * 9 + "s");
      snow.style.setProperty("--s", 1 + random() * 2.4 + "px");
      snowfall.append(snow);
    }
    camera.append(snowfall);

    const couple = make("div", "qw-couple");
    couple.setAttribute("aria-hidden", "true");
    couple.append(sprite(false), sprite(true), make("span", "qw-couple-heart", "♥"));
    const pose = [177, 246];
    setPosition(couple, ...pose);
    scene.append(couple);

    const buttons = gates.map((gate, index) => {
      const unit = index + 1;
      const sight = sights[index];
      const memory = make("button", "qw-sight", sight.mark);
      memory.type = "button";
      memory.setAttribute("aria-label", sight.name);
      memory.style.setProperty("--tint", gate.tint);
      setPosition(memory, sight.x, sight.y);
      memory.addEventListener("click", () => {
        walk([[sight.x, sight.y + 19]]);
        sightNote.hidden = false;
        sightNote.textContent = sight.line;
        memory.classList.remove("qw-sight-found");
        window.requestAnimationFrame(() => memory.classList.add("qw-sight-found"));
        window.clearTimeout(world.sightTimer);
        world.sightTimer = window.setTimeout(() => { sightNote.hidden = true; }, 4200);
        if (unit <= world.completed && typeof hooks.onMemory === "function") hooks.onMemory(unit);
      });
      scene.append(memory);

      const button = make("button", "qw-gate");
      button.type = "button";
      button.dataset.portal = unit;
      button.style.setProperty("--tint", gate.tint);
      setPosition(button, gate.x, gate.y);
      const arch = make("span", "qw-gate-arch");
      const sign = make("span", "qw-gate-sign", String(unit));
      const symbol = make("span", "qw-gate-symbol");
      const mark = make("span", "qw-gate-mark", gate.effect);
      [arch, sign, symbol, mark].forEach(part => part.setAttribute("aria-hidden", "true"));
      button.append(arch, sign, symbol, mark);
      button.addEventListener("click", () => {
        walkToGate(gate);
        hooks.onPortal(unit);
      });
      scene.append(button);
      return button;
    });

    map.addEventListener("click", (event) => {
      const bounds = map.getBoundingClientRect();
      const x = Math.min(W - 14, Math.max(14, (event.clientX - bounds.left) / bounds.width * W));
      const y = Math.min(H - 16, Math.max(110, (event.clientY - bounds.top) / bounds.height * H));
      walk([[x, y]]);
    });

    root.replaceChildren(camera);
    world = { camera, viewport, scene, buttons, couple, pose, zoneName, zoneNumber, position: 1, visibleStop: 0 };
    const active = world;
    viewport.addEventListener("scroll", () => updateCameraLabel(active), { passive: true });
    if (window.ResizeObserver) {
      active.resizeObserver = new ResizeObserver(() => updateCameraLabel(active));
      active.resizeObserver.observe(viewport);
    }
    update({ completed: 0, ready: null });
  }

  function update({ completed, ready }) {
    if (!world) return;
    world.completed = completed;
    const next = Math.min(gates.length, completed + 1);
    for (const [index, button] of world.buttons.entries()) {
      const number = index + 1;
      let state = "locked";
      let label = "закрыто";
      if (number <= completed) {
        state = "opened";
        label = "уже открыто";
      } else if (number === ready) {
        state = "key";
        label = "открыть ключом";
      } else if (number === next) {
        state = "current";
        label = "начать задание";
      }
      button.dataset.state = state;
      button.disabled = state === "locked" || state === "opened";
      button.setAttribute("aria-label", `Уровень ${number}. ${gates[index].title}, ${label}`);
      if (number === next && !button.disabled) {
        button.setAttribute("aria-current", "step");
      } else {
        button.removeAttribute("aria-current");
      }
    }
    if (world.position !== next) {
      const gate = gates[next - 1];
      walkToGate(gate);
      focusCamera(gate);
      world.position = next;
    }
  }

  function animateDoor(number, layer) {
    const gate = gates[number - 1];
    if (!layer || !gate) return Promise.resolve();
    const backdrop = make("div", "qw-cinematic");
    backdrop.dataset.variant = number;
    backdrop.style.setProperty("--tint", gate.tint);
    backdrop.setAttribute("aria-hidden", "true");
    const aura = make("div", "qw-cine-aura");
    const door = make("div", "qw-cine-door");
    const left = make("i", "qw-cine-leaf qw-leaf-left");
    const right = make("i", "qw-cine-leaf qw-leaf-right");
    const lock = make("span", "qw-cine-lock", gate.effect);
    const key = make("span", "qw-cine-key");
    key.append(make("i", "qw-key-bow"), make("i", "qw-key-stem"));
    door.append(left, right, lock);
    backdrop.append(aura, door, key);
    const particles = make("div", "qw-cine-particles");
    const random = rng(number * 91 + 8);
    for (let i = 0; i < 38; i++) {
      const angle = i / 38 * Math.PI * 2;
      const distance = 55 + random() * 146;
      const part = make("i", "qw-cine-particle", i % 4 === 0 ? gate.effect : "·");
      part.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      part.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
      part.style.setProperty("--delay", `${0.83 + random() * 0.24}s`);
      part.style.setProperty("--size", `${11 + random() * 24}px`);
      particles.append(part);
    }
    backdrop.append(particles);
    layer.classList.add("qw-overlay");
    layer.replaceChildren(backdrop);
    layer.hidden = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return new Promise(resolve => {
      window.setTimeout(() => {
        if (layer.firstElementChild === backdrop) {
          layer.hidden = true;
          layer.replaceChildren();
        }
        resolve();
      }, reduced ? 360 : 1850);
    });
  }

  window.QuestWorld = { mount, update, goToPortal, animateDoor };
})();
