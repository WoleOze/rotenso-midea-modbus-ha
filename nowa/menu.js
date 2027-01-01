// Pompa w HA: menu wspólne dla całej strony.
const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];

/* ---------- menu ---------- */
{
  const gora = $('#gora'), mb = $$('.mb[aria-controls]'), zas = document.createElement('div'); zas.className = 'zaslona'; document.body.append(zas);
  let t = 0; const mysz = matchMedia('(hover:hover)').matches;
  const otworz = (b) => { clearTimeout(t); mb.forEach((x) => { const o = x === b; x.setAttribute('aria-expanded', o); document.getElementById(x.getAttribute('aria-controls')).hidden = !o; }); gora.classList.toggle('otw', !!b); zas.classList.toggle('on', !!b); };
  const zaChwile = () => { clearTimeout(t); t = setTimeout(() => otworz(null), 260); };
  mb.forEach((b) => {
    const m = document.getElementById(b.getAttribute('aria-controls')); let odMyszy = 0;
    b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') === 'true'; if (o && performance.now() - odMyszy < 500) return; otworz(o ? null : b); });
    if (mysz) { b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => { odMyszy = performance.now(); otworz(b); }, $('.mb[aria-expanded=true]') ? 0 : 110); }); b.addEventListener('pointerleave', zaChwile); m.addEventListener('pointerenter', () => clearTimeout(t)); m.addEventListener('pointerleave', zaChwile); }
    m.addEventListener('click', (e) => { if (e.target.closest('a')) otworz(null); });
  });
  gora.addEventListener('focusout', (e) => { if (e.relatedTarget && !gora.contains(e.relatedTarget)) otworz(null); });
  document.addEventListener('pointerdown', (e) => { if (!gora.contains(e.target)) otworz(null); });
  const ham = $('#ham'), tel = $('#tel'), telUst = (o) => { tel.hidden = !o; ham.setAttribute('aria-expanded', o); ham.setAttribute('aria-label', o ? 'Zamknij menu' : 'Otwórz menu'); document.documentElement.style.overflow = o ? 'hidden' : ''; gora.classList.toggle('otw', o); };
  ham.addEventListener('click', () => telUst(tel.hidden)); tel.addEventListener('click', (e) => { if (e.target.closest('a')) telUst(false); });
  $$('details', tel).forEach((d) => d.addEventListener('toggle', () => { if (d.open) $$('details', tel).forEach((x) => { if (x !== d) x.open = false; }); }));
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; const b = $('.mb[aria-expanded=true]'); otworz(null); if (b) b.focus(); if (!tel.hidden) { telUst(false); ham.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 1060 && !tel.hidden) telUst(false); });
  const hero = $('#hero'), tlo = () => gora.classList.toggle('tlo', scrollY > (hero ? hero.offsetHeight - innerHeight * 1.05 : 8)); addEventListener('scroll', tlo, { passive: true }); tlo();
}


/* ---------- spis treści na podstronach: zaznacza czytany rozdział ---------- */
{
  const linki = $$('.bok a[href^="#"]'), cele = linki.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  if (linki.length) { let p = 0; const licz = () => { p = 0; let k = 0; cele.forEach((c, i) => { if (c && c.getBoundingClientRect().top < 160) k = i; }); linki.forEach((a, i) => a.classList.toggle('tu', i === k)); }; addEventListener('scroll', () => { if (!p) p = requestAnimationFrame(licz); }, { passive: true }); licz(); }
}
