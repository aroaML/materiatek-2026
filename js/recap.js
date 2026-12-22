/* Recap 2026 de Materiatek
   Cada pantalla está más abajo, en un bloque add({...}). Para cambiar un texto, busca la frase y edítala.
   Los tiempos van en milisegundos (1000 = 1 segundo). */
(() => {
'use strict';

const Y = '#EBF658';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// WIDE: pantalla horizontal (portátil o proyector). En móvil siempre es false y la web se ve en vertical, como stories
const wideMQ = matchMedia('(min-width:900px) and (min-aspect-ratio:5/4)');
let WIDE = wideMQ.matches;
const IMG = n => `media/img/${n}.jpg`;
const VID = n => `media/vid/${n}.mp4`;
const range = (g, a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(`${g}_${String(i).padStart(2, '0')}`); return r; };
// clips con más calidad para la versión horizontal (media/vid/w); en móvil no se cargan
const HI = ['manos1', 'manos2', 'manos3', 'manos4', 'in_kiel', 'in_douel', 'in_hier2', 'in_rond', 'aw1', 'coge', 'elige'];
const vb = (n, cls) => v(WIDE && HI.includes(n) ? `w/${n}` : n, cls);
// vídeo: mientras carga se ve su primer fotograma (media/vid/nombre.jpg)
const v = (n, cls = '') => `<video class="${cls}" src="${VID(n)}" poster="media/vid/${n}.jpg" muted playsinline loop autoplay preload="auto" disablepictureinpicture></video>`;
const im = (n, cls = '') => `<img class="${cls}" src="${IMG(n)}" alt="" draggable="false">`;
const W = s => s.split(' ').map(x => `<span class="w">${x}</span>`).join(' ');
const ic = (inner, d = '1.2em', cls = '') => `<span class="ic ${cls}" style="--d:${d}">${inner}</span>`;
const pos = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h ?? w}px`;
const circ = (cx, cy, d) => pos(cx - d / 2, cy - d / 2, d, d);
const LOGO_W = '<img class="logo-img" src="media/brand/logo-word.svg" alt="Materiatek" draggable="false">';
const LOGO_WW = '<img class="logo-img" src="media/brand/logo-word-white.svg" alt="Materiatek" draggable="false">';
const LOGO_FULL = '<img class="logo-img" src="media/brand/logo.svg" alt="Materiatek. Materials library, Cowork, Events" draggable="false">';
// botón de la pantalla final: abre un correo a Esther
const VISIT_URL = 'mailto:esther@materiatek.eu';

/* ---------- datos ---------- */
// Eventos de 2026. Tipo: spot, insp, labs u otro
const EVENTS = [
  ['January', 'Anton Maes', 'labs', 'ev_anton'],
  ['February', 'Mobles 114', 'spot', 'ev_mobles'],
  ['February', 'ORG', 'labs', 'ev_org'],
  ['March', 'Kvadrat', 'spot', 'th_16'],
  ['March', 'Mutina', 'spot', 'ev_mutina'],
  ['March', '&amp;Tradition', 'spot', 'ev_trad'],
  ['March', 'Hem', 'spot', 'ev_hem', 'Spotlight · Afterwork'],
  ['March', 'Frederic Kielemoes', 'insp', 'ev_kiel'],
  ['March', 'Maison Forton', 'spot', 'evx_02'],
  ['April', 'Gavra', 'spot', 'ev_gavra'],
  ['April', 'Beal x Unilin Panels', 'otro', 'th_17', 'Networking'],
  ['May', 'Architect@Work', 'otro', 'aw_01', 'Material Exhibition'],
  ['June', 'Marie Douel', 'insp', 'ev_douel'],
  ['June', 'Matter in Practice', 'otro', 'neb_01', 'NEB Festival'],
  ['June', 'Unilin Panels', 'spot', 'th_18'],
  ['June', 'Estiluz', 'spot', 'th_21'],
  ['June', 'Noël &amp; Marquet', 'spot', 'th_19'],
  ['August', 'INTI House of Light', 'spot', 'ev_inti'],
  ['September', 'HIER', 'insp', 'ev_hier'],
  ['September', 'Knauf', 'spot', 'ev_knauf'],
  ['September', 'iGuzzini', 'spot', 'ev_igu'],
  ['September', 'Off the Grid', 'otro', 'otg_01', 'Brussels Design Week'],
  ['November', 'Rond Carré Studio', 'insp', 'ev_rond'],
  ['November', 'Porcelanosa', 'spot', 'ev_porce'],
  ['December', 'Coust Acoustics', 'spot', 'ev_coust'],
];
const TYPE = { spot: ['Spotlight', '#BDDDFF'], insp: ['Inspire', '#E06AD4'], labs: ['Labs', Y], otro: ['', ''] };

const B_MANOS = range('manos', 1, 22);
const B_COMU = range('comu', 1, 26);
const B_SP = ['sp_porce', 'sp_igu', 'sp_coust', 'sp_knauf', 'sp_mutina', ...range('sp', 1, 16)];
const B_NEB = range('neb', 1, 12);
const B_AW = range('aw', 1, 9);
const B_OTG = ['otg_05', 'otg_06', 'otg_07', 'otg_09', 'otg_10', 'otg_11', 'otg_12', 'otg_13', 'otg_14', 'otg_15', 'otg_16', 'otg_01'];
const B_ST = range('st', 1, 20);
const FACES = ['comu_24', 'comu_22', 'comu_09', 'comu_25'];
const B_TH = range('th', 1, 25);

/* ---------- utilidades de animación ---------- */
// vale true mientras un toque salta una pantalla hasta el final
let WARP = false;
function burst(frame, list, fps = 9, ms = 2500, from = 0) {
  // Ráfaga de fotos: se cargan todas antes y solo cambia cuál se ve (así no se atasca en iPhone)
  const imgs = [...frame.querySelectorAll('img')];
  if (imgs.length < 2) { imgs[0].src = IMG(list[from % list.length]); return () => {}; }
  const show = n => imgs.forEach((im, j) => im.classList.toggle('off', j !== n));
  if (RM || WARP) { show(from % imgs.length); return () => {}; }
  let i = -1, alive = true; const step = 1000 / fps, t0 = performance.now();
  const tick = () => {
    if (!alive) return;
    const k = Math.floor((performance.now() - t0) / step);
    if (k * step >= ms) return;
    const n = (from + k) % imgs.length;
    if (n !== i) { i = n; show(n); frame.style.transform = `scale(${0.97 + ((n * 37) % 7) / 100})`; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return () => { alive = false; };
}
const stack = list => list.map((n, i) => `<img class="${i ? 'off' : ''}" src="${IMG(n)}" alt="" draggable="false" decoding="async">`).join('');
function cycle(img, list, every, start = 0) {
  let i = start; img.src = IMG(list[i % list.length]);
  if (RM) return 0;
  // carga la siguiente imagen antes de mostrarla
  const ahead = () => { const nx = new Image(); nx.src = IMG(list[(i + 1) % list.length]); if (nx.decode) nx.decode().catch(() => {}); };
  ahead();
  return setInterval(() => { i++; img.src = IMG(list[i % list.length]); ahead(); }, every);
}
// radio que necesita un círculo centrado en x, y para cubrir toda la capa
const reach = (b, x, y) => Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y));
function count(el, to, ms = 800, fmt = n => n.toLocaleString('en-US')) {
  if (RM || WARP) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const f = () => { const p = Math.min(1, (performance.now() - t0) / ms); const e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(f); };
  f();
}
const PRELOADED = new Set();
function preload(list) { list.forEach(n => { if (PRELOADED.has(n)) return; PRELOADED.add(n); const i = new Image(); i.src = IMG(n); }); }
const PRE = { opening: [...B_MANOS.slice(0, 4), ...B_TH.slice(0, 4), 'ideas'], events: EVENTS.map(e => e[3]), spotlight: [...B_SP, 'sp_knauf', 'sp_porce', 'sp_igu'], aw: B_AW, otg: B_OTG };

/* ---------- pantallas ---------- */
// Cada pantalla tiene: html (lo que se ve), run (qué pasa y cuándo) y, si hace falta, tap (qué hace un toque)
const SCREENS = [];
const add = o => SCREENS.push(o);

// 1 · Portada
add({
  theme: '', name: 'cover',
  html: () => `
    <div class="stage">
      <div class="t tt center" data-k="tx" style="top:250px;font-size:44px;line-height:1.15">Look back ${ic(v('portada_circ'), '.62em', 'k1')}<br>at 2026</div>
      <div class="cue tt" data-k="cue" style="top:520px">${WIDE ? 'Click to start' : 'Tap to start'}</div>
      <div class="logo" data-k="lg" style="left:18px;top:640px;width:354px">${LOGO_W}</div>
    </div>
    <div class="layer bleed" data-k="bl" style="z-index:3">${vb('portada2')}</div>`,
  run(S) {
    const c = S.q('.k1'); const vd = c.querySelector('video'); vd.style.opacity = 0;
    const bv = S.q('[data-k=bl] video'); bv.loop = false; bv.pause(); bv.currentTime = 0; // empieza parado en el primer fotograma
    S.T(400, () => c.classList.add('on'));
    S.T(1500, () => { c.style.setProperty('--d', '1.6em'); vd.style.opacity = 1; });
  },
  tap(S) {
    if (S.expanded) return false; // segundo toque: pasa a la siguiente pantalla
    S.expanded = true; if (WIDE) S.q('[data-k=cue]').classList.add('gone');
    const c = S.q('.k1'); const vd = c.querySelector('video');
    if (!c.classList.contains('on')) { c.classList.add('on'); }
    c.style.setProperty('--d', '1.6em'); vd.style.opacity = 1;
    S.T(c.getBoundingClientRect().width < 40 ? 450 : 0, () => {
      const bl = S.q('[data-k=bl]'), r = c.getBoundingClientRect(), fr = bl.getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + r.height / 2;
      const bv = bl.querySelector('video');
      bl.style.transition = 'none'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`; bl.classList.add('on');
      bv.play().catch(() => {});
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bl.style.transition = 'clip-path 1s cubic-bezier(.65,0,.25,1)';
        bl.style.clipPath = `circle(${reach(fr, x, y)}px at ${x}px ${y}px)`;
      }));
      S.T(500, () => S.bar('w'));
      S.T(1100, () => { vd.dataset.hold = 1; vd.pause(); });
    });
    return true;
  },
});

