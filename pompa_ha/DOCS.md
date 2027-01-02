# Pompa w HA

Dodatek instaluje „Pompa w Home Assistant” bez kopiowania plików i bez edycji YAML.

1. Po instalacji kliknij **Otwórz interfejs użytkownika** (albo włącz **Pokaż na pasku bocznym**, a panel „Pompa – instalator” będzie zawsze pod ręką).
2. **Zestaw Wi-Fi:** najpierw dodaj moduł: Ustawienia → Urządzenia i usługi → „Wykryto: Pompa Modbus” → Dodaj. **Zestaw Wi-Fi + LAN:** w panelu kliknij **Szukaj bramki LAN**, a przy znalezionej bramce **Użyj**.
3. Wklej klucz z maila (`RPRO-…`) i kliknij **Zainstaluj**. Dodatek:
   - pobiera pakiety Pro i zapisuje je w `packages/pompa_ha/`,
   - dopisuje do `configuration.yaml` jedną linię `packages: !include_dir_named packages/pompa_ha` (kopia pliku przed zmianą trafia do `pompa_ha_kopia/`),
   - zapisuje program modułu z zapisem nastaw jako `esphome/pompa-modbus-pro.yaml` (dla własnych modułów: w dodatku ESPHome kliknij przy nim „Install”; zestawy mają go już wgranego),
   - sprawdza konfigurację, rejestruje karty i tworzy pulpit **Pompa**,
   - restartuje Home Assistant.
4. **Ustawienia** (opcjonalnie): wybierz z listy własny licznik prądu, licznik ciepła, czujnik zewnętrzny, telefon do powiadomień o anomaliach i taryfę. Dodatek sam dopasuje pakiety i karty.
   **Dom 3D** (niżej, w tej samej części): czujnik temperatury na górze i na dole, moc fotowoltaiki, pogoda, dzień zmiany nastaw. Czego nie masz, zostaw puste. Zakładka „Dom 3D” pojawia się w pulpicie „Pompa” sama po aktualizacji dodatku do 1.8.0.
5. **Diagnostyka** pokazuje, czy moduł i pompa odpowiadają, i rozpoznaje typ pompy. Gdy coś jest czerwone, pod spodem jest podpowiedź.
6. **Wyślij raport** przesyła do wsparcia wynik diagnostyki i stany encji pompy (bez haseł i bez danych z reszty domu).
7. **Poprawki**: dodatek co godzinę pyta serwer, czy wsparcie przygotowało poprawkę dla twojego klucza. Zmienia wyłącznie pliki „Pompa w HA” (`packages/pompa_ha/`, `www/rotenso/`, `raporty/dopisz.py`, `esphome/pompa-modbus-pro.yaml`). Możesz to wyłączyć przełącznikiem.

**Własny wygląd:** pulpit „Pompa” możesz zmieniać jak każdy pulpit Home Assistant (dodawać kafle, przestawiać, wstawiać encje pompy). Dodatek nie kasuje Twoich zmian, odświeża tylko karty Pro. Karty Pro możesz też mieć na swoim pulpicie: na pulpicie „Pompa” wejdź w edycję, przy karcie wybierz menu ⋮ → **Kopiuj**, a na swoim pulpicie **Dodaj kartę → Wklej**. Skopiowane karty nie odświeżają się same: po zmianie ustawień w dodatku skopiuj je jeszcze raz. Powrót do układu fabrycznego: panel dodatku → **Zaawansowane** → „Przywróć fabryczny pulpit „Pompa””.

**Program modułu (zestawy):** nowa wersja programu modułu pojawia się w Home Assistant jako aktualizacja **„Program modułu”** (Ustawienia → Urządzenia i usługi → Pompa Modbus albo na górze strony Ustawienia, przy aktualizacjach). Instalujesz ją jednym kliknięciem „Zainstaluj”. Moduł sam się zrestartuje po 1–2 minutach. Nie odłączaj wtedy zasilania. Dotyczy zestawów i modułów wgranych przez nas od tej wersji programu. Starszy moduł trzeba raz wgrać przez USB (https://web.esphome.io), potem aktualizacje przychodzą już same.

**Inna marka pompy (bez naszego modułu):** Panasonic Aquarea (HeishaMon), NIBE seria S (integracja NIBE Heat Pump, Modbus TCP), Mitsubishi Ecodan (ESPHome Ecodan albo MELCloud) i Vaillant aroTHERM (ebusd albo myVAILLANT). Najpierw dodaj integrację pompy i poczekaj na odczyty. Potem w panelu kliknij **Wykryj integrację** i **Użyj**. Dodatek zapisze adapter `packages/pompa_ha/pompa_ha_adapter.yaml`, który z encji integracji robi encje `pompa_modbus_*`, więc karty Pro i alarmy działają jak przy module. **Daikin Altherma 4** i **Altherma 3 z EKRHH** (Modbus TCP): kliknij **Szukaj bramki LAN**, a przy pompie **Użyj (Daikin)**. W jednym Home Assistant działa jedno źródło danych: moduł, bramka albo integracja innej marki. Nowe marki są w testach: po instalacji wyślij raport.

Nikt nie łączy się z twoim Home Assistant z zewnątrz. To dodatek wysyła zapytania do serwera licencji, tak jak aktualizacje w telefonie.

Wymaga Home Assistant OS (Raspberry Pi, Home Assistant Green, mini PC z HA OS). Instrukcja montażu: https://pompa.woleoze.pl/instrukcja/

Pomoc: pompa@woleoze.pl (tylko mailowo).

Grupa na Facebooku „Pompa Ciepła – Home Assistant” (pytania i pomoc innych użytkowników): https://www.facebook.com/groups/pompacieplahomeassistant
