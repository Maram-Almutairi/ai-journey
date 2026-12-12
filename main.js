/* Shared state between the activities (HTML) and the 3D scene */
const S = {
  nIn: [true, true, false], nW: [2, 3, -5], fire: 1,
  rain: 0.5,
  grid: [], gridMode: 0, gridVer: 0,
  burst: 0
};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const sections = [...document.querySelectorAll('.ch')];

/* ---------- Chrome: dots, progress, reveal, tilt ---------- */
{
  const dots = $('dots');
  sections.forEach((s, i) => {
    if (!s.id) s.id = 's' + i;
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.setAttribute('aria-label', s.dataset.t);
    const sp = document.createElement('span');
    sp.textContent = s.dataset.t;
    a.appendChild(sp);
    dots.appendChild(a);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: 0.15 });
  document.querySelectorAll('.card').forEach(c => io.observe(c));
  if (!reduce && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  }
}

/* ---------- Animal drawings (used in HTML and 3D) ---------- */
function drawAnimal(type, hue) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#fff8ec';
  x.fillRect(0, 0, 256, 256);
  const fur = `hsl(${hue} 55% 62%)`, dark = `hsl(${hue} 40% 32%)`;
  if (type === 'cat') {
    x.fillStyle = fur;
    [[58, 118, 78, 36, 122, 88], [198, 118, 178, 36, 134, 88]].forEach(p => { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[2], p[3]); x.lineTo(p[4], p[5]); x.fill(); });
  } else {
    x.fillStyle = dark;
    [[60, 138, -0.35], [196, 138, 0.35]].forEach(p => { x.beginPath(); x.ellipse(p[0], p[1], 26, 58, p[2], 0, 7); x.fill(); });
  }
  x.fillStyle = fur;
  x.beginPath(); x.arc(128, 142, 74, 0, 7); x.fill();
  x.fillStyle = '#1b1f24';
  [[102, 128], [154, 128]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], 10, 0, 7); x.fill(); });
  x.fillStyle = '#fff';
  [[105, 124], [157, 124]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], 3, 0, 7); x.fill(); });
  if (type === 'cat') {
    x.fillStyle = '#f48fb1';
    x.beginPath(); x.moveTo(118, 152); x.lineTo(138, 152); x.lineTo(128, 164); x.fill();
    x.strokeStyle = '#3a3a3a'; x.lineWidth = 3;
    [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(([s, k]) => { x.beginPath(); x.moveTo(128 + s * 22, 162 + k * 8); x.lineTo(128 + s * 82, 150 + k * 22); x.stroke(); });
  } else {
    x.fillStyle = '#1b1f24';
    x.beginPath(); x.ellipse(128, 160, 16, 11, 0, 0, 7); x.fill();
    x.fillStyle = '#ef5b7a';
    x.beginPath(); x.ellipse(128, 194, 13, 18, 0, 0, Math.PI); x.fill();
  }
  return c;
}

/* ---------- Activity 1: is this AI? ---------- */
{
  const items = [
    ['الجوال يفتح عندما يرى وجهك', true, 'صحيح! الجوال تعلّم شكل وجهك.'],
    ['الآلة الحاسبة تجمع 2 + 2', false, 'صحيح! الحاسبة تتبع قاعدة ثابتة ولا تتعلّم.'],
    ['يوتيوب يقترح عليك فيديو تحبه', true, 'صحيح! تعلّم ما تحبه من مشاهداتك.'],
    ['المصباح يضيء عند الضغط على الزر', false, 'صحيح! هذا مجرد زر، لا ذكاء فيه.'],
    ['الخرائط تعرف أن الطريق مزدحم', true, 'صحيح! تتعلّم من حركة السيارات.']
  ];
  const box = $('a1'), st = $('a1s');
  let score = 0, done = 0;
  items.forEach(([t, ans, why]) => {
    const q = document.createElement('div'); q.className = 'q';
    const sp = document.createElement('span'); sp.textContent = t;
    const r = document.createElement('div'); r.className = 'row';
    let answered = false;
    [['نعم', true], ['لا', false]].forEach(([lbl, v]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = lbl;
      b.addEventListener('click', () => {
        if (answered) return;
        answered = true; done++;
        const ok = v === ans;
        if (ok) score++;
        b.classList.add(ok ? 'ok' : 'no');
        st.textContent = ok ? why : (ans ? 'ليس تماماً: هذا ذكاء اصطناعي لأنه يتعلّم.' : 'ليس تماماً: هذا لا يتعلّم، بل يتبع قاعدة ثابتة.');
        if (done === items.length) st.textContent = 'أنهيت! أجبت ' + score + ' من ' + items.length + ' إجابات صحيحة.';
      });
      r.appendChild(b);
    });
    q.append(sp, r); box.appendChild(q);
  });
}