// 2 · Apertura
add({
  theme: '', name: 'opening',
  html: () => `
    <div class="stage">
      <div class="t tt" data-k="big" style="top:110px;font-size:33px;line-height:2.05">
        ${W('This year, a building near the canal')} ${ic(v('canal'), '2.05em', 'c1 soft flat')}
        ${W('filled up with people')} ${ic(v('gente'), '2.05em', 'c2 soft flat')}<span class="w">,</span> ${W('materials')} ${ic(v('materiales'), '2.05em', 'c3 soft flat')}
        ${W('and ideas')} ${ic(im('ideas'), '2.05em', 'c4 soft flat')}<span class="w">.</span>
      </div>
    </div>`,
  run(S) {
    preload(B_MANOS.slice(0, 4)); preload(B_TH.slice(0, 4));
    const ws = S.qa('.w'); let t = 200;
    ws.forEach((w, i) => {
      if (i === 7) t += 260; // pausa tras "canal" para abrir el círculo
      if (i === 12 || i === 13 || i === 15) t += 220;
      S.T(t, () => w.classList.add('on')); t += 90;
    });
    S.T(880, () => S.q('.c1').classList.add('on'));
    S.T(1450, () => S.q('.c2').classList.add('on'));
    S.T(1750, () => S.q('.c3').classList.add('on'));
    S.T(2150, () => { const c = S.q('.c4'); c.classList.add('on'); miniBurst(S, c.querySelector('img'), B_TH.slice(0, 4), 'ideas'); });
  },
});
function miniBurst(S, img, list, last) {
  if (RM) return;
  list.forEach((n, i) => S.T(i * 125, () => { img.src = IMG(n); }));
  S.T(list.length * 125, () => { img.src = IMG(last); });
}

// 3 · Partners
add({
  theme: '', name: 'partners',
  html: () => `
    <div class="layer bleed" data-k="bl">${vb('manos1', 'drift')}</div>
    <div class="stage">
      <div class="burst" style="left:58px;top:150px;width:274px;height:380px">${stack(B_MANOS)}</div>
      <div class="frost" style="${circ(195, 290, 250)}"><div class="n">0</div><div class="u gone">brands</div></div>
      <div class="t wh rise" data-k="s1" style="top:470px;font-size:28px;line-height:1.12">share their materials with this community.</div>
      <div class="c" style="${circ(195, 175, 190)}">${v('manos6')}</div>
      <div class="t tt rise" data-k="s2" style="top:310px;font-size:26px;line-height:1.14">46 brands share their materials with this community.</div>
      <div class="t tt rise" data-k="s3" style="top:430px;font-size:46px;line-height:1.05"><span class="hl">Yours</span> could be one of them in 2027.</div>
    </div>`,
  run(S) {
    const b = S.q('.burst');
    S.T(150, () => { b.classList.add('on'); S.stop(burst(b, B_MANOS, 9, 2500)); });
    S.T(2700, () => {
      b.classList.add('hide'); S.q('[data-k=bl]').classList.add('on'); S.bar('w');
      const f = S.q('.frost'); f.classList.add('on'); S.T(250, () => count(f.querySelector('.n'), 46, 800));
    });
    S.T(3500, () => { S.q('.frost .u').classList.remove('gone'); S.q(WIDE ? '[data-k=s2]' : '[data-k=s1]').classList.add('on'); });
    S.T(6800, () => {
      S.q('[data-k=bl]').classList.remove('on'); S.bar('k');
      S.q('.frost').classList.add('hide'); S.q('[data-k=s1]').classList.add('hide');
      S.q('.c').classList.add('on'); S.q('[data-k=s2]').classList.add('on');
    });
    S.T(7300, () => S.q('[data-k=s3]').classList.add('on'));
  },
});

// 4 · Comunidad
add({
  theme: 'dark', name: 'community',
  html: () => `
    <div class="stage">
      <div class="burst" style="left:58px;top:150px;width:274px;height:380px">${stack(B_COMU)}</div>
      <div class="c" data-k="c" style="${circ(195, 175, 200)}">${v('visita')}</div>
      <div class="t tt wh rise" data-k="n1" style="top:315px;font-size:96px;line-height:1">0</div>
      <div class="t tt wh rise" data-k="u1" style="top:420px;font-size:30px">unique visitors<br>this year.</div>
      <div class="t tt wh rise" data-k="a2" style="top:110px;font-size:30px;line-height:1.15">And a community that keeps growing:</div>
      <div class="t tt wh rise" data-k="n2" style="top:215px;font-size:120px;line-height:1">0</div>
      <div class="t tt wh rise" data-k="u2" style="top:345px;font-size:30px">members.</div>
      ${FACES.map((n, i) => `<div class="c f${i}" style="${circ(66 + i * 86, 470, 78)}">${im(n, 'drift')}</div>`).join('')}
    </div>`,
  run(S) {
    const b = S.q('.burst');
    S.T(150, () => { b.classList.add('on'); S.stop(burst(b, B_COMU, 9, 2500)); });
    S.T(2700, () => {
      b.classList.add('hide'); const c = S.q('[data-k=c]'); const cv = c.querySelector('video'); cv.currentTime = 0; cv.play().catch(() => {}); c.classList.add('on');
      const n = S.q('[data-k=n1]'); n.classList.add('on'); count(n, 1500, 900, x => `${x.toLocaleString('en-US')}${x === 1500 ? '+' : ''}`);
      S.T(400, () => S.q('[data-k=u1]').classList.add('on'));
    });
    S.T(6300, () => {
      ['c', 'n1', 'u1'].forEach(k => S.q(`[data-k=${k}]`).classList.add('hide'));
      S.q('[data-k=a2]').classList.add('on');
      S.T(300, () => { const n = S.q('[data-k=n2]'); n.classList.add('on'); count(n, 150, 800); });
      S.T(700, () => S.q('[data-k=u2]').classList.add('on'));
      FACES.forEach((x, i) => S.T(1100 + i * 220, () => S.q(`.f${i}`).classList.add('on')));
    });
  },
});

