// Demo „Dom 3D”: dane przykładowe liczone wzorem, nic z prawdziwej instalacji.
const $ = (i) => document.getElementById(i), f = (v, d = 0) => v == null || !isFinite(v) ? '–' : v.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d });
const sat = (a, x, b) => Math.max(a, Math.min(b, x)), spokoj = matchMedia('(prefers-reduced-motion:reduce)').matches, TANIA = .73, DROGA = 1.07;
const tel = () => innerWidth < 760;

// --- przykładowy dom: ok. 6,5 kW przy −15°, podłogówka i grzejniki, bufor, bojler, panele ---
const wah = (h) => 3 * Math.cos((h - 14.5) / 24 * 6.2832), tanio = (h) => h >= 22 || h < 6 || (h >= 13 && h < 15);
const cwuGodz = (h) => h >= 13 && h < 13.8 || h >= 4.5 && h < 5.1;
const cwuT = (h) => h < 4.5 ? 46.4 - h * .33 : h < 5.1 ? 45 + (h - 4.5) * 5 : h < 13 ? 48 - (h - 5.1) * .35 : h < 13.8 ? 45.2 + (h - 13) * 6 : 50 - (h - 13.8) * .35;
function licz(h, T, w) {
  const strata = Math.max(0, .2 * (20 - T) - .5), q0 = Math.max(3.2, strata), faza = (h % 3) / 3, cykl = strata >= 3.2 || faza < strata / 3.2;
  const cw = w === 'cwu' || (!w && cwuGodz(h)), defr = w === 'defr', run = cw || defr || w === 'alarm' || cykl;
  const tw = cw ? sat(40, cwuT(h) + 6, 56) : 24 + .6 * (20 - T), lod = T > -7 && T < 4 ? .93 : 1, cop = .47 * (tw + 277) / (tw + 10 - T) * lod, q = cw ? sat(4, 7.2 + T * .08, 8) : q0;
  const moc = run ? (defr ? 900 : q / cop * 1000) : 12, grz = run && !cw && !defr;
  const pog = T <= 0 && T > -9, slon = Math.max(0, Math.sin((h - 7.7) / 8.1 * Math.PI)) * (h > 7.7 && h < 15.8 ? 1 : 0), pv = slon * (pog ? 700 : 5200);
  return { h, T, strata, tOut: T, tw, tr: tw - (grz ? 5 : 3), hz: run ? (defr ? 60 : cw ? 66 : sat(24, 26 + (q - 3.2) * 13, 90)) : 0, moc, q: defr ? 0 : run ? q : 0, cop: grz || cw ? cop : null, cwu: w === 'cwu' ? 47 : cwuT(h), bufor: 24 + .6 * (20 - T) - 1.5, kal: 24 + .6 * (20 - T) - 3, podl: sat(24, 22 + .33 * (20 - T), 34), dom: 21 + Math.sin(h / 24 * 6.2832) * .2,
    pv, cw, run, defr, off: false, blad: w === 'alarm' ? 'p' : null, pk: grz, pp: grz, tTl: run ? tw + 22 + (run ? 6 : 0) : null, tPar: T - 6, went: defr || !run ? 0 : Math.round((420 + q * 45) / 10) * 10, snieg: pog, deszcz: false, chmury: pog, bialo: T <= 0, godz: h, szer: 50, przep: w === 'alarm' ? .5 : 1.6, szron: 0 };
}
// koszt doby przy danej średniej temperaturze: krok 5 minut, dwie strefy cen
let doba = [], dobaT = null;
function przelicz(T0) { if (dobaT === T0) return; dobaT = T0; let z = 0; doba = Array.from({ length: 289 }, (_, i) => { const h = Math.min(23.99, i / 12), s = licz(h, T0 + wah(h)); const w = z; z += s.moc / 12000 * (tanio(h) ? TANIA : DROGA); return w; }); }