/* ---------- Activity 2: be the teacher ---------- */
{
  const img = $('a2img'), g = $('a2g'), f = $('a2f'), m = $('a2m'), pc = $('a2p');
  const name = { cat: 'قطة', dog: 'كلب' };
  let lessons = 0, cur = null, guess = null, lock = false;
  const skill = () => Math.min(0.97, 0.5 + lessons * 0.08);
  const round = () => {
    cur = Math.random() < 0.5 ? 'cat' : 'dog';
    guess = Math.random() < skill() ? cur : (cur === 'cat' ? 'dog' : 'cat');
    img.src = drawAnimal(cur, Math.floor(Math.random() * 360)).toDataURL();
    img.classList.remove('pop'); void img.offsetWidth; if (!reduce) img.classList.add('pop');
    g.textContent = 'الآلة: أظن أنها ' + name[guess];
    lock = false;
  };
  const upd = () => { const p = Math.round(skill() * 100); m.style.width = p + '%'; pc.textContent = p + '%'; };
  const answer = saysRight => {
    if (lock) return;
    const right = guess === cur;
    if (saysRight === right) {
      lessons++; lock = true;
      f.textContent = right ? 'أحسنت! الآلة كانت محقة، وصارت أكثر ثقة.' : 'شكراً على التصحيح! إنها ' + name[cur] + '. الآلة تعلّمت شيئاً جديداً.';
      if (skill() >= 0.97) f.textContent += ' الآلة صارت ماهرة جداً بفضلك!';
      upd();
      setTimeout(round, 1300);
    } else {
      f.textContent = 'انظر مرة أخرى إلى الصورة جيداً.';
    }
  };
  $('a2y').addEventListener('click', () => answer(true));
  $('a2n').addEventListener('click', () => answer(false));
  upd(); round();
}

/* ---------- Activity 3: which method fits? ---------- */
{
  const items = [
    ['توقّع سعر بيت من مساحته وعدد غرفه', 0, 'صحيح! بيانات جدول بسيطة تكفيها خوارزمية عادية.'],
    ['التعرّف على الوجوه في الصور', 1, 'صحيح! الصور تحتاج طبقات كثيرة.'],
    ['ترجمة الكلام من لغة إلى أخرى', 1, 'صحيح! اللغة معقدة وتحتاج تعلّماً عميقاً.']
  ];
  const box = $('a3');
  items.forEach(([t, ans, why]) => {
    const q = document.createElement('div'); q.className = 'q';
    const sp = document.createElement('span'); sp.textContent = t;
    const r = document.createElement('div'); r.className = 'row';
    const fb = document.createElement('p'); fb.className = 'fb'; fb.style.flexBasis = '100%';
    ['تعلّم الآلة', 'التعلّم العميق'].forEach((lbl, v) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = lbl;
      b.addEventListener('click', () => {
        r.querySelectorAll('.opt').forEach(o => o.classList.remove('ok', 'no'));
        b.classList.add(v === ans ? 'ok' : 'no');
        fb.textContent = v === ans ? why : 'حاول مرة أخرى.';
      });
      r.appendChild(b);
    });
    q.append(sp, r, fb); box.appendChild(q);
  });
}

/* ---------- Activity 4: single neuron ---------- */
{
  const names = ['أذن مدببة', 'شوارب', 'ينبح'];
  const box = $('a4'), out = $('a4o'), ch = $('a4c');
  const vals = [];
  const draw = () => {
    let s = 0; const parts = [];
    S.nIn.forEach((on, i) => { const v = on ? 1 : 0; s += v * S.nW[i]; parts.push(v + '×' + S.nW[i]); });
    const cat = s >= 3;
    S.fire = cat ? 1 : 0;
    out.innerHTML = '';
    const st = document.createElement('strong');
    st.textContent = cat ? 'الخلية تقول: قطة' : 'الخلية تقول: ليست قطة';
    st.style.color = cat ? 'var(--mint)' : 'var(--cor)';
    const sm = document.createElement('span');
    sm.textContent = 'المجموع: ' + parts.join(' + ') + ' = ' + s;
    sm.dir = 'ltr'; sm.style.display = 'block'; sm.style.textAlign = 'right';
    out.append(st, sm);
    const win = S.nIn[2] && cat;
    ch.classList.toggle('win', win);
    ch.textContent = win ? 'نجحت في التحدي! لاحظت؟ الأوزان هي التي تحدد القرار. لهذا يجب أن تتعلّم الشبكة الأوزان الصحيحة.' : 'تحدٍّ: اجعل الخلية تقول "قطة" حتى لو كان الحيوان ينبح!';
  };
  names.forEach((n, i) => {
    const row = document.createElement('div'); row.className = 'nrow';
    const t = document.createElement('button'); t.type = 'button'; t.className = 'tog'; t.textContent = n;
    const setT = () => { t.classList.toggle('on', S.nIn[i]); t.setAttribute('aria-pressed', S.nIn[i]); };
    t.addEventListener('click', () => { S.nIn[i] = !S.nIn[i]; setT(); draw(); });
    const r = document.createElement('input'); r.type = 'range'; r.min = -5; r.max = 5; r.step = 1; r.value = S.nW[i]; r.id = 'nw' + i;
    r.setAttribute('aria-label', 'وزن ' + n);
    const b = document.createElement('b'); b.textContent = S.nW[i];
    r.addEventListener('input', () => { S.nW[i] = +r.value; b.textContent = r.value; draw(); });
    setT(); vals.push(b);
    row.append(t, r, b); box.appendChild(row);
  });
  draw();
}

/* ---------- Activity 5: rain ---------- */
{
  const ins = [['غيوم كثيرة', 0.35, true], ['جو بارد', 0.15, false], ['رطوبة عالية', 0.35, true], ['رياح قوية', 0.15, false]];
  const box = $('a5'), bar = $('a5b'), o = $('a5o');
  const draw = () => {
    const p = ins.reduce((a, [, w, on]) => a + (on ? w : 0), 0);
    S.rain = p;
    const pc = Math.round(p * 100);
    bar.style.width = pc + '%';
    o.textContent = (p >= 0.6 ? 'سيمطر' : p >= 0.3 ? 'ربما يمطر' : 'لن يمطر') + ' · ' + pc + '%';
  };
  ins.forEach((d) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tog';
    b.textContent = d[0] + (d[1] > 0.2 ? ' (مهم)' : '');
    const set = () => { b.classList.toggle('on', d[2]); b.setAttribute('aria-pressed', d[2]); };
    b.addEventListener('click', () => { d[2] = !d[2]; set(); draw(); });
    set(); box.appendChild(b);
  });
  draw();
}