// 5 · Préstamos
add({
  theme: '', name: 'loans',
  html: () => `
    <div class="stage">
      <div class="t tt" data-k="txt" style="top:170px;font-size:38px;line-height:1.5">
        ${W('This year, we recorded')} <span class="w"><span class="hl">hundreds</span></span> ${W('of borrowings')} ${ic(v('caja'), '1.5em', 'c1 soft flat')}
        ${W('and')} <span class="w"><span class="hl">thousands</span></span> ${W('of sample consultations.')}
      </div>
    </div>
    <div class="layer bleed" data-k="bl" style="z-index:3">
      <div class="layer bleed on" data-k="v0">${vb('manos2', 'drift')}</div>
      <div class="layer bleed" data-k="v1">${vb('manos3', 'drift')}</div>
      <div class="layer bleed" data-k="v2">${vb('manos4', 'drift')}</div>
    </div>`,
  run(S) {
    const ws = S.qa('.w'); const c = S.q('.c1');
    ws.slice(0, 7).forEach((w, i) => S.T(100 + i * 110, () => w.classList.add('on')));
    S.T(950, () => c.classList.add('on'));
    S.T(2300, () => { // el círculo crece hasta ocupar toda la pantalla
      const r = c.getBoundingClientRect(), fr = S.q('[data-k=bl]').getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + r.height / 2;
      const bl = S.q('[data-k=bl]');
      bl.style.transition = 'none'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`; bl.classList.add('on');
      requestAnimationFrame(() => requestAnimationFrame(() => { bl.style.transition = 'clip-path .7s cubic-bezier(.65,0,.25,1)'; bl.style.clipPath = `circle(${reach(fr, x, y)}px at ${x}px ${y}px)`; }));
      S.T(350, () => S.bar('w'));
      for (let i = 1; i < 3; i++) S.T(i * 900, () => { S.q(`[data-k=v${i - 1}]`).classList.remove('on'); S.q(`[data-k=v${i}]`).classList.add('on'); });
      S.T(2700, () => { // vuelve a ser un círculo
        if (!WIDE) { // en horizontal el vídeo se queda a la derecha del texto
          bl.style.transition = 'clip-path .6s cubic-bezier(.65,0,.25,1)'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`;
          S.T(600, () => { bl.classList.remove('on'); S.bar('k'); });
        }
        ws.slice(7).forEach((w, i) => S.T(800 + i * 130, () => w.classList.add('on')));
      });
    });
  },
});