// --- stan strony ---
const st = { h: 17.6, T0: -4, w: null, graj: false, od: 0 }; let sc = null, akt = 'dom', wycieczka = null, pop = 0, ost = 0;
const temp = () => sat(-20, st.T0 + wah(st.h), 15);
function opis(o) {
  if (st.w === 'alarm') return ['Alarm', 'Woda płynie za wolno, a telefon już o tym wie.'];
  if (o.defr) return ['Odszrania się', 'Zrzuca lód z jednostki na dworze. To normalne i trwa kilka minut.'];
  if (!o.run) return ['Odpoczywa', `Na dworze ${f(o.T)}°, w domu jest dość ciepło.`];
  if (o.cw) return ['Grzeje wodę', `W bojlerze jest już ${f(o.cwu)}°.`];
  return ['Grzeje dom', `Z 1 kWh prądu robi teraz ${f(o.cop, 1)} kWh ciepła.`];
}
const wpisz = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
function rysuj() {
  przelicz(Math.round(st.T0 * 2) / 2); const o = licz(st.h, temp(), st.w); if (st.w === 'defr') { const t = (performance.now() - st.od) / 1000; o.szron = sat(0, 1 - (t - 2) / 7, 1); if (t > 11) { st.w = null; znacz(null); } }
  const [a, b] = opis(o); wpisz('ty', a); wpisz('zd', b); $('sc').classList.toggle('jasno', o.h > 8.6 && o.h < 15 && !tel());
  wpisz('kCop', o.cop ? f(o.cop, 1) : '–'); wpisz('kMoc', `${f(o.moc / 1000, 1)} kW`); wpisz('kQ', `${f(o.q, 1)} kW`); const i = Math.min(288, Math.floor(st.h * 12)); wpisz('kZl', `${f(st.graj ? doba[i] : doba[288], st.graj ? 2 : 0)} zł`); wpisz('kZlO', st.graj ? 'koszt od północy' : 'koszt całej doby');
  const g = Math.floor(st.h), m = Math.floor((st.h % 1) * 12) * 5; wpisz('vH', `${g}:${String(m).padStart(2, '0')}`); wpisz('vT', `${o.T < -.5 ? '−' : ''}${f(Math.abs(Math.round(o.T)))}°`); if (document.activeElement !== $('sH') || st.graj) $('sH').value = st.h; $('sT').value = temp(); $('sH').style.setProperty('--p', st.h / 24 * 100 + '%'); $('sT').style.setProperty('--p', (temp() + 20) / 35 * 100 + '%');
  if (!sc) return; sc.stan(o); const u = (k, v) => { const e = pd[k]; if (e.dataset.v !== v) { e.dataset.v = v; e.lastChild.textContent = v; e._w = 0; } };
  u('tdom', `${f(o.dom, 1)}°`); u('pompa', `${f(o.moc / 1000, 1)} kW`); u('bufor', `${f(o.bufor)}°`); u('bojler', `${f(o.cwu)}°`); u('kal', o.pk ? `${f(o.kal)}°` : 'stoją'); u('podl', o.pp ? `${f(o.podl)}°` : 'stoi'); u('pv', o.pv > 60 ? `${f(o.pv / 1000, 1)} kW` : 'śpią'); u('spr', o.run ? `${f(o.hz)} Hz, ${f(o.tTl)}°` : 'stoi'); u('went', o.went ? `${f(o.went)} obr./min` : 'stoi'); u('par', o.szron > .3 ? 'oblodzony' : `${o.tPar < -.5 ? '−' : ''}${f(Math.abs(o.tPar))}°`); u('wym', `${f(o.q, 1)} kW`);
}
const pd = {}, P3 = { tdom: 'W domu', pompa: 'Pompa bierze', bufor: 'Bufor', bojler: 'Bojler', kal: 'Grzejniki', podl: 'Podłogówka', pv: 'Panele', spr: 'Sprężarka', went: 'Wentylator', par: 'Parownik', wym: 'Oddaje ciepło wodzie' };
const KIEDY = { daleko: [], dom: ['tdom', 'pompa', 'bufor', 'bojler', 'kal', 'podl', 'pv'], kotlownia: ['bufor', 'bojler'], pompa: ['spr', 'went', 'par', 'wym'] };
function etykiety(w, a, W, H) {
  const zaj = [], lst = a === 'dom' && W < 700 ? ['tdom', 'pompa', 'pv'] : KIEDY[a], gora = W < 700 ? 228 : 90, dol = H - $('pul').offsetHeight - (W < 700 ? 6 : 26);
  for (const k in pd) { const b = pd[k], ok = lst.includes(k) && gotowe; b.classList.toggle('on', ok); if (!ok) continue; const bw = b._w || (b._w = b.offsetWidth), x = sat(bw / 2 + 8, w[k][0], W - bw / 2 - 8); let y = w[k][1]; for (const z of zaj) if (Math.abs(z.x - x) < (z.w + bw) / 2 + 4 && Math.abs(z.y - y) < 54) y = z.y + (y >= z.y ? 56 : -56); y = sat(gora, y, dol); zaj.push({ x, y, w: bw }); b.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
}
let gotowe = false;
const kam = (n) => { akt = n; sc && sc.kamera(n); document.querySelectorAll('[data-k]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === n)); };
const znacz = (n) => document.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === n));
const graj = (x) => { st.graj = x; $('graj').textContent = x ? '❚❚' : '▶'; $('graj').setAttribute('aria-label', x ? 'Zatrzymaj dobę' : 'Odtwórz całą dobę'); };
function scenka(n) {
  graj(false); st.w = null; $('alarm').classList.remove('on'); const T = (t) => { st.T0 = t - wah(st.h); };
  if (n === 'mroz') { st.h = 21.5; T(-15); kam('dom'); } if (n === 'slonce') { st.h = 12.2; T(7); kam('dom'); } if (n === 'cwu') { st.w = 'cwu'; kam('kotlownia'); }
  if (n === 'lod') { if (temp() > 3 || temp() < -8) T(-2); st.w = 'defr'; st.od = performance.now(); kam('pompa'); } if (n === 'alarm') { st.w = 'alarm'; kam('dom'); $('alarm').classList.add('on'); }
  znacz(n); rysuj();
}
// --- oprowadzanie ---
const KROKI = [
  [5200, 'To przykładowy dom z pompą ciepła. Każda liczba na ekranie to odczyt.', () => { st.h = 17.6; st.T0 = -4 - 0; st.w = null; znacz(null); kam('dom'); }],
  [6200, 'Zaglądamy do środka pompy: sprężarka, wentylator i czynnik, który zbiera ciepło z mrozu.', () => kam('pompa')],
  [9500, 'Lód na lamelach? Pompa sama go zrzuca, a ty wiesz, że to nie awaria.', () => scenka('lod')],
  [6000, 'Kotłownia: widać, kiedy grzeje dom, a kiedy wodę do kąpieli.', () => scenka('cwu')],
  [6500, 'Idzie mróz. Pompa bierze więcej prądu i od razu widzisz, ile to kosztuje.', () => scenka('mroz')],
  [13000, 'Cała doba w kilkanaście sekund, z rachunkiem w złotówkach.', () => { znacz(null); st.w = null; st.T0 = -1; st.h = 0; kam('dom'); graj(true); }],
  [6000, 'A gdy coś się psuje, telefon mówi o tym pierwszy.', () => { st.h = 18; scenka('alarm'); }],
];
function stopWyc() { if (!wycieczka) return; clearTimeout(wycieczka.t); wycieczka = null; document.body.classList.remove('wyc'); $('opr').textContent = 'Oprowadź mnie'; graj(false); }
function krok(i) { if (i >= KROKI.length) { stopWyc(); scenka(null); st.h = 17.6; st.T0 = -4; kam('dom'); $('koniec').classList.add('on'); return; } const [ms, t, fn] = KROKI[i]; fn(); wpisz('wyT', t); $('wyP').style.width = (i + 1) / KROKI.length * 100 + '%'; wycieczka = { t: setTimeout(() => krok(i + 1), ms) }; }
$('opr').onclick = () => { if (wycieczka) return stopWyc(); $('koniec').classList.remove('on'); document.body.classList.add('wyc'); $('opr').textContent = 'Zakończ'; krok(0); };
$('konX').onclick = () => $('koniec').classList.remove('on');
document.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { stopWyc(); kam(b.dataset.k); }; });
document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { stopWyc(); scenka(b.getAttribute('aria-pressed') === 'true' ? (b.blur(), null) : b.dataset.s); }; });
$('sH').oninput = (e) => { stopWyc(); graj(false); const t = temp(); st.h = Math.min(23.99, +e.target.value); if (!st.w) st.T0 = st.T0; void t; rysuj(); };
$('sT').oninput = (e) => { stopWyc(); st.T0 = +e.target.value - wah(st.h); if (st.w === 'defr') st.w = null; znacz(st.w === 'cwu' ? 'cwu' : st.w === 'alarm' ? 'alarm' : null); rysuj(); };
$('graj').onclick = () => { stopWyc(); st.w = null; znacz(null); $('alarm').classList.remove('on'); if (st.h > 23.5) st.h = 0; if (akt !== 'dom') kam('dom'); graj(!st.graj); };
function petla(t) { requestAnimationFrame(petla); const dt = Math.min(.1, (t - pop) / 1000); pop = t; if (st.graj) { st.h += dt * 2; if (st.h >= 23.99) { st.h = 23.99; graj(false); } } if (st.graj || t - ost > 120) { ost = t; rysuj(); } }

for (const k in P3) { const b = document.createElement('div'); b.className = 'pd'; b.innerHTML = `${P3[k]}<b></b>`; $('sc').appendChild(b); pd[k] = b; }
rysuj(); requestAnimationFrame(petla);
import('./scena.js').then((m) => {
  sc = m.zrobScene($('plotno'), { przes: (w, h) => { const p = $('pul').offsetHeight; return [0, w < 760 ? (p - 150) / 2 : p / 2 - 34]; }, zapas: (w, h) => w < 760 ? 1 : h / Math.max(320, h - $('pul').offsetHeight - 40) });
  sc.punkty(etykiety); sc.kamera(spokoj ? 'dom' : 'daleko', true); rysuj(); document.body.classList.add('jest'); setTimeout(() => { if (!wycieczka && akt === 'dom') sc.kamera('dom'); setTimeout(() => { gotowe = true; document.body.classList.add('gotowe'); }, spokoj ? 0 : 1500); }, 350); window.demo = { st, scenka, kam, graj, krok, rysuj, sc };
}).catch((e) => { console.warn('Bez 3D:', e); document.body.classList.add('bez3d', 'gotowe'); });
