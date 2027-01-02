# Zmiany

## 1.9.1
- Instalacja najpierw sprawdza, czy wszystko się uda, a dopiero potem prosi o uruchomienie klucza. Gdy coś stoi na przeszkodzie, nic się nie zmienia i dostajesz konkretną podpowiedź.
- Nietypowo zapisany configuration.yaml: dodatek nic w nim nie zmienia i podaje linię do dopisania. Nowe instalacje włączają tylko folder „Pompa w HA”, reszta Twoich pakietów zostaje nietknięta.
- Kontrola konfiguracji wykrywa też pakiet, którego Home Assistant nie wczytał. Wtedy wszystko wraca do poprzedniego stanu.
- „Szukaj bramki LAN” odróżnia pompę od innych urządzeń w sieci (np. falownika) i pyta, zanim użyje nieznanego. Ostrzega też, gdy działa już moduł Wi-Fi.
- Diagnostyka pokazuje, że moduł działa, ale pompa mu nie odpowiada (program modułu od 1.6). Raport do wsparcia zawiera dwa nowe alarmy.
- Dziennik pompy (raport dobowy i alarmy) trafia do folderu o losowej nazwie. Dotychczasowe wpisy przechodzą razem z nim.
- Twoje ułożenie kart na pulpicie i własne zmiany w pliku programu modułu zostają po ponownej instalacji.
- Klucz Pro nie pojawia się już w adresach zapytań dodatku. Brak internetu pokazuje zrozumiały komunikat.

## 1.9.0
- Nowość w Pro: „Sieć energetyczna”, osobna ikona w pasku bocznym. Mapa Polski z przepływami prądu na żywo, Twój dom wpięty w sieć, cena prądu na giełdzie na całą dobę i wycieczka po kraju. Tylko odczyt, niczego nie zmienia w pompie.
- Ustawienia: licznik energii domu (opcjonalnie).

## 1.8.0
- Nowa karta Pro „Dom 3D” (beta): dom w przekroju na żywo, zajrzenie do środka pompy, ostatnia doba w kilkanaście sekund, koszt dziś, prognoza kosztu na kolejne dni i stróż pompy. Zakładka pojawia się sama po aktualizacji dodatku, obok zakładki „Pompa”. Twoje zmiany na pulpicie zostają.
- Ustawienia: czujnik temperatury na górze i na dole, moc fotowoltaiki, pogoda i data zmiany nastaw („czy zmiana nastaw pomogła?”). Wszystko opcjonalne: czego nie masz, tego dom nie pokazuje.
- Poprawka: karta Koszty liczy teraz po cenach prądu wpisanych w ustawieniach dodatku. Wcześniej brała ceny domyślne.

## 1.7.0
- Nowy klucz Pro uruchamiasz sam: po wklejeniu zaznaczasz zgodę i klikasz „Uruchom i zainstaluj”. Potwierdzenie przychodzi mailem. Klucze kupione wcześniej działają bez zmian.

## 1.6.0
- Dodatek sam sprawdza co godzinę, czy na serwerze są nowe pakiety Pro. Gdy są, dostajesz powiadomienie w Home Assistant, a w panelu przycisk „Zaktualizuj teraz” (ustawienia i zmiany na pulpicie zostają).
- Bramka LAN: pakiet czyta pompę małymi porcjami, więc bieżące dane (temperatury, sprężarka) działają też z bramkami ustawionymi fabrycznie (UART AutoFrame).

## 1.5.3
- Diagnostyka z bramką LAN: gdy bramka podaje tylko część danych (bez temperatur i sprężarki), raport pokazuje problem i mówi, co ustawić w bramce (m.in. wyłączyć UART AutoFrame, który tnie dłuższe odpowiedzi pompy). Wcześniej raport był wtedy cały zielony.

## 1.5.2
- Poprawka: „Szukaj bramki LAN” nie kończy się już błędem „unpack requires a buffer”, gdy bramka odpowiada czymś innym niż Modbus TCP. Zamiast tego podpowiada, co przestawić w bramce (tryb Modbus TCP ↔ RTU, wyłączony pakiet serca i odpytywanie przez bramkę).