// 6-7 · Eventos
add({
  theme: 'dark', name: 'events',
  html: () => `
    <div class="stage">
      <div class="t tt wh center lab" data-k="lab" style="top:350px;font-size:15px">Events</div>
      <div class="c stk" data-k="ph" style="${circ(195, 140, 180)};background:#fff">${stack(EVENTS.map(e => e[3]))}</div>
      <div class="t wh hide" data-k="mo" style="top:285px;font-size:44px;line-height:1.1">In January</div>
      <div class="t wh hide" data-k="nm" style="top:365px;font-size:38px;line-height:1.12"></div>
      <div class="t wh hide lab" data-k="ty" style="top:490px"></div>
      <div data-k="col"></div>
      <div class="t tt wh rise" data-k="fin" style="top:290px;left:28px;right:28px;font-size:32px;line-height:1.16">We hosted 25 events.</div>
    </div>`,
  run(S) {
    preload(EVENTS.map(e => e[3]));
    S.T(1500, () => {
      S.q('[data-k=lab]').classList.add('hide'); S.q('[data-k=ph]').classList.add('on');
      ['mo', 'nm', 'ty'].forEach(k => S.q(`[data-k=${k}]`).classList.remove('hide'));
      let t = 0;
      EVENTS.forEach((e, i) => {
        const slow = i >= EVENTS.length - 2;
        S.T(t, () => {
          S.q('[data-k=mo]').textContent = `In ${e[0]}`;
          S.qa('[data-k=ph] img').forEach((im, j) => im.classList.toggle('off', j !== i));
          const [tn, col] = TYPE[e[2]];
          S.q('[data-k=nm]').innerHTML = `<span class="dot ${col ? '' : 'o'}" style="${col ? `background:${col}` : ''}"></span>${e[1]}`;
          S.q('[data-k=ty]').textContent = e[4] || tn;
        });
        t += RM ? 120 : (slow ? 650 : 380);
      });
      S.T(t + 300, () => explode(S));
    });
  },
});
function explode(S) {
  ['mo', 'nm', 'ty', 'ph'].forEach(k => S.q(`[data-k=${k}]`).classList.add('hide'));
  const spots = WIDE ? [[60, 60, 240, 170, 'ev_mutina'], [330, 40, 170, 200, 'ev_inti'], [540, 60, 200, 140, 'ev_igu'], [780, 40, 170, 200, 'ev_hem'], [990, 70, 230, 160, 'ev_gavra'],
    [60, 480, 220, 190, 'ev_knauf'], [320, 500, 170, 180, 'ev_hier'], [530, 520, 220, 150, 'ev_porce'], [790, 490, 170, 190, 'ev_trad'], [1000, 490, 220, 180, 'ev_douel']]
    : [[18, 50, 120, 160, 'ev_mutina'], [252, 40, 115, 150, 'ev_inti'], [150, 30, 85, 70, 'ev_igu'], [150, 130, 70, 95, 'ev_hem'],
    [292, 200, 80, 60, 'ev_gavra'], [16, 470, 140, 100, 'ev_knauf'], [238, 470, 135, 175, 'ev_hier'], [160, 560, 80, 105, 'ev_porce'], [30, 590, 90, 110, 'ev_trad'], [175, 470, 55, 70, 'ev_douel']];
  const box = S.q('[data-k=col]');
  spots.forEach(([x, y, w, h, n], i) => {
    const d = document.createElement('div'); d.className = 'col';
    Object.assign(d.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`,
      transform: `translate(${(WIDE ? 640 : 195) - x - w / 2}px,${360 - y - h / 2}px) scale(.05)` });
    d.innerHTML = im(n); box.appendChild(d);
    S.T(20 + i * 25, () => { d.style.transform = 'none'; });
    if (!RM) S.T(500, () => { d.style.transition = 'transform 9s linear'; d.style.transform = `translate(${(x + w / 2 - (WIDE ? 640 : 195)) * 0.06}px,${(y + h / 2 - 360) * 0.06}px)`; });
  });
  S.T(450, () => S.q('[data-k=fin]').classList.add('on'));
}

// 8 · Spotlight
add({
  theme: 'blue', name: 'spotlight',
  html: () => `
    <div class="layer"><div class="strips hide">${'<div><img alt=""></div>'.repeat(3)}</div></div>
    <div class="stage">
      <div class="t tt center lab" data-k="lab" style="top:350px;font-size:15px">Spotlight Session</div>
      <div class="c" style="${circ(270, 175, 170)}"><img alt=""></div>
      <div class="t tt rise" data-k="n" style="top:300px;font-size:120px;line-height:1">0</div>
      <div class="t tt rise" data-k="s" style="top:430px;font-size:28px;line-height:1.15">brands stepped into our Spotlight Sessions to share what’s new in their materials.</div>
    </div>`,
  run(S) {
    preload(B_SP);
    S.T(1500, () => {
      S.q('[data-k=lab]').classList.add('hide'); const st = S.q('.strips'); st.classList.remove('hide'); S.bar('w');
      const imgs = st.querySelectorAll('img');
      [[700, B_SP.slice(0, 7)], [1100, B_SP.slice(7, 14)], [900, B_SP.slice(14)]].forEach(([ms, l], i) => S.int(cycle(imgs[i], l, ms)));
    });
    S.T(4000, () => S.q('.strips').classList.add('collapse'));
    S.T(4450, () => {
      S.q('.strips').classList.add('hide'); S.bar('k');
      const c = S.q('.c'); c.classList.add('on'); S.int(cycle(c.querySelector('img'), ['sp_knauf', 'sp_porce', 'sp_igu'], 1000));
    });
    S.T(WIDE ? 1700 : 4450, () => {
      const n = S.q('[data-k=n]'); n.classList.add('on'); count(n, 15, 700);
      S.T(350, () => S.q('[data-k=s]').classList.add('on'));
    });
  },
});

// 9 · Inspire
const SPEAKERS = [['in_kiel', 'Frederic Kielemoes', 1], ['in_douel', 'Marie Douel', 1], ['in_hier2', 'HIER · For the Love of Metal', 1], ['in_rond', 'Rond Carré Studio', 1]];
const SPK_MS = 1600; // tiempo que se ve cada ponente
const INS_B2 = 4500; // momento en que termina la frase "4 artists and designers"
add({
  theme: 'mag', name: 'inspire',
  html: () => `
    <div class="layer bleed" data-k="bl">
      ${SPEAKERS.map((s, i) => `<div class="layer bleed" data-k="f${i}">${s[2] ? vb(s[0], 'drift') : im(s[0], 'm drift')}</div>`).join('')}
      <div class="t wh" data-k="cap" style="left:22px;bottom:34px;font-size:18px"></div>
    </div>
    <div class="stage">
      <div class="t tt center lab" data-k="lab" style="top:350px;font-size:15px">Inspire Lecture</div>
      <div class="t tt hide" data-k="a" style="top:230px;font-size:44px;line-height:1.25">4 ${SPEAKERS.map((s, i) => ic(s[2] ? v(s[0], 'bw') : im(s[0], 'bw'), '1.45em', `a${i}`)).join('')}<br>artists and designers</div>
      <div class="t tt hide" data-k="b" style="top:150px;font-size:34px;line-height:1.2">4 ${SPEAKERS.map((s, i) => ic('', '1.6em', `b${i} on`)).join('')}<br>${W('artists and designers showed us other ways of looking at space in our Inspire Lectures.')}</div>
    </div>`,
  run(S) {
    S.T(1500, () => {
      S.q('[data-k=lab]').classList.add('hide'); S.q('[data-k=a]').classList.remove('hide');
      SPEAKERS.forEach((s, i) => S.T(i * 150, () => S.q(`.a${i}`).classList.add('on')));
    });
    S.T(INS_B2, () => {
      const bl = S.q('[data-k=bl]'); bl.classList.add('on'); S.bar('w'); if (!WIDE) S.q('[data-k=a]').classList.add('gone');
      SPEAKERS.forEach((s, i) => S.T(i * SPK_MS, () => {
        SPEAKERS.forEach((x, j) => S.q(`[data-k=f${j}]`).classList.toggle('on', i === j));
        const fv = S.q(`[data-k=f${i}] video`); if (fv) { fv.currentTime = 0; fv.play().catch(() => {}); }
        S.q('[data-k=cap]').textContent = s[1];
      }));
    });
    S.T(INS_B2 + SPEAKERS.length * SPK_MS, () => {
      S.q('[data-k=bl]').classList.remove('on'); S.bar('k');
      S.q('[data-k=a]').classList.add('hide'); const b = S.q('[data-k=b]'); b.classList.remove('hide');
      // los mismos clips pasan a los círculos de la frase completa
      SPEAKERS.forEach((s, i) => { const m = S.q(`.a${i}`).firstElementChild; if (m) S.q(`.b${i}`).appendChild(m); });
      b.querySelectorAll('.w').forEach((w, i) => S.T(i * 70, () => w.classList.add('on')));
      S.el.querySelectorAll('video').forEach(x => x.play().catch(() => {}));
    });
  },
});

// 10 · Architect@Work
add({
  theme: '', name: 'aw',
  html: () => `
    <div class="layer bleed on" data-k="v1">${vb('aw1', 'drift')}</div>
    <div class="layer"><div class="strips hide">${'<div><img alt=""></div>'.repeat(3)}</div></div>
    <div class="layer bleed" data-k="v2">${im('aw_02', 'drift')}</div>
    <div class="stage">
      <div class="burst" data-k="v3" style="left:80px;top:156px;width:230px;height:409px">${v('aw4')}</div>
      <div class="c" style="${circ(105, 160, 150)}">${im('aw_08', 'drift')}</div>
      <div class="t tt rise" data-k="s" style="top:270px;font-size:30px;line-height:1.18">In May, we took the library to <span class="hl">Architect@Work</span> and built a Material Exhibition at Tour &amp; Taxis.</div>
    </div>`,
  run(S) {
    S.bar('w'); preload(B_AW);
    if (WIDE) S.T(300, () => S.q('[data-k=s]').classList.add('on'));
    S.T(1600, () => {
      S.q('[data-k=v1]').classList.remove('on');
      const st = S.q('.strips'); st.classList.remove('hide'); const imgs = st.querySelectorAll('img');
      [[800, ['aw_01', 'aw_04', 'aw_07']], [1100, ['aw_02', 'aw_05', 'aw_09']], [950, ['aw_06', 'aw_03', 'aw_08']]].forEach(([ms, l], i) => S.int(cycle(imgs[i], l, ms)));
    });
    const v3 = S.q('[data-k=v3] video'); v3.loop = false; v3.pause();
    S.T(4300, () => {
      S.q('.strips').classList.add('hide'); S.q('[data-k=v2]').classList.add('on');
      v3.currentTime = 0; v3.play().catch(() => {}); S.q('[data-k=v3]').classList.add('on');
    });
    S.T(8400, () => { S.q('[data-k=v2]').classList.remove('on'); S.q('[data-k=v3]').classList.remove('on'); S.bar('k'); S.q('.c').classList.add('on'); S.q('[data-k=s]').classList.add('on'); });
  },
});

// 11 · NEB Festival
add({
  theme: '', name: 'neb',
  html: () => `
    <div class="stage">
      <div class="c on" data-k="c1" style="${circ(105, 150, 150)}">${im('neb_01', 'drift')}</div>
      <div class="t tt" data-k="h" style="top:260px;font-size:44px;transition:top .5s cubic-bezier(.2,.8,.2,1),font-size .5s cubic-bezier(.2,.8,.2,1)">In June,</div>
      <div class="burst" style="left:58px;top:140px;width:274px;height:380px">${stack(B_NEB)}</div>
      <div class="c" data-k="c2" style="${circ(270, 150, 170)}">${v('neb')}</div>
      <div class="t tt rise" data-k="s" style="top:270px;font-size:32px;line-height:1.18">In June, <span class="hl">Matter in Practice</span> brought the New European Bauhaus Festival to our space.</div>
    </div>`,
  run(S) {
    S.T(1000, () => {
      S.q('[data-k=c1]').classList.remove('on'); const h = S.q('[data-k=h]'); h.style.top = '70px'; h.style.fontSize = '22px';
      const b = S.q('.burst'); b.classList.add('on'); S.stop(burst(b, B_NEB, 9, 2500));
    });
    S.T(3500, () => { S.q('.burst').classList.add('hide'); S.q('[data-k=h]').classList.add('hide'); S.q('[data-k=c2]').classList.add('on'); S.q('[data-k=s]').classList.add('on'); });
  },
});

// 12 · Off the Grid
add({
  theme: '', name: 'otg',
  html: () => `
    <div class="layer bleed on" data-k="v1">${im('otg_04', 'm drift')}</div>
    <div class="layer"><div class="strips hide">${'<div><img alt=""></div>'.repeat(3)}</div></div>
    <div class="stage">
      <div class="t wh rise on" data-k="f1" style="top:610px;font-size:22px">For Brussels Design Week,</div>
      <div class="c" style="${circ(160, 250, 240)}">${im('people', 'drift')}</div>
      <div class="frost" style="${circ(240, 330, 200)}"><div class="n" style="font-size:64px">0</div></div>
      <div class="t wh rise" data-k="s" style="top:480px;font-size:30px;line-height:1.18">For Brussels Design Week, Off the Grid welcomed 191 visitors in four days.</div>
    </div>`,
  run(S) {
    S.bar('w'); preload(B_OTG);
    S.T(2600, () => {
      S.q('[data-k=v1]').classList.remove('on'); if (!WIDE) S.q('[data-k=f1]').classList.add('hide');
      const st = S.q('.strips'); st.classList.remove('hide'); const imgs = st.querySelectorAll('img');
      // tres grupos de fotos distintas entre sí
      [[800, ['otg_05', 'otg_12', 'otg_14']], [1050, ['otg_06', 'otg_09', 'otg_16']], [900, ['otg_07', 'otg_10', 'otg_01']]].forEach(([ms, l], i) => S.int(cycle(imgs[i], l, ms)));
    });
    S.T(5300, () => {
      S.q('.strips').classList.add('hide'); S.dark(true);
      S.q('.c').classList.add('on'); const f = S.q('.frost'); f.classList.add('on'); S.T(250, () => count(f.querySelector('.n'), 191, 800));
    });
    S.T(WIDE ? 5300 : 6200, () => { S.q('[data-k=f1]').classList.add('hide'); S.q('[data-k=s]').classList.add('on'); });
  },
});

// 13 · Aniversario
add({
  theme: '', name: 'anniversary',
  html: () => `
    <div class="layer bleed" data-k="bl" style="transition:clip-path .7s cubic-bezier(.5,0,.2,1)">${vb('go_open', 'drift')}</div>
    <div class="stage">
      <div class="c" style="${circ(195, 190, 240)}">${v('espacio')}</div>
      <div class="t tt" data-k="txt" style="top:350px;font-size:46px;line-height:1.08">
        ${W('In September,')} ${ic('', '.6em', 'c1')} <span data-k="rest">${W('we celebrated our')} <span class="w"><span class="hl">first year</span>.</span></span>
      </div>
    </div>`,
  run(S) {
    const ws = S.qa('.w');
    ws.slice(0, 2).forEach((w, i) => S.T(150 + i * 130, () => w.classList.add('on')));
    S.T(550, () => S.q('.c1').classList.add('on'));
    S.T(1500, () => {
      // el círculo crece hasta ocupar toda la pantalla
      const r = S.q('.c1').getBoundingClientRect(), fr = S.q('[data-k=bl]').getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + r.height / 2;
      const bl = S.q('[data-k=bl]'); bl.style.transition = 'none'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`;
      bl.classList.add('on'); S.q(WIDE ? '.c1' : '[data-k=txt]').classList.add('gone');
      requestAnimationFrame(() => requestAnimationFrame(() => { bl.style.transition = 'clip-path .6s cubic-bezier(.5,0,.2,1)'; bl.style.clipPath = `circle(${reach(fr, x, y)}px at ${x}px ${y}px)`; }));
      S.bar('w');
    });
    S.T(4300, () => {
      S.q('[data-k=bl]').classList.remove('on'); S.bar('k');
      S.q('.c1').classList.add('hide'); S.q('[data-k=txt]').classList.remove('gone'); S.q('.c').classList.add('on');
      ws.slice(2).forEach((w, i) => S.T(200 + i * 140, () => w.classList.add('on')));
    });
  },
});

