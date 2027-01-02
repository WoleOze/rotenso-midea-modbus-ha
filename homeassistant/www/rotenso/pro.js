// „Pompa w HA – Pro” : loader kart Pro (licencjonowanych).
// Element: <rotenso-pro>. Konfiguracja karty:
//   type: custom:rotenso-pro
//   karta: pompa            # pompa | dom | siec | koszty | raport
//   klucz: RPRO-XXXX-XXXX-XXXX-XXXX
//   inst: a.xxxxxxxxxx      # identyfikator instalacji (wpisuje dodatek „Pompa w HA”; opcjonalny)
//   encje: { ... }          # nadpisania encji (jak w kartach)
//   woleoze: true           # stopka
//   opcje: { ... }          # tylko karta „dom”: taryfa z oknami, zmiana (RRRR-MM-DD), plasko
// Loader pobiera zaciemniony kod karty z serwera licencji, trzyma go w cache
// (30 dni, praca offline), rejestruje element pod nazwą z sufiksem „-pro”
// (żeby nie kolidował z kartą Start) i przekazuje mu hass + konfigurację.
// Bez zależności zewnętrznych.
//
// ⚠ PO DEPLOYU: wpisz rzeczywisty adres Workera w SERWER poniżej.
const SERWER =
  (typeof window !== 'undefined' && window.ROTENSO_SERWER) ||
  'https://rotenso-licencje.strefa-tradingu.workers.dev';

const LINK_ZAKUP = 'https://buy.stripe.com/3cIeVd9SIgVa9rS6aL3Je03';
const KONTAKT = 'mailto:pompa@woleoze.pl';
const KARTY_OK = ['pompa', 'dom', 'siec', 'koszty', 'raport'];
const CACHE_MS = 30 * 24 * 60 * 60 * 1000; // 30 dni (praca bez serwera; zablokowany klucz – od razu komunikat)

