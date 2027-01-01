// Wyszukiwarka modelu pompy. Dane = docs/zgodnosc.md; przy zmianie listy popraw też tutaj.
(function () {
  var norm = function (s) { return String(s).toLowerCase().replace(/ł/g, 'l').replace(/[^a-z0-9]/g, ''); };
  var B = '/blog/';
  // kolejność ma znaczenie: najpierw wyjątki (nie pasuje, testy), potem ogólne serie
  var R = [
    ['airmi', 'nie', 'Rotenso Airmi'],
    ['khx|khy|pc4003', 'nie', 'Kaisai KHX / KHY', B + 'kaisai-khx-khy-home-assistant/'],
    ['thermatec', 'nie', 'Thermatec', B + 'thermatec-pompa-ciepla-home-assistant/'],
    ['kospel|hpmi|hpmo', 'nie', 'Kospel', B + 'kospel-pompa-ciepla-home-assistant/'],
    ['hewalex|pcco', 'nie', 'Hewalex', B + 'hewalex-pompa-ciepla-home-assistant/'],
    ['airmax', 'nie', 'Galmet Airmax'],
    ['vitocal|viessmann', 'nie', 'Viessmann'],
    ['magisprov|magiscombov', 'nie', 'Immergas Magis Pro V2 / Combo V2'],
    ['windmi', 'test', 'Rotenso Windmi'],
    ['heatmi', 'test', 'Rotenso Heatmi'],
    ['kjrh120l|arcticr290|aquantia|kolorow', 'test', 'Midea z kolorowym panelem (R290)'],
    ['thermav|^lg|lgtherma', 'test', 'LG Therma V', B + 'lg-therma-v-home-assistant/'],
    ['panasonic|aquarea|^whu|^whm', 'inne', 'Panasonic Aquarea', B + 'panasonic-aquarea-home-assistant/'],
    ['nibe.*(s1155|s1255|s2125|s320|smos|serias)|^s(1155|1255|2125|320)', 'inne', 'NIBE seria S', B + 'nibe-seria-s-home-assistant/'],
    ['ecodan|mitsubishielectric', 'inne', 'Mitsubishi Ecodan', B + 'mitsubishi-ecodan-home-assistant/'],
    ['vaillant|arotherm', 'inne', 'Vaillant aroTHERM', B + 'vaillant-arotherm-home-assistant/'],
    ['daikin|altherma', 'inne', 'Daikin Altherma (4 albo 3 z EKRHH)', B + 'daikin-altherma-home-assistant/'],
    ['haier', 'brak', 'Haier', B + 'haier-pompa-ciepla-home-assistant/'],
    ['samsung', 'brak', 'Samsung EHS', B + 'samsung-ehs-home-assistant/'],
    ['gree|versati', 'brak', 'Gree Versati', B + 'gree-versati-home-assistant/'],
    ['^tcl', 'brak', 'TCL', B + 'tcl-pompa-ciepla-home-assistant/'],
    ['aquami|^aqm|rotensoaqm', 'tak', 'Rotenso Aquami', B + 'rotenso-aquami-home-assistant/'],
    ['mhc|mha|mthermal|hba(60|100|160)', 'tak', 'Midea M-Thermal R32', B + 'midea-m-thermal-home-assistant/'],
    ['khc|kha|kaisaiarctic', 'tak', 'Kaisai Arctic (czarno-biały panel)', B + 'kaisai-arctic-home-assistant/'],
    ['galmetprima|^prima', 'tak', 'Galmet Prima', B + 'galmet-prima-home-assistant/'],
    ['modena|dedietrich|awhp', 'tak', 'De Dietrich Modena Mono 2', B + 'de-dietrich-modena-home-assistant/'],
    ['york|^ykf', 'tak', 'York YKF', B + 'york-ykf-home-assistant/'],
    ['magism|immergasm(14|30)', 'tak', 'Immergas Magis M', B + 'immergas-magis-m-home-assistant/'],
    ['netsu', 'tak', 'Netsu (Klima-Therm)', B + 'netsu-pompa-ciepla-home-assistant/'],
    ['mitsui|vivax|hyundai|kosner', 'tak', 'Mitsui, Vivax / Hyundai, Kosner', B + 'mitsui-vivax-kosner-home-assistant/'],
    ['riello|nxhm', 'chyba', 'Riello NXHM', B + 'beretta-hydro-unit-m-home-assistant/'],
    ['beretta|hydrounit|a2whpr32m', 'tak', 'Beretta Hydro Unit M', B + 'beretta-hydro-unit-m-home-assistant/'],
    ['ferroli|omnia', 'chyba', 'Ferroli Omnia 3.2', B + 'ferroli-omnia-home-assistant/'],
    ['clivet|wisan', 'chyba', 'Clivet EDGE', B + 'clivet-edge-home-assistant/'],
    ['lennox|lvhps', 'chyba', 'Lennox LV-HPS', B + 'lennox-pompa-ciepla-home-assistant/'],
    ['airwell|wellea', 'chyba', 'Airwell Wellea', B + 'airwell-wellea-home-assistant/'],
    ['baxi|inventor|^hp40|atmh', 'chyba', 'Baxi / Inventor', B + 'baxi-inventor-home-assistant/'],
    ['sinclair|swc120', 'chyba', 'Sinclair', B + 'sinclair-pompa-ciepla-home-assistant/'],
    ['kjrh120|kjr120', 'tak', 'sterownik Midea z czarno-białym ekranem'],
    ['^rotenso$', 'dopisz', 'Rotenso', '', 'Dopisz serię: Aquami, Windmi, Heatmi albo Airmi.'],
    ['^kaisai$', 'dopisz', 'Kaisai', '', 'Dopisz serię: Arctic albo KHX.'],
    ['^midea$', 'dopisz', 'Midea', '', 'Dopisz model z tabliczki, np. MHC-V10W, albo „kolorowy panel”.'],
    ['^galmet$', 'dopisz', 'Galmet', '', 'Dopisz serię: Prima albo Airmax.'],
    ['^immergas$', 'dopisz', 'Immergas', '', 'Dopisz serię: Magis M albo Magis Pro.'],
    ['^nibe', 'dopisz', 'NIBE', B + 'nibe-seria-s-home-assistant/', 'Obsługujemy serię S (np. S1155, S2125). Dopisz model.']
  ];
  var mail = function (t, q) { return 'mailto:pompa@woleoze.pl?subject=' + encodeURIComponent(t) + '&body=' + encodeURIComponent('Marka i model pompy: ' + q + '\n'); };
  var W = {
    tak: ['✅ Działa', 'Potwierdzone na tej rodzinie pomp. Sprawdź jeszcze, czy w menu serwisanta masz pozycję 17.2.', function () { return [['bzl', '#ceny', 'Zobacz zestawy'], ['b2', '#start', 'Najpierw sprawdzę za darmo']]; }],
    chyba: ['🟡 Powinno działać', 'Ta sama płyta Midea według dokumentów producenta, ale nikt jeszcze nie potwierdził. Napisz przed zakupem.', function (q) { return [['bzl', mail('Czy moja pompa pasuje?', q), 'Zapytaj przed zakupem'], ['b2', '/sprawdz/', 'Sprawdź po zdjęciu tabliczki']]; }],
    test: ['🧪 Jeszcze nie wiemy', 'Program jest napisany, ale nikt go nie podłączył do prawdziwej pompy, więc zestawu na nią nie sprzedajemy. Szukamy testerów.', function (q) { return [['bzl', mail('Zgłoszenie do testów: Pompa w HA', q), 'Zgłaszam się na testera']]; }],
    inne: ['🔌 Karty Pro na Twojej integracji (w testach)', 'Bez naszego modułu. Sprawdzone na symulatorach, jeszcze nie u klienta. Napisz, jaką masz integrację, zanim kupisz klucz.', function (q) { return [['bzl', mail('Inna marka: Pompa w HA', q), 'Napisz przed zakupem']]; }],
    nie: ['❌ Nie pasuje', 'To inna platforma sterowania. Nie kupuj zestawu pod tę pompę.', function (q) { return [['b2', mail('Czy będzie obsługa mojej pompy?', q), 'Daj znać, jak będzie']]; }],
    brak: ['⏳ Jeszcze nie obsługujemy', 'Nie mamy dziś gotowego rozwiązania dla tej marki.', function (q) { return [['b2', mail('Czy będzie obsługa mojej pompy?', q), 'Daj znać, jak będzie']]; }],
    dopisz: ['✏️ Potrzebuję modelu', '', function () { return [['b2', '/sprawdz/', 'Sprawdź po zdjęciu tabliczki']]; }],
    nieznana: ['🔎 Nie mam tego na liście', 'Wrzuć zdjęcie tabliczki, a odpowiedź dostaniesz od razu.', function (q) { return [['bzl', '/sprawdz/', 'Sprawdź po zdjęciu tabliczki'], ['b2', mail('Czy moja pompa pasuje?', q), 'Napisz do nas']]; }]
  };
  function znajdz(q) {
    var n = norm(q);
    if (n.length < 2) return null;
    for (var i = 0; i < R.length; i++) if (new RegExp(R[i][0]).test(n)) return { st: R[i][1], nazwa: R[i][2], url: R[i][3] || '', opis: R[i][4] || W[R[i][1]][1] };
    return n.length < 3 ? null : { st: 'nieznana', nazwa: '', url: '', opis: W.nieznana[1] };
  }
  if (typeof module !== 'undefined') { module.exports = znajdz; return; }
  var pole = document.getElementById('model'), wyn = document.getElementById('model-wynik');
  if (!pole) return;
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  function pokaz() {
    var q = pole.value.trim(), r = znajdz(q);
    wyn.textContent = '';
    wyn.className = 'mw' + (r ? ' on ' + r.st : '');
    if (!r) return;
    wyn.appendChild(el('b', '', W[r.st][0] + (r.nazwa ? ': ' + r.nazwa : '')));
    wyn.appendChild(el('p', '', r.opis));
    var d = el('div', 'btns');
    W[r.st][2](q).forEach(function (k) { var a = el('a', 'b bm ' + k[0], k[2]); a.href = k[1]; d.appendChild(a); });
    if (r.url) { var a = el('a', 'b bm b2', 'Poradnik do tej pompy'); a.href = r.url; d.appendChild(a); }
    wyn.appendChild(d);
  }
  pole.addEventListener('input', pokaz);
  document.querySelectorAll('[data-model]').forEach(function (b) { b.addEventListener('click', function () { pole.value = b.dataset.model; pokaz(); }); });
  pokaz();
})();