// 14 · Estudiantes
add({
  theme: '', name: 'students',
  html: () => `
    <div class="stage">
      <div class="burst" style="left:58px;top:140px;width:274px;height:380px">${stack(B_ST)}</div>
      <div class="c" style="${circ(195, 185, 220)}">${v('estudiantes')}</div>
      <div class="t tt rise" data-k="n" style="top:320px;font-size:120px;line-height:1"><span class="hl">0</span></div>
      <div class="t tt rise" data-k="s" style="top:450px;font-size:30px;line-height:1.18">students from 15 schools got their hands on real materials.</div>
    </div>`,
  run(S) {
    const b = S.q('.burst');
    S.T(150, () => { b.classList.add('on'); S.stop(burst(b, B_ST, 9, 2300)); });
    S.T(2500, () => {
      b.classList.add('hide'); S.q('.c').classList.add('on');
      const n = S.q('[data-k=n]'); n.classList.add('on'); count(n.firstElementChild, 286, 800);
    });
    S.T(3300, () => S.q('[data-k=s]').classList.add('on'));
  },
});

// 15 · Presentación del dashboard: fondo negro para separarlo de los eventos
add({
  theme: 'dark', name: 'dashintro',
  html: () => `
    <div class="layer bleed" data-k="bl">${vb('elige')}</div>
    <div class="stage">
      <div class="c" style="${circ(195, 190, 240)}">${v('catalogo')}</div>
      <div class="t tt wh" data-k="a" style="top:350px;font-size:46px;line-height:1.08">${W('This year, we launched our dashboard.')}</div>
      <div class="t tt wh" data-k="b" style="top:430px;font-size:62px;line-height:1.1">${W('See what architects choose.')}</div>
    </div>`,
  run(S) {
    const c = S.q('.c'), bl = S.q('[data-k=bl]');
    const words = (k, t0, step) => S.qa(`[data-k=${k}] .w`).forEach((w, i) => S.T(t0 + i * step, () => w.classList.add('on')));
    S.T(300, () => { const vd = c.querySelector('video'); vd.currentTime = 0; vd.play().catch(() => {}); c.classList.add('on'); });
    words('a', 500, 90);
    S.T(3900, () => { // el círculo crece y el catálogo da paso a las manos
      const r = c.getBoundingClientRect(), fr = bl.getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + r.height / 2;
      const bv = bl.querySelector('video'); bv.currentTime = 0; bv.play().catch(() => {});
      S.q('[data-k=a]').classList.add('hide'); c.classList.add('hide');
      bl.style.transition = 'none'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`; bl.classList.add('on');
      requestAnimationFrame(() => requestAnimationFrame(() => { bl.style.transition = 'clip-path .8s cubic-bezier(.65,0,.25,1)'; bl.style.clipPath = `circle(${reach(fr, x, y)}px at ${x}px ${y}px)`; }));
      words('b', 550, 160);
    });
  },
});

// 16 · Dashboard para partners (1): el gesto. Una persona coge una muestra y la marca lo ve
const STEPS = [['They scan it,', 'Scanned'], ['save it,', 'Saved'], ['borrow it.', 'Borrowed']];
add({
  theme: '', name: 'sample',
  html: () => `
    <div class="layer bleed" data-k="bl" style="z-index:3">${vb('coge')}</div>
    <div class="stage">
      <div class="t tt" data-k="a" style="top:210px;font-size:46px;line-height:1.32">${W('An architect picks up')} ${ic(v('coge', 'low'), '1.3em', 'c1 soft flat')} ${W('your sample.')}</div>
      <div class="c" data-k="c" style="${circ(195, 190, 240)}">
        <div class="step on" data-k="p0">${v('escanea')}</div>
        <div class="step" data-k="p1">${im('wood')}<svg class="heart" viewBox="0 0 24 24"><path d="M12 20.5C5 15.6 2.5 12.3 2.5 8.7 2.5 6 4.6 4 7.1 4c1.9 0 3.7 1 4.9 2.9C13.200 5 15 4 16.900 4c2.500 0 4.600 2 4.600 4.700 0 3.600-2.500 6.900-9.500 11.800z"/></svg></div>
        <div class="step" data-k="p2">${v('caja')}</div>
      </div>
      ${STEPS.map((s, i) => `<div class="t tt rise" data-k="s${i}" style="top:${350 + i * 54}px;font-size:44px;line-height:1.1">${s[0]}</div>`).join('')}
      <div data-k="rep" class="hide">
        <div class="t tt rise" data-k="see" style="top:170px;font-size:76px;line-height:1.02">And <span class="hl">you</span><br>see it.</div>
        ${STEPS.map((s, i) => `<div class="t row rise" data-k="r${i}" style="top:${400 + i * 56}px"><span>${s[1]}</span><span>+1</span></div>`).join('')}
      </div>
    </div>`,
  run(S) {
    const ws = S.qa('[data-k=a] .w'), c1 = S.q('.c1'), bl = S.q('[data-k=bl]');
    ws.forEach((w, i) => S.T(100 + i * 110 + (i > 3 ? 250 : 0), () => w.classList.add('on')));
    S.T(560, () => c1.classList.add('on'));
    S.T(3300, () => { // el círculo crece hasta ocupar toda la pantalla
      const r = c1.getBoundingClientRect(), fr = S.q('[data-k=bl]').getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + r.height / 2;
      const bv = bl.querySelector('video'); bv.currentTime = 0; bv.play().catch(() => {});
      bl.style.transition = 'none'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`; bl.classList.add('on');
      requestAnimationFrame(() => requestAnimationFrame(() => { bl.style.transition = 'clip-path .7s cubic-bezier(.65,0,.25,1)'; bl.style.clipPath = `circle(${reach(fr, x, y)}px at ${x}px ${y}px)`; }));
      S.T(350, () => S.bar('w'));
    });
    S.T(5700, () => {
      bl.classList.remove('on'); S.bar('k'); S.q('[data-k=a]').classList.add('hide');
      const sv = S.q('[data-k=p0] video'); sv.currentTime = 0; sv.play().catch(() => {});
      S.q('[data-k=c]').classList.add('on');
    });
    // cada gesto cambia lo que se ve en el círculo y añade su línea
    STEPS.forEach((s, i) => S.T(5900 + i * 1400, () => {
      STEPS.forEach((x, j) => S.q(`[data-k=p${j}]`).classList.toggle('on', i === j));
      S.q(`[data-k=s${i}]`).classList.add('on');
      if (i === 1) S.T(350, () => S.q('.heart').classList.add('on'));
    }));
    S.T(10400, () => {
      S.q('[data-k=c]').classList.add('hide'); STEPS.forEach((s, i) => S.q(`[data-k=s${i}]`).classList.add('hide'));
      S.q('[data-k=rep]').classList.remove('hide');
      S.T(50, () => S.q('[data-k=see]').classList.add('on'));
      STEPS.forEach((s, i) => S.T(450 + i * 180, () => S.q(`[data-k=r${i}]`).classList.add('on')));
    });
  },
});