// Krótki, stabilny hash hosta (do identyfikatora instalacji).
function hashHost(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

// Identyfikator instalacji = jeden na Home Assistant, NIE na przeglądarkę
// (telefon, tablet i komputer w tym samym domu liczą się jako jedna instalacja).
// 1) `inst:` z konfiguracji karty (wpisuje go dodatek „Pompa w HA”);
// 2) bez dodatku: hash adresu HA (wszystkie przeglądarki na tym samym adresie = jedna instalacja).
function instId(cfg) {
  if (cfg && cfg.inst) return String(cfg.inst);
  let host = 'local';
  try { host = location.host || 'local'; } catch (e) { /* noop */ }
  return 'h.' + hashHost(host);
}

// Identyfikator modułu (od 3.12.2026): skrót adresu MAC urządzenia ESPHome, do którego należą encje pompa_modbus_*.
// Licencja obejmuje jedną pompę: serwer przypisuje klucz do pierwszego modułu. Wysyłamy skrót, nie sam MAC.
// Bramka LAN i inne marki nie mają takiego urządzenia → pusty (bez sprawdzania).
function modId(hass) {
  try {
    if (!hass || !hass.entities || !hass.devices) return '';
    const e = Object.keys(hass.entities).find((id) => id.indexOf('.pompa_modbus_') > 0 && hass.entities[id].device_id);
    const d = e && hass.devices[hass.entities[e].device_id];
    const c = d && (d.connections || []).find((x) => x && x[0] === 'mac');
    if (!c) return '';
    return 'm.' + hashHost('rotenso:' + String(c[1]).toLowerCase().replace(/[^0-9a-f]/g, ''));
  } catch (e) { return ''; }
}

// Podmiana nazw elementów na wersję „-pro”, żeby nie kolidowały z kartą Start.
function nazwijPro(kod) {
  return kod
    .split('rotenso-pompa').join('rotenso-pompa-pro')
    .split('rotenso-siec').join('rotenso-siec-pro')
    .split('rotenso-dom').join('rotenso-dom-pro')
    .split('rotenso-koszty').join('rotenso-koszty-pro')
    .split('rotenso-raport').join('rotenso-raport-pro');
}

// Wykonanie kodu karty tak, by zarejestrował element pod nazwą „-pro”.
function zarejestruj(kod, nazwaEl) {
  if (customElements.get(nazwaEl)) return true; // już zarejestrowany
  try {
    // eslint-disable-next-line no-new-func
    new Function(nazwijPro(kod))();
    return !!customElements.get(nazwaEl);
  } catch (e) {
    console.error('[rotenso-pro] błąd wykonania kodu karty:', e);
    return false;
  }
}

class RotensoPro extends HTMLElement {
  setConfig(config) {
    if (!config || !config.karta || KARTY_OK.indexOf(config.karta) < 0) {
      throw new Error('rotenso-pro: ustaw `karta: pompa|dom|siec|koszty|raport`');
    }
    this._config = config;
    this._nazwaEl = 'rotenso-' + config.karta + '-pro';
    this._gotowe = false;
    this._zaladuj();
  }

  set hass(h) {
    this._hass = h;
    if (this._dziecko) this._dziecko.hass = h;
  }

  getCardSize() {
    return this._dziecko && this._dziecko.getCardSize ? this._dziecko.getCardSize() : 6;
  }

  async _zaladuj() {
    const { karta, klucz } = this._config;
    if (!klucz) return this._blad('Brak klucza Pro', 'W konfiguracji karty wpisz <code>klucz: RPRO-…</code> z maila po zakupie.');

    // 1) spróbuj z sieci; 2) w razie błędu – z cache (offline)
    const cacheKey = 'rotenso-pro-kod-' + karta;
    let kod = null;
    let zSieci = false;
    // hass przychodzi chwilę po setConfig: czekamy do 5 s, żeby rozpoznać moduł
    for (let i = 0; i < 25 && !this._hass; i++) await new Promise((r) => setTimeout(r, 200));
    try {
      const url = SERWER + '/v1/karta/' + karta + '.js?klucz=' + encodeURIComponent(klucz) + '&inst=' + encodeURIComponent(instId(this._config)) + '&mod=' + encodeURIComponent(modId(this._hass));
      const r = await fetch(url, { method: 'GET' });
      if (r.status === 403) {
        let info = {};
        try { info = await r.json(); } catch (e) { /* noop */ }
        try { localStorage.removeItem(cacheKey); } catch (e) { /* noop */ }
        return this._bladLicencji(info);
      }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      kod = await r.text();
      zSieci = true;
    } catch (e) {
      // offline → cache
      try {
        const c = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (c && c.kod && Date.now() - c.czas < CACHE_MS) kod = c.kod;
      } catch (e2) { /* noop */ }
      if (!kod) return this._blad('Brak połączenia', 'Nie udało się pobrać karty Pro i nie ma jej w pamięci. Sprawdź internet i odśwież.');
    }

    // element z tej samej strony mógł się już zarejestrować: wtedy nowy kod nie był wykonany, więc nie wiemy, czy działa
    const byl = !!customElements.get(this._nazwaEl);
    let ok = zarejestruj(kod, this._nazwaEl);
    if (ok && zSieci && !byl) {
      // do pamięci trafia tylko kod, który naprawdę się uruchomił
      try { localStorage.setItem(cacheKey, JSON.stringify({ kod, czas: Date.now() })); } catch (e) { /* noop */ }
    } else if (!ok && zSieci) {
      // uszkodzona odpowiedź (np. strona logowania sieci Wi-Fi): spróbuj ostatniej działającej karty
      try {
        const c = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (c && c.kod && Date.now() - c.czas < CACHE_MS) ok = zarejestruj(c.kod, this._nazwaEl);
      } catch (e) { /* noop */ }
    }
    if (!ok) {
      return this._blad('Błąd karty', 'Nie udało się uruchomić karty Pro. Odśwież stronę; jeśli dalej nie działa, napisz do nas.');
    }
    this._utworz();
  }

  _utworz() {
    this.innerHTML = '';
    const el = document.createElement(this._nazwaEl);
    const cfg = { encje: this._config.encje, woleoze: this._config.woleoze };
    if (this._config.taryfa) cfg.taryfa = this._config.taryfa;
    // ceny z ustawień dodatku przychodzą w `encje`; bez tego karta Koszty liczyła zawsze po cenach domyślnych
    const e = this._config.encje || {};
    if (!cfg.taryfa && (e.taryfa_tania || e.taryfa_droga)) cfg.taryfa = { tania: e.taryfa_tania, droga: e.taryfa_droga };
    if (this._config.opcje) Object.assign(cfg, this._config.opcje);
    try { el.setConfig(cfg); } catch (e) { console.error('[rotenso-pro] setConfig karty:', e); }
    if (this._hass) el.hass = this._hass;
    this.appendChild(el);
    this._dziecko = el;
    this._gotowe = true;
  }

  _bladLicencji(info) {
    const st = info && info.status;
    if (st === 'wycofany') return this._blad('Licencja wycofana', 'Ta licencja została wycofana (np. po zwrocie płatności).');
    if (st === 'czeka') return this._blad('Klucz zadziała później', (info.blad ? 'Ten ' + String(info.blad).replace(/[<>&]/g, '') : 'Ten klucz jeszcze nie działa') + '. Przy zakupie wybrałeś wykonanie po 14 dniach od zakupu.');
    if (st === 'zgoda') return this._blad('Uruchom klucz', 'Ten klucz czeka na uruchomienie. Wklej go w dodatku „Pompa w HA” i zaznacz zgodę albo kliknij link do uruchomienia z maila z kluczem.');
    if (st === 'inny_modul') return this._blad('Klucz przypisany do innego modułu', 'Licencja Pro obejmuje jedną pompę, a ten klucz działa już z innym modułem. Wymieniłeś moduł? Napisz na pompa@woleoze.pl, przepniemy klucz.');
    if (st === 'limit_instalacji') return this._blad('Za dużo instalacji', 'Ten klucz działa już na 3 instalacjach Home Assistant. Napisz na pompa@woleoze.pl, odblokujemy.');
    if (st === 'zablokowany_naduzycie') return this._blad('Klucz zablokowany', 'Ten klucz działa na zbyt wielu instalacjach. Napisz do nas, pomożemy.');
    if (st === 'zablokowany_spor') return this._blad('Klucz wstrzymany', 'Bank zgłosił reklamację płatności za ten klucz. Do jej wyjaśnienia karty Pro są wstrzymane. Napisz na pompa@woleoze.pl.');
    return this._blad('Klucz nieważny', 'Nie rozpoznaję tego klucza. Sprawdź, czy wpisany jest dokładnie tak jak w mailu.');
  }

  _blad(tytul, opis) {
    this.innerHTML =
      '<div style="font-family:system-ui,Arial,sans-serif;background:#0b1424;color:#dbe6ff;border:1px solid #233155;border-radius:16px;padding:20px;max-width:520px">' +
      '<div style="font-size:17px;font-weight:700;margin-bottom:6px">🔒 ' + tytul + '</div>' +
      '<div style="font-size:14px;color:#9fb0d4;line-height:1.5;margin-bottom:14px">' + opis + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<a href="' + LINK_ZAKUP + '" target="_blank" rel="noopener" style="background:#3b6cff;color:#fff;text-decoration:none;padding:9px 14px;border-radius:10px;font-weight:600;font-size:14px">Kup Pro: 149 zł</a>' +
      '<a href="' + KONTAKT + '" target="_blank" rel="noopener" style="background:#1a2947;color:#cfe0ff;text-decoration:none;padding:9px 14px;border-radius:10px;font-size:14px">Kontakt / pomoc</a>' +
      '</div></div>';
  }
}

if (!customElements.get('rotenso-pro')) customElements.define('rotenso-pro', RotensoPro);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'rotenso-pro')) {
  window.customCards.push({
    type: 'rotenso-pro',
    name: 'Pompa ciepła: Pro',
    description: 'Karty Pro (Pompa / Dom 3D / Sieć energetyczna / Koszty / Raport) na licencji. Wymaga klucza RPRO-…',
  });
}