## 1.5.1
- Poprawka: na części instalacji (m.in. Home Assistant OS na Proxmoksie) instalator pisał „Brak tokenu Home Assistant”. Dodatek czyta teraz token także z pliku środowiska kontenera.

## 1.5.0
- Klucz Pro przypisuje się do pierwszego modułu, z którym go użyjesz (licencja obejmuje jedną pompę). Wymiana modułu: napisz na pompa@woleoze.pl, przepniemy klucz.
- Karty Pro działają z kopii w przeglądarce do 30 dni, gdy serwer licencji nie odpowiada (było 7).

## 1.4.2
- Twoje zmiany na pulpicie „Pompa” zostają: „Zainstaluj ponownie” i zmiana ustawień odświeżają tylko karty Pro, a resztę pulpitu zostawiają.
- W panelu, w części „Zaawansowane”: przycisk „Przywróć fabryczny pulpit „Pompa”” (z potwierdzeniem słowem PRZYWRÓĆ).

## 1.4.1
- Panel na telefonie: długie polecenia (filtr ebusd) nie rozpychają ekranu; przy marce w użyciu przycisk „W użyciu · zainstaluj ponownie”.

## 1.4.0
- Inne marki bez naszego modułu: Panasonic Aquarea (HeishaMon), NIBE seria S, Mitsubishi Ecodan (ESPHome Ecodan albo MELCloud), Vaillant aroTHERM (ebusd albo myVAILLANT). Przycisk „Wykryj integrację” znajduje integrację w Home Assistant, a „Użyj” instaluje adapter: karty Pro i alarmy działają na jej encjach. Na start w testach: prosimy o raport z dodatku.
- Daikin Altherma 4 i Altherma 3 z EKRHH przez Modbus TCP: „Szukaj bramki LAN” rozpoznaje pompę Daikin w sieci i odróżnia ją od bramki do Midea.
- NIBE: instalacja włącza wyłączone encje integracji potrzebne kartom.
- Marki bez zapisu zadanej CWU (NIBE, MELCloud, myVAILLANT) nie dostają harmonogramu CWU.
- Diagnostyka i podpowiedzi dla nowych marek oraz LG Therma V (wersja testowa modułu).
- Zmiana marki albo powrót do modułu usuwa pakiet poprzedniego źródła danych (z kopią w pompa_ha_kopia).

## 1.3.2
- Podpowiedzi diagnostyki mówią „17.1 HMI SET = GŁÓWNA”, tak jak pokazuje sterownik (wcześniej „HMI SET = 0”).

## 1.3.1
- Klucz kupiony z wyborem „wykonanie po 14 dniach” pokazuje w instalatorze jasny komunikat i datę z maila, zamiast „Nie znam tego klucza”.

## 1.3.0
- Instalacja klucza zapisuje też program modułu z zapisem nastaw (`esphome/pompa-modbus-pro.yaml`) dla osób z własnym modułem.
- Diagnostyka wykrywa program Start bez zapisu nastaw i mówi, co kliknąć.
- Raport do wsparcia zawiera tylko alarmy pompy, nie alarmy domu.

## 1.2.0
- Diagnostyka rozpoznaje typ pompy z programu modułu (Midea, kolorowy panel Midea, Rotenso Windmi, Rotenso Heatmi) i daje podpowiedzi dla właściwego złącza i adresu.

## 1.1.0
- Ustawienia (kreator w dodatku): licznik prądu, licznik ciepła, czujnik zewnętrzny, powiadomienia na telefon, taryfa i tanie okna wybierane z list. Dodatek sam dopasowuje pakiety i karty.

## 1.0.0
- Pierwsza wersja: instalator z kluczem, pulpit „Pompa”, diagnostyka, raport do wsparcia, poprawki pobierane z serwera, wyszukiwanie bramki LAN.