// 17 · Dashboard para partners (2): el informe. Todos los datos son de ejemplo
const MATS = [['Oak plank', 22, 12, 4], ['Wool felt', 17, 9, 3], ['Terrazzo', 14, 6, 3], ['Cork tile', 11, 5, 1]]; // nombre, aperturas, escaneos, guardados
// 17 personas: cada número es una de ellas y aparece una vez por profesión y otra por región
const PROF = [['Architect', [0, 1, 2, 3, 4, 5, 6]], ['Interior architect', [7, 8, 9, 10, 11]], ['Designer', [12, 13, 14]], ['Contractor', [15]], ['Student', [16]]];
const REGI = [['Brussels', [7, 0, 1, 2, 8, 3, 12, 9, 4]], ['Flanders', [5, 10, 13, 6, 16]], ['Wallonia', [11, 14]], ['International', [15]]];
const LEAD = 7; // la persona que se convierte en contacto
const rowY = i => (WIDE ? 230 + i * 64 : 330 + i * 52);
add({
  theme: '', name: 'report',
  html: () => {
    const groups = (g, k) => `<div data-k="${k}">${g.map(([n, l], i) => `<div class="t row sm rise" style="top:${rowY(i)}px;font-size:16px"><span>${n}</span></div>`).join('')}</div>`;
    return `
    <div class="stage">
      <div data-k="b1">
        <div class="t tt rise" data-k="h1" style="top:110px;font-size:60px;line-height:1.06"><span class="hl">What</span> they choose.</div>
        <div class="t row head rise" style="top:290px"><span>Your materials</span><i>Opens</i><i>Scans</i><i>Saved</i></div>
        ${MATS.map((m, i) => `<div class="t row sm rise" style="top:${rowY(i)}px"><span>${m[0]}</span>${[1, 2, 3].map(j => `<i data-n="${m[j]}">0</i>`).join('')}</div>`).join('')}
      </div>
      <div data-k="b2" class="hide">
        <div class="t tt rise" data-k="h2" style="top:110px;font-size:60px;line-height:1.06"><span class="hl">Who</span> they are.</div>
        <div class="t lab" data-k="by" style="top:296px">By profession</div>
        ${groups(PROF, 'gp')}${groups(REGI, 'gr')}
      </div>
      <div data-k="dots" class="hide">${Array.from({ length: 17 }, (_, i) => `<div class="dt" data-k="d${i}"></div>`).join('')}</div>
      <div data-k="b3" class="hide">
        <div class="t tt rise" data-k="h3" style="top:100px;font-size:60px;line-height:1.06">Who to <span class="hl">contact</span>.</div>
        <div class="t rise" data-k="ini" style="left:24px;right:auto;width:110px;top:281px;text-align:center;font-size:38px;line-height:1">ÉM</div>
        <div class="t rise" data-k="nm" style="left:152px;top:264px;font-size:28px;line-height:1.1">Élise Martens</div>
        <div class="t rise" data-k="pr" style="left:152px;top:302px;font-size:16px;line-height:1.3">Interior architect<br>Hospitality, Brussels</div>
        <div class="t row sm rise r0" style="top:396px"><span>Oak plank</span><span>Saved, borrowed</span></div>
        <div class="t row sm rise r1" style="top:448px"><span>Terrazzo</span><span>Saved</span></div>
        <div class="t rise" data-k="ok" style="top:516px;font-size:18px;line-height:1.3">Shared with their consent.</div>
      </div>
      <div class="t" data-k="ex" style="top:640px;font-size:13px">Example data</div>
      <div class="c" style="${circ(195, 190, 240)}">${v('manos3')}</div>
      <div class="t tt rise" data-k="fin" style="top:350px;font-size:64px;line-height:1.06">Your report, <span class="hl">every month</span>.</div>
    </div>`;
  },
  run(S) {
    const K = k => S.q(`[data-k=${k}]`);
    const rows = (k, t0 = 0) => S.qa(`[data-k=${k}] .row`).forEach((r, i) => S.T(t0 + i * 130, () => r.classList.add('on')));
    // coloca cada círculo en la fila de su grupo
    const place = g => g.forEach(([, l], i) => l.forEach((id, j) => Object.assign(K(`d${id}`).style, { left: `${WIDE ? 930 + j * 30 : 178 + j * 21}px`, top: `${rowY(i) + (WIDE ? 15 : 10)}px` })));
    S.T(100, () => K('h1').classList.add('on'));
    rows('b1', 300);
    S.T(500, () => S.qa('[data-k=b1] i[data-n]').forEach(n => count(n, +n.dataset.n, 900)));
    S.T(4200, () => {
      K('b1').classList.add('hide'); K('b2').classList.remove('hide'); K('dots').classList.remove('hide'); place(PROF);
      S.T(50, () => K('h2').classList.add('on'));
      rows('gp', 300);
      for (let i = 0; i < 17; i++) S.T(300 + i * 35, () => K(`d${i}`).classList.add('on'));
    });
    S.T(6900, () => { // las mismas personas se reordenan por región
      K('gp').classList.add('hide'); K('by').textContent = 'By region'; rows('gr', 100); place(REGI);
    });
    S.T(9300, () => { // una de ellas pasa a ser un contacto
      K('b2').classList.add('hide'); K('b3').classList.remove('hide');
      for (let i = 0; i < 17; i++) if (i !== LEAD) K(`d${i}`).classList.remove('on');
      const d = K(`d${LEAD}`); d.classList.add('lead'); Object.assign(d.style, WIDE ? { left: '700px', top: '130px' } : { left: '24px', top: '244px' });
      S.T(50, () => K('h3').classList.add('on'));
      ['ini', 'nm', 'pr'].forEach((k, i) => S.T(500 + i * 150, () => K(k).classList.add('on')));
      rows('b3', 800);
      S.T(1200, () => K('ok').classList.add('on'));
    });
    S.T(13600, () => {
      ['b3', 'dots', 'ex'].forEach(k => K(k).classList.add('hide'));
      S.q('.c').classList.add('on'); S.T(250, () => K('fin').classList.add('on'));
    });
  },
});

// 18 · Agradecimiento
add({
  theme: '', name: 'thanks',
  html: () => `
    <div class="stage">
      <div class="burst" style="left:58px;top:140px;width:274px;height:380px">${stack(B_TH)}</div>
      <div class="c" style="${circ(195, 190, 220)}">${v('estanteria_th')}<img alt="" style="position:absolute;inset:0;display:none"></div>
      <div class="t tt rise" data-k="s" style="top:350px;font-size:46px;line-height:1.08">Thank you for following <span class="hl">our 2026</span>.</div>
    </div>`,
  run(S) {
    const b = S.q('.burst');
    S.T(100, () => { b.classList.add('on'); S.stop(burst(b, B_TH, 9, 2000)); });
    S.T(2100, () => {
      b.classList.add('hide'); const c = S.q('.c'); const cv = c.querySelector('video'); cv.currentTime = 0; cv.play().catch(() => {}); c.classList.add('on');
      S.q('[data-k=s]').classList.add('on');
    });
    S.T(5500, () => {
      // el círculo pasa del vídeo de las estanterías a fotos de eventos
      const ci = S.q('.c img'); ci.src = IMG('ev_hier'); ci.style.display = 'block'; const cv2 = S.q('.c video'); cv2.dataset.hold = 1; cv2.pause();
      S.int(cycle(ci, ['ev_hier', 'ev_rond', 'ev_porce'], 1000));
    });
  },
});

// 19 · Cierre
add({
  theme: 'yel', name: 'close', last: true,
  html: () => `
    <div class="stage">
      <div class="t tt rise" data-k="m1" style="top:170px;font-size:72px;line-height:1.02">See you in 2027.</div>
      <a class="btn inv" data-k="visit" href="${VISIT_URL}" style="top:370px">Plan a visit</a>
      <div class="logo" data-k="lg" style="left:18px;top:520px;width:354px;transform:translateY(60px);opacity:0;transition:transform .9s cubic-bezier(.2,.8,.2,1),opacity .3s">${LOGO_FULL}</div>
    </div>`,
  run(S) {
    S.T(200, () => S.q('[data-k=m1]').classList.add('on'));
    S.T(800, () => S.q('[data-k=visit]').classList.add('on'));
    S.T(1200, () => { const lg = S.q('[data-k=lg]'); lg.style.transform = 'none'; lg.style.opacity = 1; });
  },
});

