// Strona główna Pompa w HA: menu, scena 3D sterowana przewijaniem, panele, cennik, quiz.
const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];
const spokoj = matchMedia('(prefers-reduced-motion:reduce)').matches, sat = (a, x, b) => Math.max(a, Math.min(b, x));
const f = (v, d = 0) => v.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d }), st = (t) => `${t < -.5 ? '−' : ''}${f(Math.abs(Math.round(t)))}°`;

/* ---------- opowieść: dom 3D ---------- */
{
  // ten sam wzór, co w /demo/: przykładowy dom, ok. 6,5 kW przy −15°
  const TANIA = .73, DROGA = 1.07, wah = (h) => 3 * Math.cos((h - 14.5) / 24 * 6.2832), tanio = (h) => h >= 22 || h < 6 || (h >= 13 && h < 15), cwuG = (h) => h >= 13 && h < 13.8 || h >= 4.5 && h < 5.1;
  const cwuT = (h) => h < 4.5 ? 46.4 - h * .33 : h < 5.1 ? 45 + (h - 4.5) * 5 : h < 13 ? 48 - (h - 5.1) * .35 : h < 13.8 ? 45.2 + (h - 13) * 6 : 50 - (h - 13.8) * .35;
  const licz = (h, T, w) => {
    const strata = Math.max(0, .2 * (20 - T) - .5), cykl = strata >= 3.2 || (h % 3) / 3 < strata / 3.2, cw = w === 'cwu' || (!w && cwuG(h)), defr = w === 'defr', run = cw || defr || cykl, tw = cw ? sat(40, cwuT(h) + 6, 56) : 24 + .6 * (20 - T);
    const cop = .47 * (tw + 277) / (tw + 10 - T) * (T > -7 && T < 4 ? .93 : 1), q = cw ? sat(4, 7.2 + T * .08, 8) : Math.max(3.2, strata), moc = run ? (defr ? 900 : q / cop * 1000) : 12, grz = run && !cw && !defr, pog = T <= 0 && T > -9;
    return { T, tOut: T, tw, tr: tw - (grz ? 5 : 3), hz: run ? (defr ? 60 : cw ? 66 : sat(24, 26 + (q - 3.2) * 13, 90)) : 0, moc, q: defr || !run ? 0 : q, cwu: w === 'cwu' ? 47 : cwuT(h), bufor: 22.5 + .6 * (20 - T), kal: 21 + .6 * (20 - T), podl: sat(24, 22 + .33 * (20 - T), 34), dom: 21 + Math.sin(h / 24 * 6.2832) * .2, pv: 0, cw, run, defr, off: false, blad: null, pk: grz, pp: grz, tTl: run ? tw + 28 : null, tPar: T - 6, went: defr || !run ? 0 : Math.round((420 + q * 45) / 10) * 10, snieg: pog, deszcz: false, chmury: pog, bialo: T <= 0, godz: h, szer: 50, przep: 1.6, szron: 0 };
  };
  const doba = (T0) => { let z = 0; for (let i = 0; i < 288; i++) { const h = i / 12, s = licz(h, T0 + wah(h)); z += s.moc / 12000 * (tanio(h) ? TANIA : DROGA); } return z; };

  const opow = $('#hero'), krokE = $$('.krok'), el = $('#scena'), et = $('#et'), pion = (w, h) => h > 500 ? w <= 800 || (w <= 1060 && h > w) : h > w, male = () => pion(innerWidth, innerHeight);
  const N = { tdom: 'W domu', pompa: 'Pompa bierze', bufor: 'Bufor', bojler: 'Bojler', podl: 'Podłogówka', spr: 'Sprężarka', went: 'Wentylator', par: 'Parownik', wym: 'Oddaje ciepło wodzie' };
  const pd = Object.fromEntries(Object.keys(N).map((k) => { const s = document.createElement('span'); s.append(N[k]); s.append(document.createElement('b')); et.append(s); return [k, s]; }));
  const KROKI = [
    { kam: 'dom', h: 17.6, T: -2, lab: ['pompa', 'tdom', 'podl', 'bufor'] },
    { kam: 'pompa', h: 17.6, T: -2, lab: ['spr', 'went', 'par', 'wym'] },
    { kam: 'pompa', h: 17.6, T: -2, w: 'defr', lab: ['par', 'spr'] },
    { kam: 'kotlownia', h: 17.6, T: -2, w: 'cwu', lab: ['bufor', 'bojler'] },
    { kam: 'dom', h: 21.5, T: -4, lab: ['pompa', 'tdom', 'podl'] },
  ];
  let sc = null, ak = -1, cel = -4, T4 = -4, zOd = 0, ostZ = '';
  const stanS = () => { const k = KROKI[ak < 0 ? 0 : ak], o = licz(k.h, ak === 4 ? T4 : k.T, k.w); if (k.w === 'defr') o.szron = sat(0, 1 - ((performance.now() - zOd) / 1000 - 1.6) / 8, 1); return o; };
  const wpisz = () => {
    const o = stanS(); if (sc) sc.stan(o);
    const w = { tdom: `${f(o.dom, 1)}°`, pompa: `${f(o.moc / 1000, 1)} kW`, bufor: `${f(o.bufor)}°`, bojler: `${f(o.cwu)}°`, podl: o.pp ? `${f(o.podl)}°` : 'stoi', spr: `${f(o.hz)} Hz`, went: o.went ? `${f(o.went)} obr./min` : 'stoi', par: o.szron > .3 ? 'oblodzony' : o.defr ? 'czysty' : st(o.tPar), wym: `${f(o.q, 1)} kW` };
    for (const k in w) if (pd[k].dataset.v !== w[k]) { pd[k].dataset.v = w[k]; pd[k].lastChild.textContent = w[k]; pd[k]._w = 0; }
    if (ak === 4) { const z = `${st(T4)}|${f(doba(T4))} zł`; if (z !== ostZ) { ostZ = z; [$('#kT').textContent, $('#kZ').textContent] = z.split('|'); } }
  };
  const ustaw = (i) => { if (i === ak) return; const byl = ak; ak = i; krokE.forEach((k, j) => { k.classList.toggle('on', j === i); k.inert = j !== i; }); if (KROKI[i].w === 'defr') zOd = performance.now(); if (sc && (byl < 0 || KROKI[byl].kam !== KROKI[i].kam)) sc.kamera(KROKI[i].kam); wpisz(); };
  const przew = () => { const g = opow.getBoundingClientRect(), p = sat(0, -g.top / (g.height - innerHeight), 1) * 5.2; ustaw(Math.min(4, Math.floor(p))); cel = -4 - sat(0, (p - 4.1) / .95, 1) * 14; };
  addEventListener('scroll', przew, { passive: true }); addEventListener('resize', przew); przew();
  let licznik = 0; setInterval(() => { if (document.hidden) return; if (ak === 4 && Math.abs(cel - T4) > .05) { T4 += spokoj ? cel - T4 : (cel - T4) * .16; wpisz(); } else if (ak === 2 || ++licznik % 20 === 0) wpisz(); }, 60);

  const etyk = (w, a, W, H) => {
    const m = male(), lst = a === (KROKI[ak] || {}).kam ? KROKI[ak].lab : [], zaj = [], gora = m ? H * .47 : 84, dol = H - (m ? 78 : 54), lewo = m ? 8 : (a === 'dom' ? W * .4 : W * .45);
    for (const k in pd) {
      const b = pd[k], ok = lst.includes(k) && !(m && ak === 0 && k !== 'pompa' && k !== 'tdom'); b.classList.toggle('on', ok); if (!ok) continue;
      const bw = b._w || (b._w = b.offsetWidth), x = sat(lewo + bw / 2, w[k][0], W - bw / 2 - 8); let y = w[k][1]; for (const z of zaj) if (Math.abs(z.x - x) < (z.w + bw) / 2 + 6 && Math.abs(z.y - y) < 58) y = z.y + (y >= z.y ? 60 : -60);
      y = sat(gora + 50, y, dol); zaj.push({ x, y, w: bw }); b.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  };
  const start = async () => {
    try {
      const m = await import('../demo/scena.js');
      sc = m.zrobScene(el, { przes: (w, h) => pion(w, h) ? [0, -h * (h < 720 ? .245 : .2)] : [-w * .225, -h * .03], zapas: (w, h) => pion(w, h) ? (h < 720 ? 1.2 : 1.06) : 1.42 });
      wpisz(); sc.kamera(KROKI[ak].kam, true); sc.punkty(etyk); el.classList.add('jest'); $('canvas', el).style.pointerEvents = 'none';
    } catch (e) { console.warn('Scena 3D niedostępna, zostaje zdjęcie.', e); et.hidden = true; }
  };
  (window.requestIdleCallback || ((g) => setTimeout(g, 200)))(start, { timeout: 1200 });
}

/* ---------- panele ---------- */
{
  const a = $$('.opisy article'), e = $$('.ekran>*'), graj = (v, x) => { if (x && !spokoj) v.play().catch(() => {}); else v.pause(); };
  const io = new IntersectionObserver((w) => w.forEach((x) => { if (!x.isIntersecting || innerWidth <= 800) return; const i = +x.target.dataset.e; a.forEach((y, j) => y.classList.toggle('on', i === j)); e.forEach((y, j) => { y.classList.toggle('on', i === j); if (y.play) graj(y, i === j); }); }), { rootMargin: '-48% 0px -48% 0px' }); a.forEach((x) => io.observe(x));
  const v = $('.opisy video'); new IntersectionObserver((w) => graj(v, w[0].isIntersecting && innerWidth <= 800), { threshold: .4 }).observe(v);
}

/* ---------- cennik, kotwice, quiz ---------- */
{ const z = $('#zestaw'); $$('.przel button', z).forEach((b) => b.addEventListener('click', () => { z.dataset.w = b.dataset.w; $$('.przel button', z).forEach((x) => x.setAttribute('aria-pressed', x === b)); })); }
{ const STARE = { film: 'hero', gora: 'hero', demo: 'hero', 'przed-po': 'wyniki', co: 'panel', grupa: 'zgodnosc', 'grupa-marki': 'zgodnosc', partner: 'uslugi' }, s = STARE[location.hash.slice(1)]; if (s && s !== 'hero') location.replace('#' + s);
  const o = () => { const d = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!d) return; if (d.tagName === 'DETAILS') d.open = true; const r = d.closest('details'); if (r) r.open = true; }; addEventListener('hashchange', o); o(); document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) o(); }); }
{ const RM=spokoj;
const st={},wynik=document.getElementById('wynik');
const GH='https://github.com/WoleOze/rotenso-midea-modbus-ha',KONF='#ceny',PRO='https://buy.stripe.com/3cIeVd9SIgVa9rS6aL3Je03';
const R={
  brakHA:['Najpierw Home Assistant','Bez Home Assistant ten pakiet nie ma na czym działać. Postaw HA (np. Raspberry Pi albo Home Assistant Green), dodaj integrację Midea i wróć tu. Start czeka za darmo.',[['Jak zainstalować Home Assistant →','https://www.home-assistant.io/installation/','b1']]],
  innaPompa:['Start, ale najpierw zapytaj','Pakiet działa na płycie Midea M-Thermal ze sterownikiem z zaciskami H1/H2 (Rotenso Aquami, Kaisai Arctic, Galmet Prima i inne z listy zgodności). Rotenso Airmi, Kaisai KHX i Galmet Airmax3 nie pasują, a dla Windmi i Heatmi program czeka na pierwsze sprawdzenie na prawdziwej pompie. Nie wiesz, czy to twoja? Zapytaj mailem, zanim cokolwiek kupisz. Start i tak sprawdzisz za darmo.',[['Zapytaj mailem','mailto:pompa@woleoze.pl?subject=Czy%20moja%20pompa%20pasuje%3F&body=Marka%20i%20model%20pompy%3A%0AZdj%C4%99cie%20ekranu%20menu%2017.2%20i%20ty%C5%82u%20sterownika%20%28w%20za%C5%82%C4%85czniku%29%3A%0A','b1'],['Start za darmo',GH,'b2']]],
  start:['Start za darmo, potem Pro','Lubisz sam podpinać i sprawdzać. Zacznij od karty Start, uruchom moduł do odczytu. Gdy zobaczysz, że wszystko gada, dokup Pro za 149 zł: nastawy, koszty, raport, harmonogram CWU.',[['Pobierz Start za darmo',GH,'b1'],['Pro · 149 zł',PRO,'b2']]],
  konf:['Zestaw gotowy do podpięcia','Masz HA i pasującą pompę, a nie chcesz tracić wieczorów na ESPHome i YAML. Zestaw przychodzi wgrany i przetestowany: podpinasz dwie żyły, Home Assistant sam wykrywa moduł, a dodatek robi panele.',[['Wybierz zestaw · od 499 zł',KONF,'b1'],['Najpierw Start za darmo',GH,'b2']]]
};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function pokazW(k){const [h,p,bt]=R[k];wynik.innerHTML='<span class="nadt">Twoja droga</span><h3>'+esc(h)+'</h3><p>'+esc(p)+'</p><div class="btns">'+bt.map(b=>'<a class="b '+b[2]+'" href="'+b[1]+'"'+(/^http/.test(b[1])?' target="_blank" rel="noopener"':'')+'>'+esc(b[0])+'</a>').join('')+'</div>';const r=wynik.getBoundingClientRect();if(r.top>innerHeight-120||r.bottom<0)wynik.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}
function oblicz(){
  document.querySelectorAll('.py').forEach(p=>p.classList.toggle('off',st.ha==='nie'&&p.dataset.py!=='ha'));
  if(st.ha==='nie')return pokazW('brakHA');
  if(st.pompa==='nie')return pokazW('innaPompa');
  if(st.ha==='tak'&&st.pompa==='tak'&&st.sam)return pokazW(st.sam==='tak'?'start':'konf');
  const zostalo=['ha','pompa','sam'].filter(k=>!st[k]).length;
  wynik.innerHTML='<span class="nadt">Twoja droga</span><h3>Jeszcze '+zostalo+(zostalo===1?' pytanie':' pytania')+'</h3><p>Na podstawie trzech odpowiedzi polecę jedną z dróg: Start, Pro albo zestaw gotowy do podpięcia.</p>';
}
document.querySelectorAll('.py').forEach(p=>p.querySelectorAll('.qb').forEach(b=>b.addEventListener('click',()=>{
  st[p.dataset.py]=b.dataset.v;p.querySelectorAll('.qb').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));oblicz()})));
}