/* ---------- Activity 6: pixel drawing & edges ---------- */
const CAT = ['..#........#..', '..##......##..', '..###....###..', '..##########..', '.############.', '.##XX####XX##.', '.##XX####XX##.', 'W############W', '.W####XX####W.', 'W############W', '..##########..', '....######....'];
const GR = 12, GC = 14;
{
  const VAL = { '.': 0, '#': 4, 'X': 9, 'W': 9 };
  const COL = { 0: '#eef3f7', 4: '#8d99a6', 9: '#22272e' };
  const grid = $('grid'), info = $('gInfo');
  const infos = [
    'هذه صورتك كما تراها أنت. ارسم بالضغط والسحب.',
    'هكذا يراها الحاسوب: أرقام فقط! 0 أبيض، 4 رمادي، 9 أسود.',
    'الأصفر هو الحواف: كل مربع رقمه مختلف عن جاره. هذا أول ما تكتشفه الشبكة، ثم تجمع الحواف إلى أشكال مثل الأذن والعين.'
  ];
  S.grid = CAT.map(r => [...r].map(ch => VAL[ch]));
  const cells = [];
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
    const d = document.createElement('div'); d.dataset.r = r; d.dataset.c = c; grid.appendChild(d); cells.push(d);
  }
  const edge = (r, c) => { const v = S.grid[r][c]; return [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => { const rr = r + a, cc = c + b; return rr >= 0 && rr < GR && cc >= 0 && cc < GC && S.grid[rr][cc] !== v; }); };
  const render = () => {
    cells.forEach(d => {
      const r = +d.dataset.r, c = +d.dataset.c, v = S.grid[r][c];
      if (S.gridMode === 2) { d.style.background = edge(r, c) ? '#ffd23f' : 'rgba(255,255,255,.06)'; d.textContent = ''; }
      else { d.style.background = COL[v]; d.textContent = S.gridMode === 1 ? v : ''; d.style.color = v === 9 ? '#fff' : '#22272e'; }
    });
    info.textContent = infos[S.gridMode];
    S.gridVer++;
  };
  let paint = 9, down = false;
  const hit = e => { const el = document.elementFromPoint(e.clientX, e.clientY); if (el && el.parentNode === grid) { const r = +el.dataset.r, c = +el.dataset.c; if (S.grid[r][c] !== paint) { S.grid[r][c] = paint; render(); } } };
  grid.addEventListener('pointerdown', e => { down = true; grid.setPointerCapture(e.pointerId); hit(e); });
  grid.addEventListener('pointermove', e => { if (down) hit(e); });
  const up = () => { down = false; };
  grid.addEventListener('pointerup', up); grid.addEventListener('pointercancel', up);
  document.querySelectorAll('.sw').forEach(b => b.addEventListener('click', () => { paint = +b.dataset.v; document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b)); }));
  document.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => { S.gridMode = +b.dataset.m; document.querySelectorAll('.mode').forEach(x => x.classList.toggle('on', x === b)); render(); }));
  $('gCat').addEventListener('click', () => { S.grid = CAT.map(r => [...r].map(ch => VAL[ch])); render(); });
  $('gClr').addEventListener('click', () => { S.grid = S.grid.map(r => r.map(() => 0)); render(); });
  render();
}

/* ---------- Activity 7: error valley ---------- */
{
  const svg = $('vsvg'), ns = 'http://www.w3.org/2000/svg', w = $('vw'), out = $('vout'), fb = $('vfb');
  const E = x => 0.35 * (x - 7) ** 2 + 0.5;
  const X = x => 40 + x * 52, Y = e => 210 - Math.min(e, 19) * 10;
  const mk = (t, a) => { const el = document.createElementNS(ns, t); for (const k in a) el.setAttribute(k, a[k]); svg.appendChild(el); return el; };
  let d = '';
  for (let x = 0; x <= 10.001; x += 0.1) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(E(x)).toFixed(1);
  mk('path', { d: d + ' L' + X(10) + ' 230 L' + X(0) + ' 230 Z', fill: 'rgba(61,220,151,.12)' });
  mk('path', { d, fill: 'none', stroke: '#3ddc97', 'stroke-width': 4, 'stroke-linecap': 'round' });
  const t1 = mk('text', { x: X(7), y: 232, 'text-anchor': 'middle', fill: '#a9bccb', 'font-size': 15 }); t1.textContent = 'القاع: أقل خطأ';
  const trail = mk('path', { fill: 'none', stroke: '#ffd23f', 'stroke-width': 2, 'stroke-dasharray': '4 5', opacity: .7 });
  const ball = mk('circle', { r: 13, fill: '#ffd23f', stroke: '#fff', 'stroke-width': 3 });
  let pts = [], steps = 0;
  const draw = () => {
    const v = +w.value, e = E(v);
    ball.setAttribute('cx', X(v)); ball.setAttribute('cy', Y(e) - 13);
    pts.push(X(v).toFixed(1) + ' ' + (Y(e) - 13).toFixed(1));
    if (pts.length > 40) pts.shift();
    trail.setAttribute('d', 'M' + pts.join('L'));
    out.textContent = 'الخطأ: ' + e.toFixed(2);
    if (e < 0.56) fb.textContent = 'رائع! وصلت إلى القاع. هذا أفضل وزن، والخطأ أصبح أقل ما يمكن.' + (steps ? ' احتجت ' + steps + ' خطوات تعلّم.' : '');
    else fb.textContent = steps ? 'الخطوة ' + steps + ': نزلنا قليلاً نحو القاع.' : 'حرّك الشريط بنفسك، أو اضغط "خطوة تعلّم" لتدع الآلة تنزل وحدها.';
  };
  w.addEventListener('input', () => { steps = 0; draw(); });
  $('vstep').addEventListener('click', () => { const v = +w.value; w.value = (v - 0.25 * 0.7 * (v - 7)).toFixed(2); steps++; draw(); });
  $('vreset').addEventListener('click', () => { w.value = Math.random() < 0.5 ? (Math.random() * 2).toFixed(1) : (9 + Math.random()).toFixed(1); steps = 0; pts = []; draw(); });
  draw();
}