/* ---------- versión horizontal ---------- */
// Posiciones en un lienzo de 1280 x 720: texto a la izquierda (80 a 600) e imagen a la derecha (640 a 1280)
const L = (top, size, lh = 1.1) => `left:80px;right:auto;width:530px;top:${top}px;font-size:${size}px;line-height:${lh}`;
const BIG = circ(960, 360, 460);
const WIDE_POS = {
  cover: { '[data-k=tx]': `${L(170, 92, 1.12)};text-align:left`, '.k1': 'position:absolute;left:650px;top:-40px;--wd:460px', '[data-k=cue]': 'left:80px;right:auto;top:410px;font-size:24px;text-align:left', '[data-k=lg]': 'left:80px;top:570px;width:500px' },
  opening: { '[data-k=big]': 'left:80px;right:60px;top:115px;font-size:60px;line-height:2.05' },
  partners: { '.frost': circ(960, 360, 340), '[data-k=s1]': 'display:none', '.c': BIG, '[data-k=s2]': L(170, 44, 1.14), '[data-k=s3]': L(370, 72, 1.05) },
  community: { '[data-k=c]': BIG, '[data-k=n1]': L(200, 150, 1), '[data-k=u1]': L(390, 48), '[data-k=a2]': L(120, 44, 1.15), '[data-k=n2]': L(250, 190, 1), '[data-k=u2]': L(460, 48), '.f0': circ(840, 230, 220), '.f1': circ(1090, 230, 220), '.f2': circ(840, 490, 220), '.f3': circ(1090, 490, 220) },
  loans: { '[data-k=txt]': L(130, 50, 1.45) },
  events: { '[data-k=lab]': 'top:345px;font-size:22px', '[data-k=ph]': BIG, '[data-k=mo]': L(220, 76), '[data-k=nm]': L(330, 54, 1.12), '[data-k=ty]': `${L(480, 20)}`, '[data-k=fin]': 'left:80px;right:80px;top:300px;font-size:92px;text-align:center' },
  spotlight: { '[data-k=lab]': 'top:345px;font-size:22px', '.c': BIG, '[data-k=n]': L(140, 200, 1), '[data-k=s]': L(370, 42, 1.15) },
  inspire: { '[data-k=lab]': 'top:345px;font-size:22px', '[data-k=a]': L(260, 50, 1.3), '[data-k=b]': L(180, 50, 1.2), '[data-k=b] br': 'display:none', '.b0,.b1,.b2,.b3': 'position:absolute;--d:230px', '.b0': 'left:635px;top:-65px', '.b1': 'left:885px;top:-65px', '.b2': 'left:635px;top:185px', '.b3': 'left:885px;top:185px', '[data-k=cap]': 'font-size:26px;left:32px' },
  aw: { '[data-k=v3]': 'left:830px;top:130px;width:260px;height:460px', '.c': BIG, '[data-k=s]': L(200, 46, 1.16) },
  neb: { '[data-k=c1]': BIG, '[data-k=c2]': BIG, '[data-k=h]': L(315, 84), '[data-k=s]': L(190, 52, 1.16) },
  otg: { '[data-k=f1]': `${L(260, 68)};color:#000;text-shadow:none`, '.c': circ(920, 320, 420), '.frost': circ(1090, 510, 260), '.frost .n': 'font-size:88px', '[data-k=s]': L(210, 52, 1.16) },
  anniversary: { '.c': BIG, '[data-k=txt]': L(230, 70, 1.08) },
  students: { '.c': BIG, '[data-k=n]': L(150, 200, 1), '[data-k=s]': L(380, 46, 1.16) },
  dashintro: { '.c': BIG, '[data-k=a]': L(225, 72, 1.08), '[data-k=b]': L(210, 96, 1.06) },
  sample: { '[data-k=a]': L(220, 68, 1.32), '[data-k=c]': BIG, '[data-k=s0]': L(215, 80), '[data-k=s1]': L(310, 80), '[data-k=s2]': L(405, 80), '[data-k=see]': L(235, 118, 1.04),
    '.row': 'left:700px;right:80px;height:84px;font-size:44px', '[data-k=r0]': 'top:230px', '[data-k=r1]': 'top:314px', '[data-k=r2]': 'top:398px', '.heart': 'width:86px;height:86px' },
  report: { '[data-k=h1],[data-k=h2],[data-k=h3]': L(255, 96, 1.06), '.row': 'left:700px;right:80px', '.row.sm': 'height:58px;font-size:26px', '[data-k=b2] .row.sm': 'font-size:22px', '.row.head': 'top:180px;height:44px;font-size:18px', '.row i': 'width:88px',
    '[data-k=by]': 'left:700px;top:195px;font-size:16px', '.dt': 'width:26px;height:26px', '[data-k=ini]': 'left:700px;width:170px;top:188px;font-size:58px', '[data-k=nm]': 'left:900px;right:20px;top:165px;font-size:40px', '[data-k=pr]': 'left:900px;top:220px;font-size:24px',
    '[data-k=b3] .r0': 'top:350px', '[data-k=b3] .r1': 'top:414px', '[data-k=ok]': 'left:700px;top:500px;font-size:26px', '[data-k=ex]': 'left:700px;top:640px;font-size:17px', '.c': BIG, '[data-k=fin]': L(215, 92, 1.06) },
  thanks: { '.c': BIG, '[data-k=s]': L(235, 76, 1.08) },
  close: { '[data-k=m1]': L(180, 116, 1.02), '[data-k=visit]': 'left:80px;right:auto;width:440px;height:76px;top:470px;font-size:28px', '[data-k=lg]': 'left:700px;top:250px;width:500px' },
};

/* ---------- motor ---------- */
const frame = document.getElementById('frame');
const track = document.getElementById('track');
const bar = document.querySelector('#bar i');
const N = SCREENS.length;
let cur = 0, busy = false;

function fit() {
  const r = frame.getBoundingClientRect();
  frame.style.setProperty('--k', Math.min(r.width / (WIDE ? 1280 : 390), r.height / 720));
}
const setMode = () => { WIDE = wideMQ.matches; document.documentElement.classList.toggle('wide', WIDE); fit(); };
setMode(); addEventListener('resize', fit);
// al pasar de vertical a horizontal (o al revés) se vuelve a montar la pantalla actual
wideMQ.addEventListener('change', () => {
  setMode();
  SCREENS.forEach((s, i) => { if (Math.abs(i - cur) > 1) unrender(i); else render(i); });
  layout(0, false); enter(cur);
});

SCREENS.forEach((s, i) => {
  const el = document.createElement('section');
  el.className = `s ${s.theme}`; el.dataset.i = i; el.setAttribute('aria-label', `${i + 1} / ${N}`);
  track.appendChild(el); s.el = el; s.fresh = false;
});

