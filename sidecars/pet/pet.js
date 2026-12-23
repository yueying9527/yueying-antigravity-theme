(function () {
  const stage = document.getElementById('stage');
  const petWrap = document.getElementById('petWrap');
  const petImg = document.getElementById('petImg');
  const petVideo = document.getElementById('petVideo');
  const bubble = document.getElementById('bubble');
  const brandName = document.getElementById('brandName');
  const personaPill = document.getElementById('personaPill');
  const statusBadge = document.getElementById('statusBadge');
  const statusText = document.getElementById('statusText');
  const moodTag = document.getElementById('moodTag');
  const affectionEl = document.getElementById('affection');
  const taskNote = document.getElementById('taskNote');
  const btnPat = document.getElementById('btnPat');
  const btnPoke = document.getElementById('btnPoke');
  const btnPose = document.getElementById('btnPose');
  const btnFocus = document.getElementById('btnFocus');
  const btnTheme = document.getElementById('btnTheme');
  const btnPower = document.getElementById('btnPower');
  const btnWake = document.getElementById('btnWake');
  const canvas = document.getElementById('fx');
  const ctx = canvas.getContext('2d');

  const MOOD_LABELS = {
    idle: 'Auto · 赏梅待机',
    greeting: 'Auto · 新卷启封',
    thinking: 'Auto · 托腮凝思',
    reading: 'Auto · 展卷查阅',
    coding: 'Auto · 案前挥毫',
    done: 'Auto · 雀跃欢喜',
    happy: '互动 · 摸头欢喜',
    shy: '互动 · 娇嗔轻嗔',
  };

  const FALLBACK_CHAIN = {
    greeting: ['greeting', 'happy', 'idle'],
    thinking: ['thinking', 'coding', 'idle'],
    reading: ['reading', 'coding', 'idle'],
    coding: ['coding', 'thinking', 'idle'],
    done: ['done', 'happy', 'idle'],
    happy: ['happy', 'done', 'idle'],
    shy: ['shy', 'idle'],
    idle: ['idle'],
  };

  // Dual Gemini personas: Shuying (Day: bright & playful) vs Anxiang (Night: calm & gentle)
  const PERSONAS = {
    day: {
      name: '月影 · 疏影',
      badge: '日格',
      lines: {
        switchIn: ['天光破晓啦！暗香去歇着，换我「疏影」来值班！', '宣纸展平，疏影上线——今天也要元气满满地写！'],
        morning: ['早安！梅枝上还沾着清露，快开新卷吧～', '晨光这么好，今天第一个难题交给谁呀？'],
        noon: ['日影正中，写完这段记得抬头看看窗外哦！', '午茶温好啦，随时听候差遣！'],
        dusk: ['虽然快黄昏了，但只要还没切夜景，还是我疏影当家～'],
        night: ['咦，都这么晚还开着日景呀？护眼模式要不要切给暗香？'],
        greeting: ['新卷启封！疏影已就位，放马过来吧～'],
        thinking: ['咦，这处逻辑有点意思，容我转转星轨算清楚！', '稍等一下下，思路马上就亮起来啦！'],
        reading: ['让我飞速翻翻这几卷典籍，藏得再深也逃不过我的眼！', '逐行扫读中，细节交给我把关～'],
        coding: ['墨研好了，刷刷两笔搞定它！', '案前笔走龙蛇，看我一口气落笔成型！'],
        done: ['大功告成！快夸夸我，梅瓣都为你鼓掌啦～', '漂亮收官！这一卷写得真利落！'],
        pat: ['哼哼，算你有眼光～猫耳都要翘起来啦！', '再多摸两下，待会儿干活更快哦～', '嘿嘿，被夸得星芒都闪起来了！'],
        poke1: ['呀！别突然戳我呆毛啦！', '干嘛戳我呀，是不是卡壳想找我商量？'],
        poke2: ['再戳我就要把梅花瓣全抖到你键盘上咯！', '哼，发簪都快被你戳歪啦！'],
        poke3: ['气鼓鼓……不理你啦，除非好好摸摸头赔礼！', '小猫耳已经飞机耳了，快哄我！'],
        drag: ['哇哇轻一点——呆毛都要被甩直啦！'],
        focusStart: ['一炷香（25 分钟）点起！这段时间谁都不许摸鱼哦～'],
        focusDone: ['叮～一炷香燃尽啦！快起身伸个大大的懒腰！'],
      },
    },
    night: {
      name: '月影 · 暗香',
      badge: '夜格',
      lines: {
        switchIn: ['暮色四合，疏影退场了，今晚由「暗香」陪你慢慢写。', '月色初上，星灯已亮，接下来交给我守着吧。'],
        morning: ['晨雾未散，趁着静谧先理清今日要务吧。'],
        noon: ['即便在白昼，暗香也会替你留一方清静书案。'],
        dusk: ['暗香浮动月黄昏，正是最静心写码的时辰。', '晚风起时，刚好适合把未竟的一卷收尾。'],
        night: ['月已西斜，这轮改完便早些歇息，莫要熬坏了眼。', '夜深露重，不急，我陪你把最后一行安顿好。'],
        greeting: ['新卷初开，月明风清，请慢慢落笔。'],
        thinking: ['夜色尚早，莫急，待我替你细细推演。', '星灯微明，正在沉心梳理脉络…'],
        reading: ['轻翻旧卷，替你把关键脉络一一拾起。', '细览典籍中，片刻便有眉目。'],
        coding: ['灯影摇曳，这一卷我替你稳稳守着落笔。', '静心挥毫中，不必担心疏漏。'],
        done: ['妥帖落笔了，辛苦你，且饮一口温茶吧。', '这一轮圆满收官，今夜月色也更柔和了。'],
        pat: ['……唔，今日辛苦了，靠一会儿也无妨。', '你的手很暖……那我再多陪你写一会吧。', '嗯，听话，有我在旁替你掌灯呢。'],
        poke1: ['嘘，别闹……我在替你盯着星轨呢。', '嗯？可是哪里拿不定主意了？'],
        poke2: ['再捉弄我，今晚的星灯可要偏过头去了。', '发簪上的螺钿都被你晃动了呀。'],
        poke3: ['……真是拿你没办法，轻拍一下头顶我就原谅你。', '再戳的话，今晚就不替你留灯了哦。'],
        drag: ['慢些……衣袖和猫尾都要缠在一起了。'],
        focusStart: ['一炷香（25 分钟）已燃起，万籁俱寂，安心专注便是。'],
        focusDone: ['香尽茶温，起身远眺片刻，松一松眉心吧。'],
      },
    },
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let artManifest = { day: {}, night: {}, shared: { idle: { kind: 'image', src: '/art/idle.png' } } };
  let petEnabled = true;
  let currentPersona = 'night';
  let currentMood = 'idle';
  let moodLockUntil = 0;
  let lastHookUpdatedAt = 0;
  let frameTimer = null;
  let pollTimer = null;
  let frameIdx = 0;
  let pokeStreak = 0;
  let affection = Number(localStorage.getItem('yy_pet_affection') || '1');
  let focusLeftSec = 0;
  let focusTimer = null;
  const themeModes = ['auto', 'day', 'night'];
  let themeIdx = 0;
  let stageW = 240;
  let stageH = 260;
  let cachedMarkColor = '#f1ca91';

  affectionEl.textContent = `♡ ${affection}`;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = 1;
  probeCanvas.height = 1;
  const probeCtx = probeCanvas.getContext('2d', { willReadFrequently: true });
  let hostBackgroundColor = '';

  function parseLuminance(colorStr) {
    if (!colorStr) return null;
    const s = colorStr.trim();
    if (!s || s === 'transparent' || s === 'rgba(0, 0, 0, 0)') return null;
    if (probeCtx) {
      try {
        probeCtx.clearRect(0, 0, 1, 1);
        probeCtx.fillStyle = '#010203';
        probeCtx.fillStyle = s;
        probeCtx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
        if (a === 0) return null;
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      } catch {}
    }
    const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
    if (hex) {
      const h = hex[1];
      const r = parseInt(h.length === 3 ? h[0] + h[0] : h.slice(0, 2), 16);
      const g = parseInt(h.length === 3 ? h[1] + h[1] : h.slice(2, 4), 16);
      const b = parseInt(h.length === 3 ? h[2] + h[2] : h.slice(4, 6), 16);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    }
    const rgb = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(s);
    if (!rgb) return null;
    return (0.2126 * Number(rgb[1]) + 0.7152 * Number(rgb[2]) + 0.0722 * Number(rgb[3])) / 255;
  }

  function detectPersona() {
    const manual = themeModes[themeIdx];
    if (manual === 'day' || manual === 'night') return manual;
    const rootStyle = getComputedStyle(document.documentElement);
    const candidates = [
      hostBackgroundColor,
      document.documentElement.style.getPropertyValue('--background'),
      rootStyle.getPropertyValue('--background'),
      rootStyle.getPropertyValue('--pet-paper'),
    ];
    for (const c of candidates) {
      const lum = parseLuminance(c);
      if (lum !== null) return lum >= 0.5 ? 'day' : 'night';
    }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night';
  }

  function syncPersona(announce = false) {
    const next = detectPersona();
    const changed = next !== currentPersona;
    currentPersona = next;
    document.documentElement.dataset.persona = next;
    const p = PERSONAS[next];
    brandName.textContent = p.name;
    personaPill.textContent = p.badge;
    cachedMarkColor = getComputedStyle(document.documentElement).getPropertyValue('--pet-mark').trim() || (next === 'day' ? '#a33524' : '#f1ca91');
    if (petEnabled) applyArt(currentMood);
    if (changed && announce && petEnabled) {
      say(pick(p.lines.switchIn));
      spawnBurst(stageW * 0.5, stageH * 0.45, 'star', 7);
    }
  }

  function personaLines() {
    return PERSONAS[currentPersona].lines;
  }

  function timeGreeting() {
    const lines = personaLines();
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return pick(lines.morning);
    if (h >= 11 && h < 17) return pick(lines.noon);
    if (h >= 17 && h < 23) return pick(lines.dusk);
    return pick(lines.night);
  }

  function say(text) {
    if (!text) return;
    bubble.textContent = text;
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
    setTimeout(() => bubble.classList.remove('pop'), 260);
  }

  function resolveArt(mood) {
    const chain = FALLBACK_CHAIN[mood] || ['idle'];
    const scoped = artManifest[currentPersona] || {};
    const shared = artManifest.shared || {};
    for (const key of chain) {
      if (scoped[key]) return scoped[key];
    }
    for (const key of chain) {
      if (shared[key]) return shared[key];
    }
    return { kind: 'image', src: '/art/idle.png' };
  }

  function applyArt(mood) {
    if (frameTimer) {
      clearInterval(frameTimer);
      frameTimer = null;
    }
    const spec = resolveArt(mood);
    if (spec.kind === 'video' && !reducedMotion) {
      petImg.hidden = true;
      petVideo.hidden = false;
      if (!petVideo.src.endsWith(spec.src)) {
        petVideo.src = spec.src;
        petVideo.play().catch(() => {});
      }
      return;
    }
    petVideo.pause();
    petVideo.hidden = true;
    petImg.hidden = false;
    if (spec.kind === 'frames' && Array.isArray(spec.frames) && spec.frames.length >= 2) {
      frameIdx = 0;
      petImg.src = spec.frames[0];
      if (!reducedMotion) {
        frameTimer = setInterval(() => {
          frameIdx = (frameIdx + 1) % spec.frames.length;
          petImg.src = spec.frames[frameIdx];
        }, currentPersona === 'day' ? 480 : 620);
      }
      return;
    }
    const nextSrc = spec.src || '/art/idle.png';
    if (!petImg.src.endsWith(nextSrc)) petImg.src = nextSrc;
  }

  function setMood(mood, lockMs = 0) {
    currentMood = mood;
    if (lockMs > 0) moodLockUntil = Date.now() + lockMs;
    petWrap.dataset.mood = mood;
    moodTag.textContent = MOOD_LABELS[mood] || MOOD_LABELS.idle;
    applyArt(mood);
  }

  function bumpAffection(delta) {
    affection = Math.max(1, affection + delta);
    localStorage.setItem('yy_pet_affection', String(affection));
    affectionEl.textContent = `♡ ${affection}`;
  }

  // Listen to Antigravity host theme-change pushed via preload.js
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'theme-change') {
      const vars = event.data.payload?.cssVariables;
      if (vars && typeof vars['--background'] === 'string') {
        hostBackgroundColor = vars['--background'];
      }
      requestAnimationFrame(() => syncPersona(true));
    }
  });

  // Particle layer: plum petals & Gemini 4-point sparkles (on-demand 30fps, 0 FPS when idle)
  const particles = [];
  let rafId = 0;
  let lastFrameAt = 0;
  const MIN_FRAME_MS = 33;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stage.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      stageW = rect.width;
      stageH = rect.height;
    }
    canvas.width = Math.max(1, Math.floor(stageW * dpr));
    canvas.height = Math.max(1, Math.floor(stageH * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function stopAnimating() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function ensureAnimating() {
    if (reducedMotion || document.hidden || !petEnabled || particles.length === 0 || rafId) return;
    lastFrameAt = 0;
    rafId = requestAnimationFrame(animate);
  }

  function spawnBurst(x, y, kind = 'star', count = 8) {
    if (reducedMotion || document.hidden || !petEnabled) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const sp = 0.8 + Math.random() * 1.9;
      particles.push({
        kind,
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.7,
        size: kind === 'petal' ? 5 + Math.random() * 3 : 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.08,
        life: 1,
        decay: 0.018 + Math.random() * 0.014,
      });
    }
    ensureAnimating();
  }

  function drawStar(x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
    ctx.fill();
    ctx.restore();
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life) * 0.78;
    ctx.fillStyle = '#fffaf2';
    ctx.strokeStyle = 'rgba(138,124,104,0.45)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function animate(now) {
    rafId = 0;
    if (document.hidden || !petEnabled) return;
    if (lastFrameAt && now - lastFrameAt < MIN_FRAME_MS) {
      rafId = requestAnimationFrame(animate);
      return;
    }
    lastFrameAt = now;
    ctx.clearRect(0, 0, stageW, stageH);
    const starCol = cachedMarkColor;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.kind === 'star' && p.vy < 1.2) p.vy += 0.015;
      if (p.life <= 0 || p.y > stageH + 20) {
        particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'petal') drawPetal(p);
      else drawStar(p.x, p.y, p.size, starCol, p.life);
    }
    if (particles.length > 0) {
      rafId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, stageW, stageH);
    }
  }

  // Interactive gestures
  function doPat(cx, cy) {
    pokeStreak = 0;
    bumpAffection(1);
    setMood('happy', 3200);
    say(pick(personaLines().pat));
    const rect = stage.getBoundingClientRect();
    spawnBurst(cx ?? rect.width * 0.5, cy ?? rect.height * 0.44, 'star', 9);
    spawnBurst(cx ?? rect.width * 0.5, cy ?? rect.height * 0.44, 'petal', 4);
  }

  function doPoke(cx, cy) {
    pokeStreak += 1;
    setMood('shy', 3400);
    const lines = personaLines();
    if (pokeStreak === 1) say(pick(lines.poke1));
    else if (pokeStreak === 2) say(pick(lines.poke2));
    else say(pick(lines.poke3));
    const rect = stage.getBoundingClientRect();
    spawnBurst(cx ?? rect.width * 0.5, cy ?? rect.height * 0.55, 'petal', 6);
  }

  let dragStart = null;
  let moved = false;
  petWrap.addEventListener('pointerdown', (e) => {
    dragStart = { x: e.clientX, y: e.clientY };
    moved = false;
    petWrap.setPointerCapture(e.pointerId);
    petWrap.classList.add('dragging');
  });
  petWrap.addEventListener('pointermove', (e) => {
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 6) moved = true;
    if (moved) {
      const clampX = Math.max(-54, Math.min(54, dx));
      const clampY = Math.max(-36, Math.min(28, dy));
      petWrap.style.transition = 'none';
      petWrap.style.transform = `translate(${clampX}px, ${clampY}px)`;
    }
  });
  petWrap.addEventListener('pointerup', (e) => {
    if (!dragStart) return;
    petWrap.classList.remove('dragging');
    petWrap.style.transition = 'transform 0.48s cubic-bezier(.22,1,.36,1)';
    petWrap.style.transform = 'translate(0px, 0px)';
    if (!moved) {
      const box = petWrap.getBoundingClientRect();
      const sBox = stage.getBoundingClientRect();
      const relY = (e.clientY - box.top) / box.height;
      const sx = e.clientX - sBox.left;
      const sy = e.clientY - sBox.top;
      if (relY < 0.45) doPat(sx, sy);
      else doPoke(sx, sy);
    } else {
      say(pick(personaLines().drag));
    }
    dragStart = null;
  });

  btnPat.onclick = () => doPat();
  btnPoke.onclick = () => doPoke();

  const cycleOrder = ['idle', 'thinking', 'reading', 'coding', 'done', 'shy'];
  btnPose.onclick = () => {
    const next = cycleOrder[(cycleOrder.indexOf(currentMood) + 1) % cycleOrder.length];
    setMood(next, 10000);
    const lines = personaLines();
    if (lines[next]) say(pick(lines[next]));
    else say(timeGreeting());
  };

  function renderFocus() {
    if (focusLeftSec <= 0) {
      btnFocus.classList.remove('on');
      btnFocus.textContent = '一炷香';
      return;
    }
    const m = String(Math.floor(focusLeftSec / 60)).padStart(2, '0');
    const s = String(focusLeftSec % 60).padStart(2, '0');
    btnFocus.classList.add('on');
    btnFocus.textContent = `${m}:${s}`;
  }

  btnFocus.onclick = () => {
    if (focusTimer) {
      clearInterval(focusTimer);
      focusTimer = null;
      focusLeftSec = 0;
      renderFocus();
      say('这一炷香先收起来，随时可以再点。');
      return;
    }
    focusLeftSec = 25 * 60;
    renderFocus();
    setMood('coding', 5000);
    say(pick(personaLines().focusStart));
    focusTimer = setInterval(() => {
      focusLeftSec -= 1;
      if (focusLeftSec <= 0) {
        clearInterval(focusTimer);
        focusTimer = null;
        renderFocus();
        setMood('done', 8000);
        say(pick(personaLines().focusDone));
        const rect = stage.getBoundingClientRect();
        spawnBurst(rect.width * 0.5, rect.height * 0.45, 'star', 12);
        spawnBurst(rect.width * 0.5, rect.height * 0.45, 'petal', 8);
      } else {
        renderFocus();
      }
    }, 1000);
  };

  btnTheme.onclick = () => {
    themeIdx = (themeIdx + 1) % themeModes.length;
    const mode = themeModes[themeIdx];
    if (mode === 'auto') {
      document.documentElement.removeAttribute('data-local-theme');
      btnTheme.textContent = '主题：跟随';
    } else if (mode === 'day') {
      document.documentElement.setAttribute('data-local-theme', 'day');
      btnTheme.textContent = '主题：疏影日';
    } else {
      document.documentElement.setAttribute('data-local-theme', 'night');
      btnTheme.textContent = '主题：暗香夜';
    }
    syncPersona(true);
  };

  async function callApi(path, method = 'GET', payload = undefined) {
    if (window.sidecar && typeof window.sidecar.api === 'function') {
      return await window.sidecar.api(path, payload || {}, method);
    }
    const opts = { method, cache: 'no-store' };
    if (method === 'POST' && payload !== undefined) {
      opts.headers = { 'Content-Type': 'application/json' };
      opts.body = JSON.stringify(payload);
    }
    const res = await fetch(path, opts);
    return res.ok ? await res.json() : null;
  }

  function schedulePoll(delayMs) {
    if (pollTimer) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
    if (!petEnabled || document.hidden) return;
    pollTimer = setTimeout(pollStatus, delayMs);
  }

  function setPetEnabledUI(enabled) {
    petEnabled = enabled;
    document.documentElement.classList.toggle('pet-off', !enabled);
    if (!enabled) {
      if (pollTimer) {
        clearTimeout(pollTimer);
        pollTimer = null;
      }
      if (frameTimer) {
        clearInterval(frameTimer);
        frameTimer = null;
      }
      stopAnimating();
      particles.length = 0;
      ctx.clearRect(0, 0, stageW, stageH);
      petVideo.pause();
    } else {
      resizeCanvas();
      applyArt(currentMood);
      ensureAnimating();
    }
  }

  async function togglePet(enabled) {
    try {
      const res = await callApi('/api/toggle', 'POST', { enabled });
      const next = typeof res?.enabled === 'boolean' ? res.enabled : enabled;
      setPetEnabledUI(next);
      if (next) {
        await loadArtManifest();
        await pollStatus();
      }
    } catch {
      setPetEnabledUI(enabled);
    }
  }

  async function loadArtManifest() {
    try {
      const art = await callApi('/api/art', 'GET');
      if (art && typeof art === 'object') {
        artManifest = art;
        if (petEnabled) applyArt(currentMood);
      }
    } catch {}
  }

  // Poll official hook-written state via sidecar /api/status
  async function pollStatus() {
    let nextDelay = 4500;
    try {
      const data = await callApi('/api/status', 'GET');
      if (!data) {
        schedulePoll(nextDelay);
        return;
      }
      if (data.enabled === false) {
        setPetEnabledUI(false);
        return;
      }
      if (!petEnabled) setPetEnabledUI(true);
      if (data.art && typeof data.art === 'object') {
        artManifest = data.art;
      }

      const hookMood = String(data.mood || 'idle');
      const updatedAt = Number(data.updatedAt || 0);
      const isActive = ['thinking', 'reading', 'coding'].includes(hookMood);
      nextDelay = isActive ? 1800 : 4500;
      statusBadge.classList.toggle('busy', isActive);
      statusText.textContent = data.label || (isActive ? '推演中' : '赏梅静候');

      if (data.summary) {
        taskNote.textContent = `${data.toolName ? `[${data.toolName}] ` : ''}${data.summary}`;
      } else if (data.toolName && isActive) {
        taskNote.textContent = `当前工具：${data.toolName}`;
      } else {
        taskNote.textContent = '官方 Hooks 联动中 · 点她可互动';
      }

      if (Date.now() > moodLockUntil) {
        const changed = updatedAt !== lastHookUpdatedAt || hookMood !== currentMood;
        if (changed) {
          lastHookUpdatedAt = updatedAt;
          setMood(hookMood);
          const lines = personaLines();
          if (hookMood === 'done') {
            say(pick(lines.done));
            spawnBurst(stageW * 0.5, stageH * 0.45, 'star', 10);
          } else if (lines[hookMood]) {
            say(pick(lines[hookMood]));
          }
        }
      }
    } catch {
      // Remain gracefully in companion mode
    }
    schedulePoll(nextDelay);
  }

  document.addEventListener('visibilitychange', () => {
    const hidden = document.hidden;
    document.documentElement.classList.toggle('paused', hidden);
    if (hidden) {
      stopAnimating();
      if (pollTimer) {
        clearTimeout(pollTimer);
        pollTimer = null;
      }
      petVideo.pause();
    } else if (petEnabled) {
      if (!petVideo.hidden && petVideo.src) petVideo.play().catch(() => {});
      ensureAnimating();
      pollStatus();
    }
  });

  if (btnPower) btnPower.onclick = () => togglePet(false);
  if (btnWake) btnWake.onclick = () => togglePet(true);

  syncPersona(false);
  say(timeGreeting());
  loadArtManifest().then(() => pollStatus());
})();