/* ---------- Activity 8: quiz & certificate ---------- */
{
  const Q = [
    ['الحاسوب يرى الصورة على شكل:', ['ألوان فقط', 'أرقام', 'كلمات'], 1],
    ['ما هي الخلية العصبية الاصطناعية؟', ['وحدة صغيرة تجمع المعلومات وتقرر', 'سلك كهرباء', 'برنامج رسم'], 0],
    ['الوزن الكبير يعني أن المعلومة:', ['غير مهمة', 'خاطئة', 'مهمة'], 2],
    ['كيف تتعلّم الشبكة العصبية؟', ['تحفظ كل شيء من أول مرة', 'من أخطائها وتصحيحها', 'لا تتعلّم أبداً'], 1],
    ['التعلّم العميق هو:', ['جزء من تعلّم الآلة', 'شيء منفصل تماماً', 'نوع من الألعاب'], 0],
    ['أول شيء تكتشفه الشبكة في الصورة:', ['اسم الحيوان', 'الحواف والخطوط', 'عمر الحيوان'], 1]
  ];
  const box = $('quiz'), cert = $('cert'), ctl = $('certCtl'), nameIn = $('nameIn');
  let i = 0, score = 0;
  const show = () => {
    box.innerHTML = '';
    if (i >= Q.length) return finish();
    const [q, opts, ans] = Q[i];
    const p = document.createElement('p'); p.className = 'qp'; p.textContent = 'السؤال ' + (i + 1) + ' من ' + Q.length;
    const h = document.createElement('p'); h.className = 'qq'; h.textContent = q;
    const o = document.createElement('div'); o.className = 'qo';
    const fb = document.createElement('p'); fb.className = 'fb';
    let done = false;
    opts.forEach((t, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = t;
      b.addEventListener('click', () => {
        if (done) return; done = true;
        const ok = k === ans; if (ok) score++;
        b.classList.add(ok ? 'ok' : 'no');
        if (!ok) o.children[ans].classList.add('ok');
        fb.textContent = ok ? 'إجابة صحيحة!' : 'الإجابة الصحيحة باللون الأخضر.';
        setTimeout(() => { i++; show(); }, 1300);
      });
      o.appendChild(b);
    });
    box.append(p, h, o, fb);
  };
  const finish = () => {
    const h = document.createElement('p'); h.className = 'qq';
    h.textContent = 'انتهى الاختبار! نتيجتك ' + score + ' من ' + Q.length;
    box.appendChild(h);
    const stars = Math.max(1, Math.round(score / 2));
    $('cs').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    cert.hidden = false; ctl.hidden = false;
    S.burst = performance.now();
  };
  nameIn.addEventListener('input', () => { $('cn').textContent = nameIn.value.trim() || 'المستكشف'; });
  $('printC').addEventListener('click', () => window.print());
  $('again').addEventListener('click', () => { i = 0; score = 0; cert.hidden = true; ctl.hidden = true; show(); });
  show();
}

/* ---------- Progress & active station ---------- */
let active = 0, blend = 0;
const scrollState = () => {
  const y = scrollY + innerHeight * 0.5;
  let i = 0;
  for (let k = 0; k < sections.length; k++) if (sections[k].offsetTop <= y) i = k;
  const s = sections[i];
  const f = Math.min(1, Math.max(0, (y - s.offsetTop) / s.offsetHeight));
  const t = Math.min(1, Math.max(0, (f - 0.6) / 0.4));
  blend = i < sections.length - 1 ? t * t * (3 - 2 * t) : 0;
  if (i !== active) { active = i; }
  document.querySelectorAll('#dots a').forEach((a, k) => a.classList.toggle('on', k === i));
  const max = document.documentElement.scrollHeight - innerHeight;
  $('bar').firstElementChild.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
};
addEventListener('scroll', scrollState, { passive: true });
addEventListener('resize', scrollState);
scrollState();

/* ---------- 3D scene ---------- */
(async () => {
  let THREE;
  try {
    THREE = await import('three');
    const test = document.createElement('canvas');
    if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('no webgl');
  } catch (e) {
    document.body.classList.add('nogl');
    $('loader').classList.add('done');
    return;
  }
  try {
    await Promise.race([document.fonts.load('700 64px "Baloo Bhaijaan 2"'), new Promise(r => setTimeout(r, 2500))]);
  } catch (e) { /* fonts optional */ }
  try { build(THREE); } catch (e) { console.error(e); document.body.classList.add('nogl'); }
  $('loader').classList.add('done');
})();