function render(i) {
  const s = SCREENS[i]; if (!s) return;
  stopCtx(s);
  s.el.className = `s ${s.theme}`; s.el.style.removeProperty('--open');
  s.el.innerHTML = s.html(); s.fresh = true;
  if (WIDE) Object.entries(WIDE_POS[s.name] || {}).forEach(([sel, css]) => s.el.querySelectorAll(sel).forEach(x => { x.style.cssText += `;${css}`; })); s.barColor = s.theme === 'dark' ? 'w' : 'k';
  // las pantallas de al lado cargan sus vídeos antes de que llegues (en iPhone un vídeo parado no carga)
  s.el.querySelectorAll('video').forEach(vd => {
    const p = vd.play();
    if (p) p.then(() => { if (!vd.dataset.live) { vd.pause(); vd.currentTime = 0; } }).catch(() => {}); else vd.pause();
  });
  s.el.querySelectorAll('.burst img, .stk img').forEach(im => { if (im.decode) im.decode().catch(() => {}); });
}
function unrender(i) { const s = SCREENS[i]; if (!s) return; stopCtx(s); s.el.innerHTML = ''; s.fresh = false; }
function stopCtx(s) {
  if (!s.ctx) return;
  s.ctx.timers.forEach(clearTimeout); s.ctx.ints.forEach(clearInterval); s.ctx.stops.forEach(f => f()); s.ctx = null;
}
function ctx(s) {
  const c = {
    el: s.el, frame, timers: [], ints: [], stops: [], leaving: false,
    q: sel => s.el.querySelector(sel), qa: sel => [...s.el.querySelectorAll(sel)],
    // cada temporizador guarda su momento para poder saltar al final
    t0: performance.now(), pend: new Set(), warping: false, wq: [], vnow: 0, hz: 0,
    T(ms, fn) {
      ms = RM ? Math.min(ms, 30) : ms;
      if (c.warping) { c.wq.push({ at: c.vnow + ms, fn }); c.hz = Math.max(c.hz, c.vnow + ms); return; }
      const r = { at: performance.now() - c.t0 + ms, fn };
      r.id = setTimeout(() => { c.pend.delete(r); fn(); }, ms);
      c.pend.add(r); c.timers.push(r.id);
    },
    // salta al final de la pantalla; devuelve false si ya había terminado
    finish() {
      if (!c.pend.size) return false;
      const rq = window.requestAnimationFrame;
      c.warping = true; WARP = true; c.vnow = performance.now() - c.t0;
      c.wq = [...c.pend]; c.pend.forEach(r => clearTimeout(r.id)); c.pend.clear();
      c.hz = Math.max(...c.wq.map(r => r.at));
      // las animaciones de los círculos también se adelantan
      window.requestAnimationFrame = f => { c.wq.push({ at: c.vnow + 16, fn: f, raf: true }); return 0; };
      let n = 0;
      try {
        while (c.wq.length && n++ < 5000) {
          c.wq.sort((a, b) => a.at - b.at);
          const r = c.wq.shift(); c.vnow = r.at;
          if (r.raf && r.at > c.hz + 100) continue;
          try { r.fn(performance.now()); } catch (err) { console.error(err); }
        }
      } finally { window.requestAnimationFrame = rq; c.warping = false; WARP = false; c.wq = []; }
      return true;
    },
    int(id) { if (id) c.ints.push(id); }, stop(f) { c.stops.push(f); },
    bar(col, all) { if (WIDE && !all) return; s.barColor = col; if (SCREENS[cur] === s) paintBar(); },
    dark(on) { s.el.classList.toggle('dark', on); c.bar(on ? 'w' : 'k', true); },
    go,
  };
  return c;
}
function paintBar() {
  frame.classList.toggle('dark', SCREENS[cur].barColor === 'w');
  bar.style.width = `${(cur / (N - 1)) * 100}%`;
}
function setPos(i, y, anim) {
  const s = SCREENS[i]; if (!s) return;
  s.el.style.transition = anim ? 'transform .5s cubic-bezier(.2,.8,.2,1)' : 'none';
  s.el.style.transform = `translate3d(0,${y}px,0)`;
}
function layout(dy = 0, anim = false) {
  const H = frame.clientHeight;
  SCREENS.forEach((s, i) => {
    const near = Math.abs(i - cur) <= 1, was = s.el.classList.contains('vis');
    s.el.classList.toggle('vis', near);
    // una pantalla que acaba de quedar al lado se coloca sin animación, para que no cruce la vista
    if (near) setPos(i, (i - cur) * H + dy, anim && was);
  });
}
function enter(i) {
  const s = SCREENS[i];
  if (!s.fresh) render(i);
  s.fresh = false;
  s.ctx = ctx(s);
  s.el.style.setProperty('--open', 0);
  s.el.querySelectorAll('video').forEach(vd => { vd.dataset.live = 1; vd.currentTime = 0; vd.play().catch(() => {}); });
  paintBar();
  [i + 1, i + 2].forEach(j => { const n = SCREENS[j]; if (n && PRE[n.name]) preload(PRE[n.name]); });
  s.run(s.ctx);
}
function go(n) {
  if (n < 0 || n >= N || n === cur || busy) { layout(0, true); return; }
  busy = true;
  const prev = cur; const ps = SCREENS[prev];
  // el texto que sale separa sus letras y el que entra las junta
  ps.el.classList.add('opening'); ps.el.style.setProperty('--open', 1);
  if (!SCREENS[n].fresh && !SCREENS[n].el.innerHTML) render(n);
  const ns = SCREENS[n]; ns.el.classList.add('opening'); ns.el.style.setProperty('--open', 1);
  cur = n;
  [n - 1, n, n + 1].forEach(i => { if (i >= 0 && i < N && i !== prev && i !== n && !SCREENS[i].fresh) render(i); });
  layout(0, true);
  requestAnimationFrame(() => { ns.el.style.setProperty('--open', 0); });
  enter(n);
  setTimeout(() => {
    stopCtx(ps); ps.el.querySelectorAll('video').forEach(vd => { delete vd.dataset.live; vd.pause(); });
    SCREENS.forEach((s, i) => { if (Math.abs(i - cur) > 1 && s.el.innerHTML) unrender(i); });
    if (Math.abs(prev - cur) === 1) render(prev); // queda lista para volver
    layout(0, false);
    ps.el.classList.remove('opening'); ns.el.classList.remove('opening');
    busy = false;
  }, 520);
}
const next = () => go(cur + 1);
const prevS = () => go(cur - 1);

/* gestos */
let P = null;
frame.addEventListener('pointerdown', e => {
  // en modo ahorro de batería el iPhone no reproduce solo: el toque arranca los vídeos
  SCREENS[cur].el.querySelectorAll('video').forEach(vd => { if (vd.paused && vd.loop && !vd.dataset.hold && vd.dataset.live) vd.play().catch(() => {}); });
  if (busy) return;
  if (e.target.closest('a,.btn')) return;
  const s = SCREENS[cur];
  P = { x: e.clientX, y: e.clientY, t: performance.now(), axis: null, id: e.pointerId };
  frame.setPointerCapture(e.pointerId);
});
frame.addEventListener('pointermove', e => {
  if (!P || e.pointerId !== P.id) return;
  const dx = e.clientX - P.x, dy = e.clientY - P.y;
  if (!P.axis && Math.hypot(dx, dy) > 8) P.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
  const s = SCREENS[cur];
  if (P.axis !== 'y') return;
  let d = dy; if ((cur === 0 && d > 0) || (cur === N - 1 && d < 0)) d *= 0.25;
  const H = frame.clientHeight; layout(d, false);
  const o = Math.min(1, Math.abs(d) / (H * 0.5));
  s.el.style.setProperty('--open', o);
  const ni = d < 0 ? cur + 1 : cur - 1; if (SCREENS[ni]) SCREENS[ni].el.style.setProperty('--open', 1 - o);
});
const endP = e => {
  if (!P || e.pointerId !== P.id) return;
  const p = P; P = null;
  const dx = e.clientX - p.x, dy = e.clientY - p.y, dt = performance.now() - p.t;
  const s = SCREENS[cur];
  // toque en el tercio izquierdo: vuelve a la pantalla anterior, como en las stories
  if (!p.axis && dt < 400 && cur > 0) {
    const fr = frame.getBoundingClientRect();
    if (p.x - fr.left < fr.width * 0.3) { prevS(); return; }
  }
  const H = frame.clientHeight;
  if (!p.axis && dt < 400) { // toque
    if (s.tap && s.ctx && s.tap(s.ctx)) return;
    if (cur > 0 && s.ctx && s.ctx.finish()) return; // primer toque: salta al final de la pantalla
    if (!s.last) next();
    return;
  }
  if (p.axis === 'y') {
    const fast = Math.abs(dy) / dt > 0.5;
    s.el.classList.add('opening');
    if ((dy < -H * 0.18 || (fast && dy < -30)) && cur < N - 1) next();
    else if ((dy > H * 0.18 || (fast && dy > 30)) && cur > 0) prevS();
    else { layout(0, true); s.el.style.setProperty('--open', 0); setTimeout(() => s.el.classList.remove('opening'), 500); }
  }
};
frame.addEventListener('pointerup', endP);
frame.addEventListener('pointercancel', endP);

let wheelLock = 0;
addEventListener('wheel', e => {
  const now = performance.now(); if (now < wheelLock || Math.abs(e.deltaY) < 25) return;
  wheelLock = now + 800; e.deltaY > 0 ? (SCREENS[cur].last ? 0 : next()) : prevS();
}, { passive: true });
addEventListener('keydown', e => {
  // F: pantalla completa
  if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); return; }
  if (['ArrowDown', 'PageDown', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); const s = SCREENS[cur]; if (s.tap && s.ctx && s.tap(s.ctx)) return; if (!(cur > 0 && s.ctx && s.ctx.finish()) && !s.last) next(); }
  if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); prevS(); }
});

/* arranque */
render(0); render(1);
layout(0, false);
enter(0);
document.fonts && document.fonts.ready.then(fit);
})();
