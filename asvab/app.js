{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
// [código, nombre oficial, nombre en español, preguntas y minutos del CAT-ASVAB sin «tryout»]
const SOLO_AFQT = true; // false muestra las 10 secciones del ASVAB y el simulacro completo
const AFQT = ['AR', 'WK', 'PC', 'MK'];
const SEC = [
  ['GS', 'General Science', 'Ciencia general', 15, 12], ['AR', 'Arithmetic Reasoning', 'Problemas de aritmética', 15, 55],
  ['WK', 'Word Knowledge', 'Vocabulario', 15, 9], ['PC', 'Paragraph Comprehension', 'Comprensión de lectura', 10, 27],
  ['MK', 'Mathematics Knowledge', 'Matemáticas', 15, 31], ['EI', 'Electronics Information', 'Electrónica', 15, 10],
  ['AI', 'Auto Information', 'Automóviles', 10, 7], ['SI', 'Shop Information', 'Taller y herramientas', 10, 7],
  ['MC', 'Mechanical Comprehension', 'Mecánica', 15, 22], ['AO', 'Assembling Objects', 'Ensamblaje de objetos', 15, 18]].filter(s => !SOLO_AFQT || AFQT.includes(s[0]));
const sec = c => SEC.find(s => s[0] === c);
const ids = c => [...BANCO[c].map((_, i) => c + i), ...Object.keys(GEN[c] || {}).map(g => c + '-' + g)];

// ---- Progreso. q[id] = [veces, aciertos, último acierto 0/1]
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let P = load('asvab-p', { q: {}, ex: [] }), S = load('asvab-s', null), doc = null, tick = 0, cards = null, les = null, busy = 0, dirty = 0;
const merge = (a, b) => { const q = { ...a.q }; for (const k in b.q || {}) if (!q[k] || b.q[k][0] > q[k][0]) q[k] = [...b.q[k]];
  const ex = [...a.ex]; for (const e of b.ex || []) if (!ex.some(x => x.t === e.t)) ex.push({ ...e }); return { q, ex: ex.sort((x, y) => x.t - y.t).slice(-40), d: { ...a.d, ...b.d } }; };
const push = async () => { if (!doc) return; if (busy) { dirty = 1; return; } busy = 1;
  try { do { dirty = 0; await doc.set(JSON.parse(JSON.stringify(P))); } while (dirty); } catch {} busy = 0; };
const save = () => { store('asvab-p', P); push(); };
const keep = () => store('asvab-s', S);
const mark = (id, ok) => { const r = P.q[id] || [0, 0, 0]; P.q[id] = [r[0] + 1, r[1] + ok, ok]; };
const wrong = () => SEC.flatMap(s => ids(s[0])).filter(i => P.q[i] && !P.q[i][2]);

// ---- Preguntas
const make = id => { const c = id.slice(0, 2), g = id[2] === '-', r = g ? GEN[c][id.slice(3)]() : BANCO[c][id.slice(2)];
  const b = g ? r : { q: r[0], o: r.slice(1, 5), x: r[5] }, k = GEN.mix([0, 1, 2, 3]);
  return { id, q: b.q, fig: b.fig, of: b.of, x: b.x, o: k.map(i => b.o[i]), a: k.indexOf(0) }; };
const pick = (c, n) => { const all = GEN.mix(ids(c)), w = i => !P.q[i] ? 1 : P.q[i][2] ? 2 : 0;
  // Primero falladas y nuevas; las que ya dominas, al final.
  const s = all.sort((a, b) => w(a) - w(b)).slice(0, n), g = Object.keys(GEN[c] || {}); let i = 0;
  while (s.length < n) s.push(c + '-' + g[i++ % g.length]); return GEN.mix(s).map(make); };

// Un simulacro a medias queda guardado en prev mientras se practica otra cosa.
const start = (list, name) => { const prev = S && !ended() && S.m === 'e' ? S : S?.prev || null; S = { m: 'p', name, qs: list, i: 0, r: [], prev }; keep(); draw(); };
const exam = (codes, name) => { S = { m: 'e', name, codes, k: 0, i: 0, end: 0, parts: codes.map(c => ({ c, qs: pick(c, sec(c)[3]), r: [] })) }; keep(); draw(); };
const cur = () => S.m === 'e' ? S.parts[S.k] : S;

// ---- Pantallas
const head = h => { $('cab').innerHTML = h; };
const mini = t => head(`<div class="row" style="justify-content:space-between"><b>${esc(t)}</b><button data-a="home">Salir</button></div>`);
const opts = (q, sel, show) => `<div class="ops ${q.of ? 'f' : ''}">` + q.o.map((o, i) => `<button data-o="${i}" ${show ? 'disabled' : ''} class="${show ? (i === q.a ? 'si' : i === sel ? 'no' : '') : ''} ${i === sel ? 'on' : ''}"${q.of ? ` aria-label="Figura ${'ABCD'[i]}"` : ''}><u>${'ABCD'[i]}</u>${q.of ? o : `<span lang="en">${esc(o)}</span>`}</button>`).join('') + '</div>';
const key = id => id.slice(0, 2) === 'WK' && CLAVE[id.slice(2) - 30];
const body = q => `<p class="q" lang="en">${key(q.id) ? esc(q.q).replace(key(q.id), '<u>$&</u>') : esc(q.q)}</p>${q.fig ? `<div class="fig">${q.fig}</div>` : ''}`;
// Explicación desde cero: traducción, idea básica y pasos con los números de esta pregunta.
const exp = id => { const g = id[2] === '-', e = g ? EXPLICA[id] : EXPLICA[id.slice(0, 2)][id.slice(2)]; if (id.slice(0, 2) !== 'WK') return { t: e[0], d: e[1], g };
  const n = +id.slice(2), w = BANCO.WK[n][0].match(/^(\w+) most/); return { t: w ? `¿Qué opción significa casi lo mismo que «${w[1]}»?` : `«${FRASES[n - 30]}»\n\n¿Qué significa «${CLAVE[n - 30]}» en esta oración?`, pre: w ? 0 : `Elige la opción que significa casi lo mismo que la palabra subrayada, «${CLAVE[n - 30]}». La traducción completa aparece al contestar, para no darte la respuesta.`, d: `${e[0]}\n${e[1]}`, w: 1 }; };
const why = (q, sel) => { const e = exp(q.id), L = 'ABCD'[q.a];
  return `<div class="why" role="status"><h3>${sel === q.a ? `Correcto: ${L}` : `${sel == null ? 'Sin responder. ' : ''}La respuesta es ${L}`}</h3>
    <h4>Qué te preguntan</h4><p>${esc(e.t)}</p>
    ${e.w ? `<h4>Respuesta</h4><p>${esc(q.x)}</p><h4>Ejemplo</h4><p>${esc(e.d)}</p><h4>Qué significa cada opción</h4><ul>${q.o.map((o, i) => `<li><b lang="en">${esc(o)}</b>: ${esc(DIC[o])}${i === q.a ? ' (correcta)' : ''}</li>`).join('')}</ul>`
    : `<h4>Explicado desde cero</h4><p>${esc(e.d.replace(/ (?=Paso \d)/g, '\n'))}</p><h4>${e.g && !q.of ? 'Con los números de esta pregunta' : 'En resumen'}</h4><p>${esc(q.x)}</p>`}</div>`; };
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

function home() {
  const w = wrong().length;
  head(`<h1>Estudio AFQT</h1><p>Preguntas en inglés, como en el examen. Cada una traducida y explicada desde cero.</p><div class="row">
    ${S ? '<button class="go" data-a="resume">Continuar: ' + esc(S.name) + '</button>' : ''}
    <button ${S ? '' : 'class="go"'} data-a="afqt">Simulacro AFQT</button>${SOLO_AFQT ? '' : '<button data-a="full">Simulacro completo</button>'}
    <button data-a="plan">Repaso intenso de 7 días</button>
    <button data-a="err" ${w ? '' : 'disabled'}>Repasar errores (${w})</button><button data-a="voc">Vocabulario</button><button data-a="guia">El examen desde cero</button></div>`);
  $('app').innerHTML = `<section><h2>Tu hoja de respuestas</h2><p class="dim">Toca una sección para ver su lección desde cero y practicar. Burbuja llena: acertada la última vez. Tachada: por repasar.</p>
    <div id="hoja">${SEC.map(([c, en, es]) => { const l = ids(c), k = l.filter(i => P.q[i]?.[2]).length;
      return `<button data-s="${c}"><span><b>${en}</b><small>${es}${!SOLO_AFQT && AFQT.includes(c) ? ' · cuenta para el AFQT' : ''}</small></span><span class="dots" aria-hidden="true">${l.map(i => `<i class="${P.q[i] ? P.q[i][2] ? 'y' : 'n' : ''}"></i>`).join('')}</span><span class="pc">${Math.round(k / l.length * 100)}%</span></button>`; }).join('')}</div></section>
  ${P.ex.length ? `<section><h2>Tus simulacros</h2>${P.ex.slice(-6).reverse().map(e => bar(`${e.n}, ${new Date(e.t).toLocaleDateString('es')}`, e.ok, e.of)).join('')}</section>` : ''}
  <section class="two"><div><h3>Qué cuenta para entrar</h3><p>El puntaje AFQT sale de estas cuatro secciones del ASVAB. El ASVAB completo tiene otras, que ayudan a definir a qué trabajos calificas.</p></div>
  <div><h3>Cómo funciona el examen</h3><p>En la versión por computadora no puedes volver a una pregunta anterior y no se permite calculadora. Cada sección tiene su tiempo. Los simulacros siguen esas reglas; practica con papel y lápiz.</p></div>
  <div><h3>De dónde salen las preguntas</h3><p>Son originales, escritas al estilo del ASVAB. Las del examen real son confidenciales. Para ver muestras oficiales, visita <a href="https://www.officialasvab.com/applicants/sample-questions/">officialasvab.com</a>.</p></div></section>`;
}
const bar = (n, ok, of) => `<div class="res"><span>${esc(n)}</span><b>${ok} de ${of}</b><div class="bar"><i style="width:${of ? ok / of * 100 : 0}%"></i></div></div>`;

function practice() {
  const q = S.qs[S.i];
  if (!q) { if (S.dia && !P.d?.[S.dia]) { P.d = { ...P.d, [S.dia]: Date.now() }; save(); } const ok = S.r.filter((r, i) => r === S.qs[i].a).length, n = S.name; const f = review(S.qs, S.r); mini(n);
    $('app').innerHTML = `<h2>Práctica terminada</h2><div class="big">${ok} de ${S.qs.length}</div><p>${ok === S.qs.length ? 'Todo correcto.' : 'Las que fallaste quedaron en «Repasar errores».'}</p><div class="row" style="margin-bottom:28px"><button class="go" data-a="${S.c ? 'again' : 'home'}">${S.c ? 'Otras 10' : S.dia ? 'Volver al plan' : 'Volver al inicio'}</button>${S.c ? '<button data-a="home">Volver al inicio</button>' : ''}</div>${f}`; return; }
  const sel = S.r[S.i], done = sel !== undefined; mini(S.name);
  $('app').innerHTML = `<div class="quiz"><div class="top"><span>Pregunta ${S.i + 1} de ${S.qs.length}</span></div><div class="bar"><i style="width:${(S.i + done) / S.qs.length * 100}%"></i></div>
    ${body(q)}${opts(q, sel, done)}${done ? `${why(q, sel)}<button class="go" id="sig" data-a="next">Siguiente</button>` : S.es ? `<div class="why" role="status"><h4>En español</h4><p>${esc(exp(q.id).pre || exp(q.id).t)}</p></div>` : '<button data-a="esp">Ver la pregunta en español</button>'}</div>`;
  if (done) $('sig').focus({ preventScroll: true });
}
function test() {
  const p = cur(); if (!p) return finish(); const [, en, es, , min] = sec(p.c); mini(S.name);
  if (!S.end) { $('app').innerHTML = `<div class="quiz"><p class="dim">Sección ${S.k + 1} de ${S.parts.length}</p><h2>${en}</h2><p>${es}. ${p.qs.length} preguntas en ${min} minutos. El reloj empieza al tocar el botón y no se detiene si sales.</p><button class="go" data-a="begin">Empezar sección</button></div>`; return; }
  const q = p.qs[S.i];
  $('app').innerHTML = `<div class="quiz"><div class="top"><span>${en}, ${S.i + 1} de ${p.qs.length}</span><span id="t" role="timer"></span></div><div class="bar"><i style="width:${S.i / p.qs.length * 100}%"></i></div>${body(q)}${opts(q, S.sel)}
    <button class="go" data-a="send" ${S.sel == null ? 'disabled' : ''}>Confirmar y seguir</button></div>`; time();
}
function time() { clearTimeout(tick); if (S?.m !== 'e' || !S.end || !$('t')) return; const s = Math.ceil((S.end - Date.now()) / 1000);
  if (s <= 0) return endPart(); $('t').textContent = clock(s); tick = setTimeout(time, 500); }
function endPart() { S.k++; S.i = 0; S.end = 0; S.sel = null; keep(); draw(); }
const one = ([q, a]) => `<details><summary><span lang="en">${esc(q.q.split('\n\n').pop())}</span></summary>${body(q)}${opts(q, a, 1)}${why(q, a)}</details>`;
const review = (qs, r) => { const all = qs.map((q, i) => [q, r[i]]), f = all.filter(([q, a]) => a !== q.a), k = all.filter(([q, a]) => a === q.a);
  return (f.length ? `<h2>Para repasar (${f.length})</h2><p class="dim">Toca cada pregunta para ver la explicación desde cero.</p>${f.map(one).join('')}<br>` : '') + (k.length ? `<h2>Acertadas (${k.length})</h2>${k.map(one).join('')}` : ''); };
function finish() {
  const T = S.parts.map(p => ({ ...p, ok: p.qs.filter((q, i) => p.r[i] === q.a).length })), ok = T.reduce((s, p) => s + p.ok, 0), of = T.reduce((s, p) => s + p.qs.length, 0);
  if (!S.saved) { T.forEach(p => p.qs.forEach((q, i) => mark(q.id, +(p.r[i] === q.a)))); P.ex.push({ t: Date.now(), n: S.name, ok, of }); S.saved = 1; keep(); save(); }
  mini(S.name);
  $('app').innerHTML = `<h2>Resultado</h2><div class="big">${ok} de ${of}</div><p>Es tu porcentaje de aciertos (${Math.round(ok / of * 100)}%), no un puntaje AFQT. El AFQT es un percentil que compara tu resultado con una muestra nacional.</p>
    <section>${T.map(p => bar(sec(p.c)[1], p.ok, p.qs.length)).join('')}</section><section>${review(T.flatMap(p => p.qs), T.flatMap(p => p.qs.map((_, i) => p.r[i])))}</section><button class="go" data-a="home">Volver al inicio</button>`;
}
function vocab() { const W = BANCO.WK, r = W[cards.l[cards.i]], w = r[0].match(/^(\w+) most nearly means$/); mini('Vocabulario');
  $('app').innerHTML = `<p class="dim">Tarjeta ${cards.i + 1} de ${cards.l.length}. Toca para voltear.</p><button class="card" data-a="flip">${cards.f ? `<span><b lang="en">${esc(r[1])}</b>${esc(r[5])}</span>` : `<b lang="en">${esc(w[1])}</b>`}</button><div class="row"><button data-a="prev" ${cards.i ? '' : 'disabled'}>Anterior</button><button class="go" data-a="nextc">Siguiente</button></div>`; }
const vids = l => `<ul class="vid" role="list">${l.map(i => { const [t, c, n, d] = VIDEO[i]; return `<li><a href="https://www.youtube.com/watch?v=${i}">${esc(t)}</a><small>${esc(c)}, ${n.toLocaleString('en-US')} vistas${d ? `, dura ${d}` : ''}</small></li>`; }).join('')}</ul>`;
function plan() { mini('Repaso intenso');
  $('app').innerHTML = `<h2>7 días para el AFQT</h2><p>Cada día: lee la lección, mira al menos un video, haz las preguntas y estudia 10 minutos de Vocabulario. Calcula unas dos horas; de los videos largos basta ver la parte del tema del día. Si tienes más tiempo antes del examen, haz el plan dos veces.</p>
    <div id="dias">${DIAS.map((d, i) => `<button data-s="R${i + 1}"><u class="${P.d?.[i + 1] ? 'y' : ''}">${i + 1}</u><b>${esc(d.t)}</b><small>${P.d?.[i + 1] ? 'Hecho' : ''}</small></button>`).join('')}</div>
    <h2>Videos más vistos por tema</h2><p class="dim">Elegidos entre los de más vistas de cada tema del AFQT, según YouTube el 28 de diciembre de 2026. Están en inglés, menos el de Jorge Abarca; YouTube suele ofrecer subtítulos traducidos en el botón de ajustes.</p>${vids(Object.keys(VIDEO))}`; }
function dayPage(k) { const d = DIAS[k - 1]; mini(`Día ${k} de 7`);
  $('app').innerHTML = `<h2>${esc(d.t)}</h2><p>${esc(d.m)}</p><div class="lec">${d.l.map(([t, x]) => `<div><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('')}</div><h2>Videos de hoy</h2>${vids(d.v)}<button class="go" data-a="dia">Hacer las preguntas del día ${k}</button>`; }
const daySet = k => DIAS[k - 1].q.flatMap(i => i[2] === '*' ? pick(i.slice(0, 2), +i.slice(3)) : [make(i)]);
function lesson() { if (les === 'R') return plan(); if (les[0] === 'R') return dayPage(+les[1]); const x = les === 'EX', L = x ? EXAMEN : LECCION[les]; mini(x ? 'El examen desde cero' : sec(les)[1]);
  $('app').innerHTML = `<h2>${x ? 'El examen desde cero' : sec(les)[2] + ' desde cero'}</h2><div class="lec">${L.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>${x ? '<button class="go" data-a="home">Elegir una sección</button>' : '<button class="go" data-a="prac">Practicar 10 preguntas</button>'}`; }
function draw() { clearTimeout(tick); if (les) lesson(); else if (cards) vocab(); else if (!S || S.hide) home(); else S.m === 'e' ? test() : practice(); }

const ended = () => S && (S.m === 'e' ? S.k >= S.parts.length : S.i >= S.qs.length);
const train = c => { start(pick(c, 10), sec(c)[1]); S.c = c; keep(); };
const A = {
  home() { if (les) les = /^R\d/.test(les) ? 'R' : null; else if (cards) cards = null; else if (ended()) { if (S.dia) les = 'R'; S = S.prev || null; if (S) S.hide = 1; } else if (S) S.hide = 1; keep(); },
  resume() { S.hide = 0; keep(); },
  afqt() { exam(AFQT, 'Simulacro AFQT'); }, full() { exam(SEC.map(s => s[0]), 'Simulacro completo'); },
  err() { start(GEN.mix(wrong()).slice(0, 20).map(make), 'Repaso de errores'); }, again() { train(S.c); },
  voc() { cards = { l: GEN.mix(BANCO.WK.map((r, i) => / most nearly means$/.test(r[0]) ? i : -1).filter(i => i >= 0)), i: 0, f: 0 }; },
  flip() { cards.f = !cards.f; }, prev() { cards.i--; cards.f = 0; }, nextc() { cards.i = (cards.i + 1) % cards.l.length; cards.f = 0; },
  next() { S.i++; S.es = 0; keep(); }, esp() { S.es = 1; keep(); }, guia() { les = 'EX'; }, plan() { les = 'R'; }, dia() { const k = +les[1]; les = null; start(daySet(k), `Repaso, día ${k}`); S.dia = k; keep(); }, prac() { const c = les; les = null; train(c); }, begin() { S.end = Date.now() + sec(cur().c)[4] * 6e4; keep(); },
  send() { const p = cur(); if (S.sel == null) return; p.r[S.i] = S.sel; S.sel = null; if (++S.i >= p.qs.length) { S.k++; S.i = 0; S.end = 0; } keep(); }
};
function choose(i) { if (!S || S.hide || cards || les || ended()) return;
  if (S.m === 'e') { if (!S.end) return; S.sel = i; keep(); draw(); return; }
  if (S.r[S.i] !== undefined) return; const q = S.qs[S.i]; S.r[S.i] = i; mark(q.id, +(i === q.a)); keep(); save(); draw(); }
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const { a, o, s } = b.dataset;
  if (o !== undefined) return choose(+o); if (s) les = s; else if (a) A[a](); else return; draw(); scrollTo(0, 0); });
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const i = 'abcd'.indexOf(e.key.toLowerCase()), j = '1234'.indexOf(e.key); if (e.key.length === 1 && Math.max(i, j) >= 0) choose(Math.max(i, j)); });
if (S && ended()) S = S.prev || null;
if (S) S.hide = 1;
draw();

// Progreso entre dispositivos cuando la app corre publicada en claude.ai; si no, queda en este navegador.
(async () => { try { const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); if (!db || !user) return;
  const id = await user.id(); if (!id) return; const d = db.doc(`data/users/${id}/progreso`), s = await d.get(); if (s.metadata?.fromCache) return;
  if (s.exists) P = merge(P, s.data()); doc = d; save(); if (!cards && !les && (!S || S.hide)) draw(); } catch {} })();
}
