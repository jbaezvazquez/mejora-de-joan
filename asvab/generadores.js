// Preguntas que cambian de números o de figura cada vez.
// Cada generador devuelve {q, o:[correcta, mal, mal, mal], x, fig?, of?} (of = las opciones son figuras SVG).
const GEN = (() => {
const R = (a, b, s = 1) => a + s * Math.floor(Math.random() * (Math.floor((b - a) / s) + 1));
const P = a => a[Math.floor(Math.random() * a.length)];
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const n = v => (+v.toFixed(2)).toLocaleString('en-US');
const $ = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
// Elige 3 errores típicos distintos de la correcta; completa con valores cercanos si se repiten.
const num = (q, r, bad, x, f = n) => {
  const o = [f(r)], step = Number.isInteger(r) ? Math.max(1, Math.round(Math.abs(r) * .1)) : Math.abs(r) * .1;
  for (const b of [...bad, r + step, r - step, r + 2 * step, r + 3 * step, r + 4 * step])
    if (o.length < 4 && Number.isFinite(b) && (b > 0 || r <= 0) && !o.includes(f(b))) o.push(f(b));
  return { q, o, x };
};
const u = s => v => n(v) + ' ' + s;
const gcd = (a, b) => b ? gcd(b, a % b) : a;

const AR = {
  descuento() { const p = R(40, 200, 20), d = P([10, 15, 20, 25, 30, 40]), r = p * (100 - d) / 100;
    return num(`A jacket that normally sells for ${$(p)} is on sale for ${d}% off. What is the sale price?`, r, [p * d / 100, p - d, r + p * .1], `El descuento es ${d}% de ${$(p)} = ${$(p * d / 100)}. ${$(p)} − ${$(p * d / 100)} = ${$(r)}.`, $); },
  velocidad() { const v = R(40, 70, 5), h = P([2.5, 3, 3.5, 4, 5]);
    return num(`A truck travels at ${v} miles per hour for ${h} hours. How far does it go?`, v * h, [v + h, v * (h - 1), v * (h + .5)], `Distancia = velocidad × tiempo = ${v} × ${h} = ${n(v * h)} millas.`, u('miles')); },
  tiempo() { const v = R(40, 65, 5), h = R(3, 7);
    return num(`At ${v} miles per hour, how long will it take to drive ${v * h} miles?`, h, [h + 1, h - 1, h + 2], `Tiempo = distancia ÷ velocidad = ${v * h} ÷ ${v} = ${h} horas.`, u('hours')); },
  promedio() { const a = R(70, 95), b = R(70, 95), c = R(70, 95), m = Math.round((a + b + c + 82) / 4), d = 4 * m - a - b - c;
    return num(`A student scored ${a}, ${b}, ${c}, and ${d} on four tests. What is the average score?`, m, [m + 2, m - 3, m + 4], `Suma: ${4 * m}. Divide entre 4: ${m}.`); },
  interes() { const p = R(400, 3000, 100), r = R(2, 8), t = R(2, 5), i = p * r * t / 100;
    return num(`How much simple interest does ${$(p)} earn in ${t} years at ${r}% per year?`, i, [p * r / 100, i * 10, p + i], `Interés = capital × tasa × tiempo = ${p} × ${r / 100} × ${t} = ${$(i)}.`, $); },
  horasExtra() { const w = R(12, 24, 2), e = R(2, 10, 2), r = 40 * w + e * w * 1.5;
    return num(`A worker earns ${$(w)} an hour for the first 40 hours and time and a half for overtime. How much does the worker earn for ${40 + e} hours?`, r, [(40 + e) * w, (40 + e) * w * 1.5, 40 * w + e * w * 2], `40 × ${w} = ${$(40 * w)}. Extra: ${e} × ${$(w * 1.5)} = ${$(e * w * 1.5)}. Total ${$(r)}.`, $); },
  razon() { const a = R(2, 4), b = a + R(1, 4), k = R(6, 15);
    return num(`The ratio of trucks to cars in a lot is ${a} to ${b}. If there are ${a * k} trucks, how many cars are there?`, b * k, [a * k + b, (a + b) * k, b * k - k], `${a * k} ÷ ${a} = ${k}. Autos: ${b} × ${k} = ${b * k}.`); },
  porcentajeDe() { const t = R(40, 200, 20), p = P([15, 20, 30, 35, 45, 60, 75]), c = t * p / 100;
    return num(`In a company of ${t} soldiers, ${c} are qualified marksmen. What percent are qualified?`, p, [100 - p, p + 5, p - 5], `${c} ÷ ${t} = ${p / 100}, es decir ${p}%.`, v => n(v) + '%'); },
  trabajadores() { const w = R(3, 8), d = R(4, 10, 2), w2 = w * 2;
    return num(`If ${w} workers can build a wall in ${d} days, how many days will ${w2} workers take at the same rate?`, d / 2, [d * 2, d, d - 1], `Es proporción inversa: el doble de trabajadores tarda la mitad. ${d} ÷ 2 = ${d / 2}.`, u('days')); },
  propina() { const b = R(20, 90, 10), p = P([15, 20]);
    return num(`A restaurant bill is ${$(b)}. If you leave a ${p}% tip, what is the total cost?`, b * (100 + p) / 100, [b * p / 100, b + p, b * 1.1], `Propina: ${$(b * p / 100)}. Total: ${$(b * (100 + p) / 100)}.`, $); },
  area() { const l = R(10, 20), w = R(5, 9), c = R(2, 6);
    return num(`Carpet costs ${$(c)} per square foot. How much will it cost to carpet a room that is ${l} feet by ${w} feet?`, l * w * c, [2 * (l + w) * c, l * w, (l + w) * c], `Área: ${l} × ${w} = ${l * w} pies². Por ${$(c)}: ${$(l * w * c)}.`, $); },
  probabilidad() { let r, t; do { r = R(2, 6); t = r + R(3, 8); } while (gcd(r, t) > 1 || 2 * r === t);
    return { q: `A bag holds ${r} red marbles and ${t - r} blue marbles. If one is drawn at random, what is the probability that it is red?`, o: [`${r}/${t}`, `${r}/${t - r}`, `${t - r}/${t}`, `1/${t}`], x: `Rojas entre total: ${r} de ${t}. El total incluye rojas y azules.` }; },
  combustible() { const m = R(18, 34, 2), g = R(5, 14), c = P([3, 4]);
    return num(`A car gets ${m} miles per gallon and gas costs ${$(c)} per gallon. What does the gas cost for a trip of ${m * g} miles?`, g * c, [g, m * c, (g + 2) * c], `${m * g} ÷ ${m} = ${g} galones. ${g} × ${$(c)} = ${$(g * c)}.`, $); },
  aumento() { const a = R(20, 200, 20), p = P([10, 20, 25, 50]), b = a * (100 + p) / 100;
    return num(`The price of a tool rose from ${$(a)} to ${$(b)}. What was the percent increase?`, p, [b - a, p + 5, Math.round((b - a) / b * 100)], `Aumento: ${$(b - a)}. Se divide entre el precio ORIGINAL: ${n(b - a)} ÷ ${a} = ${p}%.`, v => n(v) + '%'); }
};
Object.assign(AR, {
  conversion() { const [g, p, k] = P([['feet', 'inches', 12], ['yards', 'feet', 3], ['pounds', 'ounces', 16], ['gallons', 'quarts', 4]]), a = R(3, 12), up = P([0, 1]);
    return up ? num(`How many ${g} are in ${a * k} ${p}?`, a, [a * k * k, a + k, a * 2], `De pequeña a grande se divide: ${a * k} ÷ ${k} = ${a} ${g}.`) : num(`How many ${p} are in ${a} ${g}?`, a * k, [a + k, a * 10, a * k / 2], `De grande a pequeña se multiplica: ${a} × ${k} = ${a * k} ${p}.`); },
  secuencia() { const a = R(2, 15), d = R(3, 9), t = i => a + d * i; return num(`What number comes next? ${t(0)}, ${t(1)}, ${t(2)}, ${t(3)}, ...`, t(4), [t(4) + d, t(4) - 1, t(4) + 2], `Sube ${d} cada vez: ${t(3)} + ${d} = ${t(4)}.`); },
  mediana() { const s = new Set(); while (s.size < 5) s.add(R(2, 30)); const l = mix([...s]); const o = [...l].sort((a, b) => a - b); if (l[2] === o[2]) return AR.mediana();
    return num(`What is the median of ${l.join(', ')}?`, o[2], [l[2], o[4] - o[0], o[3]], `Ordenados: ${o.join(', ')}. El de en medio es ${o[2]}.`); },
  ecuacion() { const x = R(3, 12), a = R(2, 6), b = R(2, 15), W = { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six' }[a]; return num(`${W} times a number, increased by ${b}, is ${a * x + b}. What is the number?`, x, [a * x, x + b, x + 2], `${a}x + ${b} = ${a * x + b}. Resta ${b}: ${a}x = ${a * x}. Divide entre ${a}: x = ${x}.`); }
});
const fr = (a, b) => { const g = gcd(a, b); return b / g === 1 ? `${a / g}` : `${a / g}/${b / g}`; };
const pos = (q, r, bad, x) => { const o = [r]; for (const b of bad) if (o.length < 4 && !o.includes(b)) o.push(b); return { q, o, x }; };
const MK = {
  lineal() { const a = R(2, 9), x = R(2, 12), b = R(1, 20);
    return num(`If ${a}x + ${b} = ${a * x + b}, what is x?`, x, [x + 1, x - 1, a * x], `Resta ${b}: ${a}x = ${a * x}. Divide entre ${a}: x = ${x}.`); },
  dosLados() { const c = R(2, 4), a = c + R(2, 5), x = R(2, 9), b = R(1, 9), d = (a - c) * x + b;
    return num(`Solve for x: ${a}x + ${b} = ${c}x + ${d}`, x, [x + 2, x - 1, d - b], `Junta las x: ${a - c}x = ${d - b}. Entonces x = ${x}.`); },
  cuadratica() { const p = R(2, 6), q = p + R(1, 5);
    return { q: `What are the solutions of x² − ${p + q}x + ${p * q} = 0?`, o: [`${p} and ${q}`, `−${p} and −${q}`, `−${p} and ${q}`, `1 and ${p * q}`], x: `Busca dos números que sumen ${p + q} y multipliquen ${p * q}: ${p} y ${q}. (x − ${p})(x − ${q}) = 0.` }; },
  foil() { const a = R(2, 5), b = a + R(1, 5);
    return { q: `Multiply: (x + ${a})(x + ${b})`, o: [`x² + ${a + b}x + ${a * b}`, `x² + ${a * b}x + ${a + b}`, `x² + ${a * b}`, `x² + ${a + b}`], x: `FOIL: x² + ${b}x + ${a}x + ${a * b} = x² + ${a + b}x + ${a * b}.` }; },
  circulo() { const r = R(3, 10);
    return { q: `What is the area of a circle with a radius of ${r}?`, o: [`${r * r}π`, `${2 * r}π`, `${r}π`, `${4 * r * r}π`], x: `Área = πr² = π × ${r}² = ${r * r}π. La circunferencia es 2πr = ${2 * r}π.` }; },
  pitagoras() { const [a, b, c] = P([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), k = P([1, 2]);
    return num(`The legs of a right triangle are ${a * k} and ${b * k}. How long is the hypotenuse?`, c * k, [(a + b) * k, c * k + 1, c * k - 1], `a² + b² = c²: ${(a * k) ** 2} + ${(b * k) ** 2} = ${(c * k) ** 2}. La raíz es ${c * k}.`); },
  angulo() { const a = R(25, 80, 5), b = R(30, 85, 5);
    return num(`Two angles of a triangle measure ${a}° and ${b}°. What is the third angle?`, 180 - a - b, [a + b, 190 - a - b, 360 - a - b], `180 − ${a} − ${b} = ${180 - a - b}°.`, v => n(v) + '°'); },
  triangulo() { const b = R(4, 20, 2), h = R(5, 15);
    return num(`What is the area of a triangle with a base of ${b} and a height of ${h}?`, b * h / 2, [b * h, b + h, b * h * 2], `Área = base × altura ÷ 2 = ${b} × ${h} ÷ 2 = ${b * h / 2}.`); },
  volumen() { const l = R(3, 9), w = R(2, 6), h = R(2, 8);
    return num(`What is the volume of a box that is ${l} by ${w} by ${h}?`, l * w * h, [l + w + h, 2 * (l * w + l * h + w * h), l * w], `Volumen = largo × ancho × alto = ${l * w * h}.`); },
  evaluar() { const x = R(2, 6), a = R(2, 5), b = R(2, 9);
    return num(`If x = −${x}, what is ${a}x² − ${b}x?`, a * x * x + b * x, [a * x * x - b * x, -a * x * x + b * x, (a * x) ** 2 + b * x], `(−${x})² = ${x * x}. ${a} × ${x * x} − ${b} × (−${x}) = ${a * x * x} + ${b * x} = ${a * x * x + b * x}.`); },
  pendiente() { const x1 = R(0, 4), y1 = R(0, 5), d = R(2, 4), m = R(2, 5);
    return { q: `What is the slope of the line through (${x1}, ${y1}) and (${x1 + d}, ${y1 + m * d})?`, o: [`${m}`, `1/${m}`, `−${m}`, `${m * d}`], x: `Pendiente = (y₂ − y₁) ÷ (x₂ − x₁) = ${m * d} ÷ ${d} = ${m}.` }; },
  raiz() { const r = R(6, 15), a = R(2, 5);
    return num(`What is √${r * r} + ${a}²?`, r + a * a, [r + 2 * a, r * r + a * a, r + a], `√${r * r} = ${r} y ${a}² = ${a * a}. La suma es ${r + a * a}.`); },
  orden() { const a = R(3, 12), b = R(2, 6), c = R(2, 5), d = R(1, 6);
    return num(`${a} + ${b} × (${c} + ${d}) = ?`, a + b * (c + d), [(a + b) * (c + d), a + b * c + d, a + b + c + d], `Primero el paréntesis: ${c + d}. Luego ${b} × ${c + d} = ${b * (c + d)}. Al final suma ${a}.`); },
  mcm() { const [a, b, m] = P([[6, 8, 24], [4, 10, 20], [9, 12, 36], [8, 12, 24], [10, 15, 30], [6, 9, 18]]);
    return num(`What is the least common multiple of ${a} and ${b}?`, m, [a * b, gcd(a, b), m * 3], `Múltiplos de ${b}: el primero que también se divide entre ${a} es ${m}.`); }
};
Object.assign(MK, {
  sumaFraccion() { let b, d; do { b = R(2, 7); d = R(2, 7); } while (gcd(b, d) > 1); const a = R(1, b - 1), c = R(1, d - 1), m = a * d + c * b, z = b * d;
    return pos(`${a}/${b} + ${c}/${d} = ?`, fr(m, z), [fr(a + c, b + d), fr(a + c, z), fr(m + 1, z), fr(m + 2, z), fr(m + 3, z)], `Abajo: ${b} × ${d} = ${z}. Arriba: ${a} × ${d} + ${c} × ${b} = ${m}. Resultado: ${m}/${z}${fr(m, z) === m + '/' + z ? '' : ' = ' + fr(m, z)}.`); },
  divFraccion() { const b = R(2, 7), d = R(3, 8); const a = R(1, b - 1), c = R(2, d - 1); return pos(`${a}/${b} ÷ ${c}/${d} = ?`, fr(a * d, b * c), [fr(a * c, b * d), fr(b * c, a * d), fr(a * d + 1, b * c), fr(a * d + 2, b * c), fr(a * d + 3, b * c)], `Voltea la segunda: ${a}/${b} × ${d}/${c} = ${a * d}/${b * c}${fr(a * d, b * c) === a * d + '/' + b * c ? '' : ' = ' + fr(a * d, b * c)}.`); },
  mixto() { const n = R(2, 7), b = R(3, 9); let a; do a = R(1, b - 1); while (gcd(a, b) > 1); return pos(`Write ${n} ${a}/${b} as an improper fraction.`, `${n * b + a}/${b}`, [`${n + a}/${b}`, `${n * a}/${b}`, `${n * b}/${b}`, `${n * b + a + 1}/${b}`, `${n * b + a + 2}/${b}`], `${n} × ${b} = ${n * b}. ${n * b} + ${a} = ${n * b + a}. Queda ${n * b + a}/${b}.`); },
  aPorcentaje() { const b = P([4, 5, 10, 20, 25]); let a; do a = R(1, b - 1); while (gcd(a, b) > 1); const r = a * 100 / b; return num(`What is ${a}/${b} written as a percent?`, r, [a * 10 + b, 100 - r, a * b], `100 ÷ ${b} = ${100 / b}. ${100 / b} × ${a} = ${r}%.`, v => n(v) + '%'); },
  notacion() { const e = R(3, 7), m = R(11, 98), f = m / 10, U = k => [...String(k)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''); if (m % 10 === 0) return MK.notacion(); return { q: `Write ${(m * 10 ** (e - 1)).toLocaleString('en-US')} in scientific notation.`, o: [`${f} × 10${U(e)}`, `${f} × 10${U(e - 1)}`, `${m} × 10${U(e)}`, `${f} × 10${U(e + 1)}`], x: `El punto queda en ${f} y se movió ${e} lugares: ${f} × 10${U(e)}.` }; },
  absoluto() { const a = R(2, 9), b = a + R(2, 9), c = R(2, 9); return num(`|${a} − ${b}| + ${c} = ?`, b - a + c, [a + b + c, Math.abs(a - b + c), b - a], `Dentro: ${a} − ${b} = −${b - a}. Sin signo: ${b - a}. ${b - a} + ${c} = ${b - a + c}.`); },
  decimales() { const a = R(2, 9), b = R(11, 49), r = a * b, f = (v, k) => String(+(v / 10 ** k).toFixed(k)); return pos(`0.${a} × ${b / 10} = ?`, f(r, 2), [f(r, 1), f(r, 3), String(r)], `${a} × ${b} = ${r}. Hay ${b % 10 ? 'dos cifras decimales en total' : 'que mover el punto dos lugares contando el cero'}: ${f(r, 2)}.`); },
  sistema() { const y = R(1, 8), x = y + R(1, 8); return num(`If x + y = ${x + y} and x − y = ${x - y}, what is x?`, x, [y, 2 * x, x + y], `Suma las ecuaciones: 2x = ${2 * x}. x = ${x}. Comprueba: y = ${y}.`); },
  perimetro() { const w = R(3, 9), l = w + R(1, 9), p = 2 * (l + w); return num(`A rectangle has a perimeter of ${p} and a width of ${w}. What is its length?`, l, [p - w, p - 2 * w, l + w], `${p} ÷ 2 = ${l + w}. ${l + w} − ${w} = ${l}.`); }
});
const EI = {
  ohmI() { const r = R(2, 12), i = R(2, 10); return num(`What current flows through a resistor of ${r} ohms connected to ${r * i} volts?`, i, [r * r * i, r * i - r, i + 2], `Ley de Ohm: I = V ÷ R = ${r * i} ÷ ${r} = ${i} A.`, u('amps')); },
  ohmV() { const r = R(3, 20), i = R(2, 9); return num(`A current of ${i} amps flows through a resistor of ${r} ohms. What is the voltage?`, r * i, [r + i, r / i, r * i * 2], `V = I × R = ${i} × ${r} = ${r * i} V.`, u('volts')); },
  potencia() { const v = P([12, 24, 120]), i = R(2, 10); return num(`How much power does a device use if it draws ${i} amps at ${v} volts?`, v * i, [v / i, v + i, v * i * i], `P = V × I = ${v} × ${i} = ${v * i} W.`, u('watts')); },
  serie() { const a = R(2, 20), b = R(2, 20), c = R(2, 20); return num(`Resistors of ${a}, ${b}, and ${c} ohms are connected in series. What is the total resistance?`, a + b + c, [Math.max(a, b, c), a * b, a + b], `En serie se suman: ${a} + ${b} + ${c} = ${a + b + c} Ω.`, u('ohms')); },
  paralelo() { const r = R(4, 30, 2); return num(`Two ${r}-ohm resistors are connected in parallel. What is the total resistance?`, r / 2, [r * 2, r, r * r], `Dos resistencias iguales en paralelo dan la mitad: ${r / 2} Ω.`, u('ohms')); }
};

const svg = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
const txt = (x, y, s) => `<text x="${x}" y="${y}">${s}</text>`;
const gear = (x, y, r, l) => { let p = ''; const t = Math.round(r / 2.6); for (let i = 0; i < t * 4; i++) { const a = i / (t * 4) * 2 * Math.PI, q = i % 4 < 2 ? r + 3 : r - 3; p += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return `<path class="s" d="${p}Z"/><circle class="d" cx="${x}" cy="${y}" r="3"/>` + txt(x, y - 8, l); };
const MC = {
  palanca() { const d1 = R(2, 6), k = P([2, 3]), f = R(10, 40, 5), d2 = d1 * k, w = f * k, px = 40 + 220 * d1 / (d1 + d2);
    const g = num(`The lever is balanced. How much force (F) is needed to hold up the ${w}-pound weight?`, f, [w, w * k, w - 5], `Peso × su distancia = fuerza × su distancia: ${w} × ${d1} = F × ${d2}. F = ${f} libras.`, u('pounds'));
    g.fig = svg(300, 130, `<path class="l" d="M40 70H260"/><path class="s" d="M${px} 72l-14 24h28z"/><rect class="s" x="22" y="36" width="40" height="32"/>${txt(42, 57, w + ' lb')}<path class="l" d="M260 22V62M254 54l6 9 6-9"/>${txt(274, 34, 'F')}${txt((40 + px) / 2, 116, d1 + ' ft')}${txt((px + 260) / 2, 116, d2 + ' ft')}`); return g; },
  engranes() { const c = P([3, 4, 5]), odd = c % 2, cw = P([0, 1]), D = ['clockwise', 'counterclockwise'], L = 'ABCDE'[c - 1], i = odd ? cw : 1 - cw, w = 300 / c, r = Math.min(30, w / 2 - 1);
    let s = ''; const x0 = 150 - (c - 1) * r; for (let k = 0; k < c; k++) s += gear(x0 + k * 2 * r, 45, r, 'ABCDE'[k]);
    return { q: `If gear A turns ${D[cw]}, which way does gear ${L} turn?`, fig: svg(300, 90, s), o: [D[i], D[1 - i], 'It does not turn', 'It turns back and forth'], x: `Los engranajes que se tocan giran en sentidos opuestos. A y ${L} están a ${c - 1} pasos: ${odd ? 'número par, mismo sentido' : 'número impar, sentido contrario'}.` }; },
  dientes() { const a = P([10, 12, 15, 20]), k = P([2, 3, 4]), v = k * R(10, 60, 10); return num(`A gear with ${a} teeth turns at ${v} rpm and drives a gear with ${a * k} teeth. How fast does the larger gear turn?`, v / k, [v * k, v, v - a], `El grande tiene ${k} veces más dientes, así que gira ${k} veces más lento: ${v} ÷ ${k} = ${v / k} rpm.`, u('rpm')); },
  rampa() { const k = R(3, 6), h = R(2, 4), f = R(20, 60, 10); return num(`A crate weighing ${f * k} pounds is pushed up a ramp ${h * k} feet long and ${h} feet high. Ignoring friction, how much force is needed?`, f, [f * k, f * h, f + 10], `Ventaja mecánica = largo ÷ alto = ${h * k} ÷ ${h} = ${k}. ${f * k} ÷ ${k} = ${f} libras.`, u('pounds')); },
  trabajo() { const w = R(20, 90, 10), h = R(3, 9); return num(`How much work is done when a box weighing ${w} pounds is lifted ${h} feet?`, w * h, [w + h, w / h, w * h * 2], `Trabajo = fuerza × distancia = ${w} × ${h} = ${w * h} pie-libras.`, u('foot-pounds')); },
  presion() { const a = R(2, 9), p = R(5, 20, 5); return num(`A force of ${a * p} pounds is spread over ${a} square inches. What is the pressure?`, p, [a * p * a, a * p - a, p * 2], `Presión = fuerza ÷ área = ${a * p} ÷ ${a} = ${p} psi.`, u('psi')); }
};

// Ensamblaje de objetos: polígonos en coordenadas simples.
const rot = (p, a) => p.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
const mv = (p, x, y) => p.map(q => [q[0] + x, q[1] + y]);
const pts = p => p.map(q => q.map(v => v.toFixed(1)).join()).join(' ');
const poly = p => `<polygon class="s" points="${pts(p)}"/>`;
const area = p => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
const mid = p => { const X = p.map(q => q[0]), Y = p.map(q => q[1]); return [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2]; };
const split = (p, [x, y], a) => { const nx = -Math.sin(a), ny = Math.cos(a), A = [], B = [], f = q => (q[0] - x) * nx + (q[1] - y) * ny;
  p.forEach((q, i) => { const r = p[(i + 1) % p.length], d = f(q), e = f(r); (d >= 0 ? A : B).push(q); if (d * e < 0) { const t = d / (d - e), m = [q[0] + t * (r[0] - q[0]), q[1] + t * (r[1] - q[1])]; A.push(m); B.push(m); } }); return [A, B]; };
const reg = (k, r, o = 0) => Array.from({ length: k }, (_, i) => [r * Math.cos(o + i * 2 * Math.PI / k), r * Math.sin(o + i * 2 * Math.PI / k)]);
const OUT = [[[-36, -36], [36, -36], [36, 36], [-36, 36]], [[-46, -28], [46, -28], [46, 28], [-46, 28]], reg(6, 42), reg(5, 43, -Math.PI / 2), reg(8, 41, Math.PI / 8), [[-44, 30], [44, 30], [22, -32], [-22, -32]]];
const cut = o => { for (;;) { const c = () => [R(-14, 14), R(-14, 14)], a = split(o, c(), R(0, 11) * Math.PI / 12).sort((p, q) => area(q) - area(p)); const b = split(a[0], mv([mid(a[0])], R(-5, 5), R(-5, 5))[0], R(0, 11) * Math.PI / 12), z = [...b, a[1]]; const T = area(o);
  if (z.every(p => p.length > 2 && area(p) > T * .15)) return z; } };
const dif = (a, b) => { const S = z => z.map(area).sort((p, q) => p - q), x = S(a), y = S(b), T = x.reduce((s, v) => s + v); return Math.max(...x.map((v, i) => Math.abs(v - y[i]))) / T; };
// Figuras sin simetría, con puntos bien separados.
const SH = [
  { p: [[-22, -28], [-4, -28], [-4, 10], [24, 10], [24, 28], [-22, 28]], a: [[-22, -28], [24, 10], [-22, 28]] },
  { p: [[-24, 22], [26, 22], [-24, -26]], a: [[-24, 22], [26, 22], [-24, -26]] },
  { p: [[-28, 18], [28, 18], [8, -18], [-28, -18]], a: [[-28, 18], [28, 18], [-28, -18]] },
  { p: [[-20, 30], [-20, -30], [22, -30], [22, -2], [-6, -2], [-6, 30]], a: [[-20, 30], [22, -30], [-20, -30]] },
  { p: [[-26, -20], [10, -20], [28, 6], [4, 24], [-26, 8]], a: [[-26, -20], [28, 6], [-26, 8]] }];
const dot = ([x, y]) => `<circle class="d" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`;
const AO = {
  conectar() { const [A, B] = mix(SH), i = R(0, 2), j = R(0, 2), al = k => (k + R(1, 2)) % 3;
    const put = (s, k, x, m) => { let q = [...s.p, s.a[k]]; if (m) q = q.map(([a, b]) => [-a, b]); q = mv(rot(q, R(1, 11) * Math.PI / 6), x, 50); return [poly(q.slice(0, -1)), q.at(-1)]; };
    const op = (a, b, m) => { const [s, p] = put(A, a, 42, m), [t, q] = put(B, b, 138); return svg(180, 100, s + t + `<path class="l" d="M${p}L${q}"/>` + dot(p) + dot(q)); };
    const lab = (s, k, x, l) => { const q = mv([...s.p, s.a[k]], x, 50), d = q.pop(); return poly(q) + dot(d) + txt(d[0] + (d[0] < x ? -11 : 11), d[1] + 5, l); };
    return { q: 'Which figure shows the two shapes connected correctly, from point A to point B?', of: 1, fig: svg(300, 100, lab(A, i, 60, 'A') + lab(B, j, 185, 'B') + `<path class="l" d="M250 25V75"/>` + dot([250, 25]) + dot([250, 75]) + txt(266, 30, 'A') + txt(266, 80, 'B')),
      o: [op(i, j), op(al(i), j), op(i, al(j)), op(i, j, 1)], x: 'Las figuras pueden girar, pero no reflejarse como en un espejo. Comprueba primero el punto A y descarta; después el punto B; por último busca la figura reflejada.' }; },
  piezas() { for (;;) { const o = P(OUT), z = [cut(o)]; for (let t = 0; t < 300 && z.length < 4; t++) { const c = cut(o); if (z.every(y => dif(y, c) > .1)) z.push(c); } if (z.length < 4) continue;
    const show = mix(z[0]).map((p, i) => { const q = rot(p, R(1, 11) * Math.PI / 6), [x, y] = mid(q); return poly(mv(q, 55 + 100 * i - x, 55 - y)); }).join('');
    return { q: 'Which figure can be made by putting these pieces together?', of: 1, fig: svg(310, 110, show), o: z.map(c => svg(110, 110, c.map(p => poly(mv(p, 55, 55))).join(''))), x: 'Compara el tamaño y la forma de cada pieza. Empieza por la más grande o la más rara y elimina las opciones donde no aparezca.' }; } }
};
return { AR, MK, EI, MC, AO, mix, split, area };
})();
if (typeof module !== 'undefined') module.exports = GEN;
