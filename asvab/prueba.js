// node prueba.js [secciones] — revisa que cada pregunta tenga 4 opciones distintas y válidas.
const B = require('./preguntas.js'), G = require('./generadores.js'); const { EXPLICA: E, DIC, FRASES, CLAVE } = require('./explicaciones.js'), { LECCION } = require('./lecciones.js'), { VIDEO, DIAS } = require('./repaso.js'); let n = 0, bad = 0;
const ok = (id, q, o, x) => { n++; if (!q || !x || o.length !== 4 || new Set(o).size !== 4 || o.some(s => !s) || /NaN|undefined|Infinity/.test(q + o + x)) { bad++; if (bad < 20) console.log('MAL', id, q, o.map(s => s.slice(0, 60)), x); } };
const pide = process.argv.slice(2);
for (const s in B) { if (pide.length && !pide.includes(s)) continue; B[s].forEach((r, i) => { if (r.length !== 6) { bad++; console.log('MAL', s, i); } ok(s + i, r[0], r.slice(1, 5), r[5]); });
  if (new Set(B[s].map(r => r[0])).size !== B[s].length) { bad++; console.log('repetida en', s); }
  for (const g in G[s] || {}) for (let i = 0; i < 2000; i++) { const q = G[s][g](); ok(s + g, q.q, q.o, q.x); if (q.fig && /NaN|undefined/.test(q.fig)) { bad++; console.log('fig', g); } }
  const falta = m => { bad++; console.log('FALTA', m); };
  if (!LECCION[s]) falta('lección ' + s); if ((E[s] || []).length !== B[s].length) falta('explicación ' + s + ' ' + (E[s] || []).length);
  (E[s] || []).forEach((e, i) => { if (e.length !== 2 || !e[0] || !e[1]) falta(s + i); });
  for (const g in G[s] || {}) if (!E[s + '-' + g]) falta(s + '-' + g);
  if (s === 'WK') { const f = B.WK.filter(r => !/most nearly means$/.test(r[0])); if (f.length !== FRASES.length || !/most nearly/.test(B.WK[29][0]) || /most nearly/.test(B.WK[30][0])) falta('FRASES'); f.forEach((r, i) => r[0].split(CLAVE[i]).length === 2 || falta('CLAVE ' + r[0])); B.WK.forEach(r => r.slice(1, 5).forEach(o => DIC[o] || falta('DIC ' + o))); }
  console.log(s, B[s].length, 'fijas,', Object.keys(G[s] || {}).length, 'generadores'); }
for (const d of DIAS) { d.v.forEach(v => { if (!VIDEO[v]) { bad++; console.log('FALTA video', v); } });
  d.q.forEach(i => { const c = i.slice(0, 2); if (!(i[2] === '*' ? +i.slice(3) : i[2] === '-' ? G[c][i.slice(3)] : B[c][i.slice(2)])) { bad++; console.log('FALTA pregunta', i); } }); }
console.log(n, 'revisadas,', bad, 'con error'); process.exit(bad ? 1 : 0);
