(function () {
  const stage = document.getElementById('stage');
  const petWrap = document.getElementById('petWrap');
  const petImg = document.getElementById('petImg');
  const petVideo = document.getElementById('petVideo');
  const bubble = document.getElementById('bubble');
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
    thinking: ['thinking', 'idle'],
    reading: ['reading', 'thinking', 'idle'],
    coding: ['coding', 'thinking', 'idle'],
    done: ['done', 'happy', 'idle'],
    happy: ['happy', 'done', 'idle'],
    shy: ['shy', 'idle'],
    idle: ['idle'],
  };

  const LINES = {
    morning: ['晨光微熹，宣纸初展，今日先写哪一卷？', '早安，梅枝上还沾着清露呢。'],
    noon: ['日影正中，写完这一段记得歇歇眼。', '茶已温好，随时听君差遣。'],
    dusk: ['暗香浮动月黄昏，正是最静心写码的时辰。', '暮色初起，星芒已亮，继续推进吧。'],
    night: ['夜深露重，若这一轮收尾了，早些歇息可好？', '月照梅梢，我陪你把最后一行改完。'],
    greeting: ['新卷启封，双子娘已就位候君差遣～'],
    thinking: ['容我托腮凝思片刻，理清这一步头绪…', '星轨推演中，答案马上落纸。'],
    reading: ['展卷翻查典籍中，细节一丝不漏…', '正在细读文件与资料，请稍候片刻。'],
    coding: ['研墨挥毫落笔中，这一段代码交给我守着！', '案前笔走龙蛇，正在执行修改与校验…'],
    done: ['大功告成！梅瓣落水，这一轮圆满收官～', '妥帖落笔，快去验看成果吧！'],
    pat: ['唔……摸头好舒服，猫耳都要翘起来啦～', '再夸两句，干活更有灵气啦！', '有我在旁守着，放心写便是。'],
    poke1: ['呀，别突然戳发簪呀！', '怎么了嘛，要我帮你盯着进度吗？'],
    poke2: ['再戳我就要鼓起脸颊生气了哦！', '哼，梅花瓣都要被你晃落啦。'],
    poke3: ['气鼓鼓……要摸摸头才能哄好！', '不理你三秒钟——除非轻拍一下头顶。'],
    focusStart: ['一炷香（25 分钟）已点起，静心专注，我替你守时。'],
    focusDone: ['一炷香燃尽啦！起身眺望片刻，舒展一下肩颈吧。'],
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let artManifest = { idle: { kind: 'image', src: '/art/idle.png' } };
  let currentMood = 'idle';
  let moodLockUntil = 0;
  let lastHookUpdatedAt = 0;
  let frameTimer = null;
  let frameIdx = 0;
  let pokeStreak = 0;
  let affection = Number(localStorage.getItem('yy_pet_affection') || '1');
  let focusLeftSec = 0;
  let focusTimer = null;
  const themeModes = ['auto', 'day', 'night'];
  let themeIdx = 0;

  affectionEl.textContent = `♡ ${affection}`;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function timeGreeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return pick(LINES.morning);
    if (h >= 11 && h < 17) return pick(LINES.noon);
    if (h >= 17 && h < 23) return pick(LINES.dusk);
    return pick(LINES.night);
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
    for (const key of chain) {
      if (artManifest[key]) return artManifest[key];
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
        }, 560);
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

  // Particle layer: plum petals & Gemini 4-point sparkles
  const particles = [];
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stage.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function markColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--pet-mark').trim() || '#f1ca91';
  }

  function spawnBurst(x, y, kind = 'star', count = 8) {
    if (reducedMotion) return;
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
        decay: 0.014 + Math.random() * 0.012,
      });
    }
  }

  function spawnAmbientPetal() {
    if (reducedMotion || particles.length > 26) return;
    const rect = stage.getBoundingClientRect();
    particles.push({
      kind: 'petal',
      x: Math.random() * rect.width,
      y: -10,
      vx: -0.28 + Math.random() * 0.56,
      vy: 0.45 + Math.random() * 0.45,
      size: 4.5 + Math.random() * 2.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.03,
      life: 1,
      decay: 0.0024,
    });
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

  let tick = 0;
  function animate() {
    const rect = stage.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    tick += 1;
    if (tick % 95 === 0) spawnAmbientPetal();
    const starCol = markColor();
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.kind === 'star') p.vy += 0.025;
      if (p.life <= 0 || p.y > rect.height + 20) {
        particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'petal') drawPetal(p);
      else drawStar(p.x, p.y, p.size, starCol, p.life);
    }
    requestAnimationFrame(animate);
  }
  if (!reducedMotion) requestAnimationFrame(animate);

  // Interactive gestures
  function doPat(cx, cy) {
    pokeStreak = 0;
    bumpAffection(1);
    setMood('happy', 3200);
    say(pick(LINES.pat));
    const rect = stage.getBoundingClientRect();
    spawnBurst(cx ?? rect.width * 0.5, cy ?? rect.height * 0.44, 'star', 9);
    spawnBurst(cx ?? rect.width * 0.5, cy ?? rect.height * 0.44, 'petal', 4);
  }

  function doPoke(cx, cy) {
    pokeStreak += 1;
    setMood('shy', 3400);
    if (pokeStreak === 1) say(pick(LINES.poke1));
    else if (pokeStreak === 2) say(pick(LINES.poke2));
    else say(pick(LINES.poke3));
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
      say('轻拿轻放呀，差一点就把四芒星晃掉了～');
    }
    dragStart = null;
  });

  btnPat.onclick = () => doPat();
  btnPoke.onclick = () => doPoke();

  const cycleOrder = ['idle', 'thinking', 'reading', 'coding', 'done', 'shy'];
  btnPose.onclick = () => {
    const next = cycleOrder[(cycleOrder.indexOf(currentMood) + 1) % cycleOrder.length];
    setMood(next, 10000);
    if (LINES[next]) say(pick(LINES[next]));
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
    say(pick(LINES.focusStart));
    focusTimer = setInterval(() => {
      focusLeftSec -= 1;
      if (focusLeftSec <= 0) {
        clearInterval(focusTimer);
        focusTimer = null;
        renderFocus();
        setMood('done', 8000);
        say(pick(LINES.focusDone));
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
  };

  // Poll official hook-written state via sidecar /api/status
  async function pollStatus() {
    try {
      let data = null;
      if (window.sidecar && typeof window.sidecar.api === 'function') {
        data = await window.sidecar.api('/api/status', {}, 'GET');
      } else {
        const res = await fetch('/api/status', { cache: 'no-store' });
        if (res.ok) data = await res.json();
      }
      if (!data) return;
      if (data.art && typeof data.art === 'object') {
        artManifest = data.art;
      }

      const hookMood = String(data.mood || 'idle');
      const updatedAt = Number(data.updatedAt || 0);
      const isActive = ['thinking', 'reading', 'coding'].includes(hookMood);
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
          if (hookMood === 'done') {
            say(pick(LINES.done));
            const rect = stage.getBoundingClientRect();
            spawnBurst(rect.width * 0.5, rect.height * 0.45, 'star', 10);
          } else if (LINES[hookMood]) {
            say(pick(LINES[hookMood]));
          }
        }
      }
    } catch {
      // Remain gracefully in companion mode
    }
  }

  say(timeGreeting());
  pollStatus();
  setInterval(pollStatus, 1800);
})();