function build(THREE) {
  const canvas = $('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const BG = 0x0a1a26;
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.FogExp2(BG, 0.014);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 700);
  scene.add(new THREE.HemisphereLight(0xcdefff, 0x1a2233, 1.4));
  const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(5, 10, 8); scene.add(dl);

  const resize = () => {
    const W = innerWidth, H = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    if (W > 900) camera.setViewOffset(W, H, W * 0.22, 0, W, H);
    else camera.setViewOffset(W, H, 0, H * 0.2, W, H);
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  /* helpers */
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const label = (text, color = '#ffffff', size = 1) => {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    const fs = 64, font = `700 ${fs}px "Baloo Bhaijaan 2", Tahoma, sans-serif`;
    x.font = font;
    const w = Math.ceil(x.measureText(text).width) + 56, h = Math.ceil(fs * 1.7);
    c.width = w; c.height = h;
    x.font = font; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = 'rgba(9,24,36,.75)';
    if (x.roundRect) { x.beginPath(); x.roundRect(0, 0, w, h, h / 2); x.fill(); } else x.fillRect(0, 0, w, h);
    x.fillStyle = color; x.fillText(text, w / 2, h / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    s.scale.set(size * 1.5 * w / h, size * 1.5, 1);
    return s;
  };
  const glowMat = (hex, op = 1) => new THREE.SpriteMaterial({ map: dotTex, color: hex, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });

  /* stations along a winding path */
  const N = sections.length;
  const P = [...Array(N)].map((_, k) => new THREE.Vector3(Math.sin(k * 1.7) * 16, Math.cos(k * 1.1) * 5, -k * 75));
  const CAM = [
    [0, 1, 18], [0, 2, 17], [0, 2, 19], [0, 2, 17], [0, 1.5, 16], [0, 2, 20], [0, 2, 27], [0, 11, 24], [0, 1, 15]
  ].map((o, k) => new THREE.Vector3(...o).add(P[k]));
  const G = P.map(p => { const g = new THREE.Group(); g.position.copy(p); scene.add(g); return g; });
  const updaters = [];

  /* starfield */
  {
    const n = 3500, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const pal = [new THREE.Color('#4cc9f0'), new THREE.Color('#ffffff'), new THREE.Color('#ffd23f'), new THREE.Color('#3ddc97')];
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 140; pos[i * 3 + 1] = (Math.random() - 0.5) * 80; pos[i * 3 + 2] = 40 - Math.random() * (N * 75 + 60);
      const c = pal[i % 4]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.35, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })));
  }

  /* 0: particle brain */
  {
    const n = 2800, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const c1 = new THREE.Color('#4cc9f0'), c2 = new THREE.Color('#ff6b6b'), tmp = new THREE.Color(), v = new THREE.Vector3();
    const pts = [];
    for (let i = 0; i < n; i++) {
      v.randomDirection().multiplyScalar(3.6 * Math.cbrt(0.55 + Math.random() * 0.45));
      v.x *= 1.3; v.y *= 0.95;
      if (Math.abs(v.x) < 0.4) v.x += (v.x < 0 ? -1 : 1) * 0.4;
      pos.set([v.x, v.y, v.z], i * 3); pts.push(v.clone());
      tmp.copy(c1).lerp(c2, (v.x / 5.5 + 1) / 2); col.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const brain = new THREE.Group();
    brain.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.17, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    const lp = [];
    for (let k = 0; k < 900; k++) {
      const a = pts[(Math.random() * n) | 0];
      for (let j = 0; j < 12; j++) { const b = pts[(Math.random() * n) | 0]; if (a.distanceTo(b) < 1.1) { lp.push(a.x, a.y, a.z, b.x, b.y, b.z); break; } }
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    brain.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.25 })));
    G[0].add(brain);
    const l = label('عقل الآلة', '#ffd23f', 1.1); l.position.set(0, -6, 0); G[0].add(l);
    updaters[0] = (t, dt) => { brain.rotation.y += dt * 0.18; brain.rotation.x = Math.sin(t * 0.4) * 0.12; };
  }

  /* 1: AI around us */
  {
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), new THREE.MeshStandardMaterial({ color: 0x4cc9f0, emissive: 0x1b6f8a, roughness: 0.3, metalness: 0.4, flatShading: true }));
    const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), new THREE.MeshBasicMaterial({ color: 0xffd23f, wireframe: true, transparent: true, opacity: 0.35 }));
    G[1].add(core, wire);
    const ring = new THREE.Group(); G[1].add(ring);
    const items = [['الكاميرا', new THREE.BoxGeometry(1.2, 0.8, 0.6), 0xff6b6b], ['الخرائط', new THREE.ConeGeometry(0.6, 1.2, 4), 0x3ddc97], ['الترجمة', new THREE.TorusGeometry(0.5, 0.2, 12, 24), 0xffd23f], ['الألعاب', new THREE.OctahedronGeometry(0.7), 0x4cc9f0], ['المساعد الصوتي', new THREE.SphereGeometry(0.6, 24, 16), 0xc77dff]];
    const orb = items.map(([n, geo, c], k) => {
      const g = new THREE.Group();
      const a = k / items.length * Math.PI * 2;
      g.position.set(Math.cos(a) * 6, Math.sin(k * 2.1) * 1.2, Math.sin(a) * 6);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.35 }));
      const l = label(n, '#ffffff', 0.8); l.position.y = -1.3;
      g.add(m, l); ring.add(g);
      return m;
    });
    updaters[1] = (t, dt) => { ring.rotation.y += dt * 0.25; core.rotation.y -= dt * 0.3; wire.rotation.x += dt * 0.2; orb.forEach((m, k) => { m.rotation.x += dt * (0.6 + k * 0.1); m.rotation.y += dt * 0.8; }); };
  }

  /* 2: flashcards ring */
  {
    const ring = new THREE.Group(); G[2].add(ring);
    const kinds = ['cat', 'dog', 'cat', 'dog', 'cat', 'dog', 'cat', 'dog'];
    kinds.forEach((k, i) => {
      const tex = new THREE.CanvasTexture(drawAnimal(k, (i * 47) % 360)); tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
      const a = i / kinds.length * Math.PI * 2;
      const g = new THREE.Group(); g.position.set(Math.sin(a) * 5.5, 0, Math.cos(a) * 5.5); g.rotation.y = a;
      const l = label(k === 'cat' ? 'قطة' : 'كلب', k === 'cat' ? '#3ddc97' : '#4cc9f0', 0.7); l.position.y = -1.9;
      g.add(m, l); ring.add(g);
    });
    const t = label('أمثلة كثيرة + تصحيح = تعلّم', '#ffd23f', 0.9); t.position.y = 3.2; G[2].add(t);
    updaters[2] = (time, dt) => { ring.rotation.y += dt * 0.3; };
  }

  /* 3: ML (simple) vs DL (deep tower) */
  {
    const ml = new THREE.Group(); ml.position.x = 4.5; G[3].add(ml);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: i === 1 ? 0xffd23f : 0x3ddc97, roughness: 0.4 }));
      m.position.x = 1.6 - i * 1.6; ml.add(m);
    }
    const a = label('تعلّم الآلة', '#3ddc97', 0.8); a.position.y = -1.6; ml.add(a);
    const b0 = label('الإنسان يختار', '#ffd23f', 0.6); b0.position.y = 1.3; ml.add(b0);
    const dlg = new THREE.Group(); dlg.position.x = -4.5; G[3].add(dlg);
    const layers = [];
    for (let i = 0; i < 6; i++) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
      pl.rotation.x = -Math.PI / 2; pl.position.y = -2 + i * 0.85;
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(pl.geometry), new THREE.LineBasicMaterial({ color: 0x4cc9f0 }));
      pl.add(e);
      for (let p = 0; p < 9; p++) { const s = new THREE.Sprite(glowMat(0xffffff, 0.9)); s.scale.setScalar(0.35); s.position.set((p % 3 - 1) * 0.9, (Math.floor(p / 3) - 1) * 0.9, 0.01); pl.add(s); }
      dlg.add(pl); layers.push(pl);
    }
    const c = label('التعلّم العميق', '#4cc9f0', 0.8); c.position.y = -3.1; dlg.add(c);
    updaters[3] = (t, dt) => { dlg.rotation.y += dt * 0.35; layers.forEach((l, i) => { l.material.opacity = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 2 - i * 0.7)); }); ml.rotation.y = Math.sin(t * 0.6) * 0.3; };
  }

  /* 4: neuron */
  {
    const somaM = new THREE.MeshStandardMaterial({ color: 0x3ddc97, emissive: 0x3ddc97, emissiveIntensity: 0.4, roughness: 0.35 });
    const soma = new THREE.Mesh(new THREE.SphereGeometry(1.6, 40, 28), somaM); G[4].add(soma);
    const halo = new THREE.Sprite(glowMat(0x3ddc97, 0.6)); halo.scale.setScalar(7); G[4].add(halo);
    const names = ['أذن مدببة', 'شوارب', 'ينبح'];
    const dend = [[7.5, 3.2, 0.5], [8, 0, -0.5], [7.5, -3.2, 0.4]].map((s, i) => {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...s), new THREE.Vector3(s[0] * 0.6, s[1] * 0.7 + 0.6, s[2]), new THREE.Vector3(3, s[1] * 0.3, 0), new THREE.Vector3(1.4, s[1] * 0.12, 0)]);
      const mat = new THREE.MeshStandardMaterial({ color: 0x4cc9f0, emissive: 0x4cc9f0, emissiveIntensity: 0.3 });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.14, 8), mat); G[4].add(tube);
      const l = label(names[i], '#ffffff', 0.7); l.position.set(s[0] + 0.8, s[1] + 0.8, s[2]); G[4].add(l);
      const pulses = [0, 0.33, 0.66].map(o => { const p = new THREE.Sprite(glowMat(0xffd23f)); p.scale.setScalar(0.8); p.userData.o = o; G[4].add(p); return p; });
      return { curve, mat, pulses };
    });
    const axon = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.5, 0, 0), new THREE.Vector3(-4, 0.8, 0.3), new THREE.Vector3(-6.5, -0.6, 0), new THREE.Vector3(-9, 0, 0)]);
    G[4].add(new THREE.Mesh(new THREE.TubeGeometry(axon, 48, 0.2, 8), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffd23f, emissiveIntensity: 0.25 })));
    const al = label('القرار', '#ffd23f', 0.8); al.position.set(-9.5, 1.3, 0); G[4].add(al);
    const ap = [0, 0.5].map(o => { const p = new THREE.Sprite(glowMat(0x3ddc97)); p.scale.setScalar(1.2); p.userData.o = o; G[4].add(p); return p; });
    let glow = 0.4;
    const red = new THREE.Color(0xff6b6b), blue = new THREE.Color(0x4cc9f0);
    updaters[4] = (t, dt) => {
      dend.forEach((d, i) => {
        const on = S.nIn[i];
        d.mat.color.copy(S.nW[i] < 0 ? red : blue); d.mat.emissive.copy(d.mat.color);
        d.mat.emissiveIntensity = on ? 0.2 + Math.abs(S.nW[i]) * 0.12 : 0.05;
        d.pulses.forEach(p => { p.visible = on; const u = (t * 0.5 + p.userData.o) % 1; p.position.copy(d.curve.getPoint(u)); });
      });
      glow += ((S.fire ? 1.6 : 0.15) - glow) * Math.min(1, dt * 4);
      somaM.emissiveIntensity = glow; halo.material.opacity = glow * 0.45;
      soma.scale.setScalar(1 + (S.fire ? Math.sin(t * 6) * 0.04 : 0));
      ap.forEach(p => { p.visible = !!S.fire; const u = (t * 0.6 + p.userData.o) % 1; p.position.copy(axon.getPoint(u)); });
    };
  }

  /* 5: network */
  {
    const L = [4, 6, 6, 3], xs = [8, 2.7, -2.7, -8];
    const cols = [0x4cc9f0, 0xc77dff, 0xc77dff, 0x3ddc97];
    const nodes = L.map((n, l) => [...Array(n)].map((_, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), new THREE.MeshStandardMaterial({ color: cols[l], emissive: cols[l], emissiveIntensity: 0.35 }));
      m.position.set(xs[l], (i - (n - 1) / 2) * 1.7, Math.sin(i * 1.7 + l) * 0.8);
      G[5].add(m); return m;
    }));
    const lp = [];
    for (let l = 0; l < 3; l++) nodes[l].forEach(a => nodes[l + 1].forEach(b => lp.push(a.position.x, a.position.y, a.position.z, b.position.x, b.position.y, b.position.z)));
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    G[5].add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.22 })));
    ['الملاحظون', 'المجمّعون', 'المجمّعون', 'القرار'].forEach((n, l) => { const s = label(n, '#ffffff', 0.7); s.position.set(xs[l], -6.2, 0); G[5].add(s); });
    const pulses = [...Array(70)].map(() => { const s = new THREE.Sprite(glowMat(0xffd23f)); s.scale.setScalar(0.6); s.userData = { u: Math.random(), l: (Math.random() * 3) | 0, a: null, b: null }; G[5].add(s); return s; });
    const reset = p => { const d = p.userData; d.l = (Math.random() * 3) | 0; d.a = nodes[d.l][(Math.random() * L[d.l]) | 0].position; d.b = nodes[d.l + 1][(Math.random() * L[d.l + 1]) | 0].position; d.u = 0; };
    pulses.forEach(reset);
    updaters[5] = (t, dt) => {
      const act = 0.2 + S.rain;
      const shown = Math.round(pulses.length * Math.min(1, act));
      pulses.forEach((p, k) => {
        p.visible = k < shown;
        const d = p.userData; d.u += dt * (0.5 + act);
        if (d.u >= 1) reset(p);
        p.position.lerpVectors(d.a, d.b, d.u);
      });
      nodes[3].forEach((m, i) => { m.material.emissiveIntensity = 0.3 + S.rain * (i === 0 ? 1.4 : 0.3) + Math.sin(t * 3 + i) * 0.08; });
      G[5].rotation.y = Math.sin(t * 0.3) * 0.25;
    };
  }

  /* 6: voxel image */
  {
    const COL = { 0: new THREE.Color('#e6edf3'), 4: new THREE.Color('#8d99a6'), 9: new THREE.Color('#22272e') }, YEL = new THREE.Color('#ffd23f');
    const count = GR * GC;
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.92, 0.92, 1), new THREE.MeshStandardMaterial({ roughness: 0.5 }), count);
    const wall = new THREE.Group(); wall.add(mesh); G[6].add(wall);
    const h = new Float32Array(count).fill(0.2), target = new Float32Array(count);
    const cols = [...Array(count)].map(() => new THREE.Color());
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
    let ver = -1;
    const edge = (r, c) => { const v = S.grid[r][c]; return [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => { const rr = r + a, cc = c + b; return rr >= 0 && rr < GR && cc >= 0 && cc < GC && S.grid[rr][cc] !== v; }); };
    const lab = label('هكذا ترى الآلة صورتك', '#ffd23f', 0.9); lab.position.set(0, 8, 0); G[6].add(lab);
    updaters[6] = (t, dt) => {
      if (ver !== S.gridVer) {
        ver = S.gridVer;
        for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
          const i = r * GC + c, v = S.grid[r][c], e = S.gridMode === 2 && edge(r, c);
          target[i] = e ? 3 : (S.gridMode === 2 ? 0.15 : 0.3 + v * 0.28);
          cols[i].copy(e ? YEL : COL[v]);
          mesh.setColorAt(i, cols[i]);
        }
        mesh.instanceColor.needsUpdate = true;
      }
      for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
        const i = r * GC + c;
        h[i] += (target[i] - h[i]) * Math.min(1, dt * (reduce ? 20 : 4) * (1 + ((r + c) % 5) * 0.15));
        ps.set((c - (GC - 1) / 2) * 1, ((GR - 1) / 2 - r) * 1, h[i] / 2); sc.set(1, 1, h[i]);
        m4.compose(ps, q, sc); mesh.setMatrixAt(i, m4);
      }
      mesh.instanceMatrix.needsUpdate = true;
      wall.rotation.y = Math.sin(t * 0.4) * 0.35; wall.rotation.x = -0.15;
    };
    for (let i = 0; i < count; i++) mesh.setColorAt(i, COL[0]);
  }

  /* 7: loss valley with rolling ball */
  {
    const f = (x, z) => 0.05 * (x * x + z * z) + 0.6 * Math.sin(x * 0.6) * Math.cos(z * 0.5) - 1.5 * Math.exp(-((x - 2) ** 2 + (z + 1.5) ** 2) / 5);
    const geo = new THREE.PlaneGeometry(18, 18, 70, 70); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    const lo = new THREE.Color('#3ddc97'), hi = new THREE.Color('#ff6b6b'), tc = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = f(pos.getX(i), pos.getZ(i)); pos.setY(i, y);
      tc.copy(lo).lerp(hi, Math.min(1, Math.max(0, (y + 1.2) / 5))); col.set([tc.r, tc.g, tc.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    G[7].add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })));
    G[7].add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.08 })));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffd23f, emissiveIntensity: 0.6 }));
    G[7].add(ball);
    const tl = label('الكرة = الشبكة · القاع = أقل خطأ', '#ffd23f', 0.9); tl.position.set(0, 5, 0); G[7].add(tl);
    const trailN = 80, tp = new Float32Array(trailN * 3);
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3));
    const trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: 0xffd23f })); G[7].add(trail);
    let bx = 7, bz = 7, ti = 0, still = 0;
    const start = () => { const a = Math.random() * Math.PI * 2; bx = Math.cos(a) * 7.5; bz = Math.sin(a) * 7.5; ti = 0; still = 0; };
    start();
    updaters[7] = (t, dt) => {
      const e = 0.01, gx = (f(bx + e, bz) - f(bx - e, bz)) / (2 * e), gz = (f(bx, bz + e) - f(bx, bz - e)) / (2 * e);
      const st = Math.min(dt, 0.05) * 3.2;
      bx -= gx * st; bz -= gz * st;
      if (Math.hypot(gx, gz) < 0.02) still += dt;
      if (still > 1.5) start();
      ball.position.set(bx, f(bx, bz) + 0.45, bz);
      if (ti < trailN) { tp.set([bx, f(bx, bz) + 0.1, bz], ti * 3); ti++; } else { tp.copyWithin(0, 3); tp.set([bx, f(bx, bz) + 0.1, bz], (trailN - 1) * 3); }
      tg.setDrawRange(0, ti); tg.attributes.position.needsUpdate = true;
      G[7].rotation.y += dt * 0.08;
    };
  }

  /* 8: finale star + confetti */
  {
    const sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.2 : 2.8, a = i / 10 * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xb08900, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.25 }));
    star.geometry.center(); G[8].add(star);
    const l = label('أحسنت أيها المستكشف!', '#ffffff', 0.9); l.position.y = -4; G[8].add(l);
    const n = 700, cp = new Float32Array(n * 3), cc = new Float32Array(n * 3), vel = new Float32Array(n * 3);
    const pal = ['#ff6b6b', '#ffd23f', '#3ddc97', '#4cc9f0', '#c77dff'].map(c => new THREE.Color(c));
    for (let i = 0; i < n; i++) { const c = pal[i % 5]; cc.set([c.r, c.g, c.b], i * 3); cp[i * 3 + 1] = -999; }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    G[8].add(new THREE.Points(cg, new THREE.PointsMaterial({ size: 0.35, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    let seen = 0;
    const burst = () => { const v = new THREE.Vector3(); for (let i = 0; i < n; i++) { v.randomDirection().multiplyScalar(4 + Math.random() * 8); vel.set([v.x, v.y + 4, v.z], i * 3); cp.set([0, 0, 0], i * 3); } };
    updaters[8] = (t, dt) => {
      star.rotation.y += dt * 0.8; star.position.y = Math.sin(t * 1.5) * 0.3;
      if (S.burst !== seen) { seen = S.burst; burst(); }
      for (let i = 0; i < n; i++) { vel[i * 3 + 1] -= 6 * dt; for (let k = 0; k < 3; k++) cp[i * 3 + k] += vel[i * 3 + k] * dt; }
      cg.attributes.position.needsUpdate = true;
    };
  }

  /* camera flight */
  const camPos = CAM[0].clone(), look = P[0].clone(), tPos = new THREE.Vector3(), tLook = new THREE.Vector3();
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  const clock = new THREE.Clock();
  const loop = () => {
    const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    const i = active, j = Math.min(i + 1, N - 1);
    tPos.lerpVectors(CAM[i], CAM[j], blend);
    tLook.lerpVectors(P[i], P[j], blend);
    if (innerWidth < 900) tPos.sub(tLook).multiplyScalar(innerWidth < 600 ? 1.6 : 1.3).add(tLook);
    if (!reduce) { tPos.x += mouse.x * 1.5; tPos.y -= mouse.y * 1; }
    const k = reduce ? 1 : 1 - Math.exp(-dt * 3);
    camPos.lerp(tPos, k); look.lerp(tLook, k);
    camera.position.copy(camPos); camera.lookAt(look);
    for (let s = 0; s < N; s++) {
      const near = Math.abs(s - i) <= 1;
      G[s].visible = near || Math.abs(s - j) <= 1;
      if (near && updaters[s]) updaters[s](t, reduce ? dt * 0.3 : dt);
    }
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  loop();
}
