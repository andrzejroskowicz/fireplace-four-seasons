Chatka – cztery pory roku
Animowana tapeta dla KDE Plasma 6, wersja 4.4.1

W angielskiej wersji Plasmy nazwa wtyczki to „Fireplace – Four Seasons”. Ustawienia i barometr korzystają z języka interfejsu. Dla języków innych niż polski dostępna jest wersja angielska. Instrukcję po angielsku znajdziesz w README.en.txt.

Proporcje ekranu
Na ekranach 16:10 widać oba okna w całości. Nad kominkiem i oknami pojawia się dodatkowy fragment kamiennego komina i drewnianej ściany. Na ekranach 16:9 pozostał pierwotny kadr. Tapeta dobiera go automatycznie dla każdego ekranu.

Życie za oknem
Zaznacz „Odtwarzaj animację” i „Życie za oknem”. Obie opcje są domyślnie włączone. Aby zachować sam widok lasu, wyłącz „Życie za oknem”. Wizyty są krótkie i rozdzielone długimi przerwami. Zwierzęta pojawiają się również bez „Pogody”. Nawet przy stałym oświetleniu pory wizyt zależą od położenia Słońca dla wybranych współrzędnych.

• Co kilka godzin w lewym oknie pojawia się sarna. Zatrzymuje się i nadstawia uszu.
• W ciągu kilku minut przed wschodem Słońca lub po nim skrajem lasu przemyka lis. W dni bez wschodu lis się nie pojawia.
• Za dnia sikora przysiada na gałęzi w prawym oknie. Nocą można wypatrzyć sowę, która rozgląda się i mruga. Ptaki przylatują w różnych odstępach, średnio co około 80 minut, a o zmierzchu i świcie ustępują miejsca pozostałym zwierzętom.
• Na śniegu widać tropy sarny i lisa. Znikają stopniowo w ciągu około 25 minut od przejścia zwierzęcia.
• Podczas sylwestrowego pokazu zwierzęta się nie pojawiają.

Harmonogram powstaje lokalnie i jest wspólny dla ekranów z tymi samymi współrzędnymi. Ponowne otwarcie tapety nie wywołuje nowej wizyty.

Wykrywanie współrzędnych
W ustawieniach tapety kliknij „Wykryj współrzędne”. Tapeta poprosi system o pojedynczy odczyt przez opcjonalny moduł Qt Positioning. Dostępność i dokładność zależą od systemu oraz jego ustawień prywatności. Wynik jest zaokrąglany do dwóch miejsc dziesiętnych. Sprawdź wartości i kliknij „Zastosuj”. Możesz też wpisać współrzędne ręcznie.

Jeśli system nie zwróci pozycji, pokaże się oddzielny przycisk „Przybliż według IP (ipwho.is)”. Tylko jego kliknięcie wysyła zapytanie HTTPS do ipwho.is. Serwis widzi publiczny adres IP. Tapeta nie wysyła do tej usługi wpisanych współrzędnych. Adres IP może wskazać inne miasto, zwłaszcza przez VPN. Nieudana próba zachowuje poprzednią wartość. Tapeta nie śledzi położenia w tle.
https://doc.qt.io/qt-6/qml-qtpositioning-positionsource.html
https://ipwhois.io/documentation

Dźwięki otoczenia
Opcja „Dźwięki otoczenia” ma oddzielny suwak głośności. Początkowo jest wyłączona. Wymaga włączonej animacji. Wygaszenie paleniska nie wycisza otoczenia.
• Po włączeniu „Pogody” usłyszysz deszcz i wiatr o głośności zależnej od warunków oraz odległy grzmot około 2,7 sekundy po błyskawicy.
• Wiosną o poranku słychać ptaki, a latem po zachodzie Słońca świerszcze. Jesienią szeleszczą liście.
• Sowa odzywa się po wylądowaniu. Jej głos wymaga włączonego „Życia za oknem”.
Wszystkie odgłosy są syntetyzowane na potrzeby projektu i odtwarzane z lokalnych plików Opus. Animacje zwierząt są rysowane z zestawu 128 autorskich klatek.

Pogoda za oknami
Zaznacz „Pogoda” i kliknij „Zastosuj”. Efekty korzystają z tych samych odczytów Open-Meteo co barometr. Nie wymagają dodatkowych zapytań. W zwykłym trybie wygląd lasu i kominek działają jak w wersji 3.7.

• Mgła zależy od widoczności i kodu pogody. Unosi się między dalekimi zboczami doliny. Najbliższe drzewa i brzegi strumienia zachowują kontrast i kolor.
• Wiatr delikatnie porusza górnymi gałęziami w obu oknach. Najpierw widać ruch cienkich końcówek. Przy mocniejszych podmuchach uginają się też grubsze odnogi. Ośnieżone gałęzie reagują wolniej. W ciszy ruch wygasa.
• Przy włączonej „Pogodzie” za oknami przesuwają się dwie warstwy chmur. Niższe płyną szybciej. Przy pełnym zachmurzeniu wyższa warstwa zasłania błękit nieba, a na tle jaśniejszych chmur widać ciemniejsze kłęby. O świcie i o zmierzchu chmury odbijają ciepłe światło, podczas deszczu ciemnieją. Efekt działa we wszystkich porach roku.
• Deszcz zostawia na szybach drobne krople. Większe spływają po szkle i zbierają mniejsze po drodze. Podmuchy wiatru wpływają na kierunek opadów, ruch chmur, płatków i liści.
• Poniżej −3°C w narożnikach szyb pojawiają się kryształki szronu. Najwięcej widać ich przy −13°C i niżej. To efekt zależny od temperatury na zewnątrz.
• Gdy barometr pokazuje burzę, w oddali widać pojedyncze błyskawice. Rozświetlają na moment niebo i wnętrze chatki. Przy włączonych dźwiękach otoczenia towarzyszy im grzmot. Pojawiają się w losowych odstępach od 60 do 144 sekund przy włączonej animacji. Tapeta symuluje wyładowania na podstawie kodu pogody.
• Po deszczu nad prawą częścią doliny można przez około pięć minut zobaczyć tęczę. Poprzedni odczyt musi wskazywać deszcz, a kolejny w ciągu godziny przejaśnienie bez opadów, z niewielkim zachmurzeniem i dobrą widocznością. Słońce w wybranej lokalizacji musi być nad horyzontem. Tapeta przechowuje historię deszczu tylko podczas pracy w danej lokalizacji.

Po wyłączeniu „Odtwarzaj animację” błyskawice znikają, a ruch kropel i opadów ustaje. Odczyty pogody nadal się aktualizują.

Wiatr
Włącz „Pogoda” oraz „Odtwarzaj animację”. Opcja „Pora dnia” i rodzaj wybranej pory roku nie wpływają na dostępność ruchu. Tapeta wykorzystuje prędkość i kierunek wiatru na wysokości 10 m z odczytu Open-Meteo (wind_speed_10m i wind_direction_10m). Podmuchy pomiędzy aktualizacjami pogody są symulowane lokalnie. Poniżej 0,15 m/s tapeta przyjmuje ciszę. Od około 12 m/s ogranicza dalsze wychylenie. Pnie, pasmo górskie i ramy okien pozostają nieruchome.

Barometr
Zaznacz „Pogoda”, podaj współrzędne i kliknij „Zastosuj”. Nad kominkiem pojawi się barometr. Wskazówka pokazuje ciśnienie zredukowane do poziomu morza (pressure_msl) w skali 960–1060 hPa. Pod osią znajduje się odczyt liczbowy, temperatura powietrza na wysokości dwóch metrów i opis warunków według kodu WMO. Wskazówka zatrzymuje się na końcu skali, jeśli wynik ją przekracza. Wartość liczbowa pozostaje pełna. Brakujące pomiary są oznaczone kreską. Po błędzie napis „OFFLINE” oznacza, że tarcza pokazuje poprzednie dane.

Śnieg
Zimą przy włączonej „Porze dnia” i wyłączonej „Pogodzie” płatki śniegu padają na tle pasm chmur. W prześwitach widać kolory świtu, dzienne niebo i zachód słońca. Nocą widać gwiazdy.

Włącz „Pogoda”, aby tapeta uwzględniała pokrywę śnieżną we wszystkich czterech porach roku. Open-Meteo podaje jej grubość w metrach w polu snow_depth. Tapeta przelicza ją na centymetry. Przy zerowej pokrywie widać odsłoniętą ziemię, także podczas mrozu. Padające płatki zależą osobno od opadów i kodu pogody. Śnieg może zacząć padać, zanim osiądzie na ziemi. Może też leżeć w słoneczny dzień przy dodatniej temperaturze.

Wiosną, latem i jesienią grubość pokrywy wpływa na ilość śniegu na gałęziach i ziemi. Przy niewielkiej pokrywie pojawiają się białe płaty. Od 6 cm tapeta pokazuje w pełni ośnieżony las. To próg dobrany do ilustracji. Pod śniegiem widać wiosenne kwiaty, letnią zieleń lub jesienne liście.

Zimą przy każdej dodatniej wartości dolina jest ośnieżona. Jeśli brakuje danych o grubości pokrywy, zimą widać klasyczny ośnieżony las, a w pozostałych porach roku roślinność bez śniegu. Dane pochodzą z modelu pogody i mogą różnić się od warunków na konkretnej ulicy.

Słońce
Włącz „Porę dnia”. Słońce wschodzi nad górami za lewym oknem, w ciągu dnia wychodzi poza kadr i przed zachodem pojawia się za prawym oknem. Godziny zależą od daty i współrzędnych. Tor tarczy dopasowano do widoku z chatki. Obliczenia działają lokalnie, również przy wyłączonej „Pogodzie”.

Gałęzie i góry przysłaniają tarczę. W trybie „Pogoda” poruszające się warstwy chmur przepuszczają różne ilości światła. Przy pełnym zachmurzeniu tarcza niemal znika. Po wyłączeniu „Pory dnia” widać stałe oświetlenie bez Słońca i Księżyca.

Księżyc
Włącz „Pora dnia” i wpisz współrzędne w ustawieniach tapety. Faza, wschód i zachód Księżyca są wyliczane na komputerze z czasu i położenia. „Pogoda” może pozostać wyłączona. W pogodny dzień nad horyzontem czasem widać bladą tarczę. W nocy jej blask jest wyraźniejszy. Podczas nowiu znika. Chmury i mgła tłumią światło.

Księżyc wschodzi nad grzbietem gór i za nim zachodzi. Godziny odnoszą się do horyzontu astronomicznego przy standardowej refrakcji atmosferycznej. Kształt toru dopasowano do prawego okna. Kierunek widoku z chatki oraz góry są umowne. Na półkuli południowej odwraca się kierunek ruchu i oświetlenia tarczy. Na dużych szerokościach geograficznych Księżyc może przez całą dobę pozostawać nad horyzontem albo pod nim.

Widok za oknami
Zimą śnieg pokrywa tę samą dolinę, którą widać wiosną, latem i jesienią. Również w trybie standardowym i po zatrzymaniu animacji zachowane są strumień i linia gór.

Wybór tapety
W ustawieniach pulpitu wybierz typ tapety „Chatka – cztery pory roku”. Kliknij „Zastosuj”. Jeśli okno ustawień było już otwarte w trakcie instalacji, zamknij je i otwórz ponownie. Wcześniejsza „Zimowa chatka z pogodą” jest osobną wtyczką.

Pora roku
Z listy „Pora roku” wybierz „Automatycznie”, aby las zmieniał się przy równonocach i przesileniach. Możesz też wybrać na stałe wiosnę, lato, jesień lub zimę. Kliknij „Zastosuj”. Światło i pogoda mogą nadal się zmieniać.

Kominek i dźwięk
Przy wyłączonej opcji „Pogoda” ogień płonie przez cały rok, także latem. Opcja „Pora dnia” steruje oświetleniem za oknami niezależnie od kominka.

Po włączeniu „Pogody” kominkiem steruje temperatura powietrza z Open-Meteo (temperature_2m) dla podanych współrzędnych. To ten sam odczyt, który pokazuje barometr. Poniżej 10°C ogień płonie coraz mocniej wraz ze spadkiem temperatury. Przy −10°C i niżej na palenisku pojawia się dodatkowe polano. Przy −20°C ogień osiąga maksimum. Przy 10°C i wyżej palenisko gaśnie. Zasada działa przy automatycznym i ręcznym wyborze pory roku. Śnieg i opady nie sterują ogniem. Stan kominka zmienia się po aktualizacji danych, zwykle co 30 minut.

Przy problemach z połączeniem tapeta korzysta z ostatniego poprawnego odczytu przez maksymalnie dwie godziny. Jeśli nie ma danych o temperaturze, kominek pozostaje wygaszony do ich otrzymania. Dotyczy to też pierwszego uruchomienia z włączoną „Pogodą”.

Gdy ogień gaśnie, jego blask stopniowo zanika, a trzaskanie drewna cichnie. Po rozpaleniu ognia blask i dźwięk wracają. Dźwięk wymaga zaznaczenia opcji „Trzaskanie drewna”. Wygaszenie paleniska zachowuje wybrany poziom głośności. Pozostałe animacje działają niezależnie. Przy wyłączonej animacji widać nieruchomy kadr z odpowiednim stanem paleniska i nie słychać dźwięku.

Sylwester
Co roku od 31 grudnia o 23:30 do 1 stycznia o 00:30 czasu lokalnego za oknami pojawiają się fajerwerki. O północy więcej rakiet wybucha jednocześnie, po czym pokaz wraca do spokojnego tempa. Fajerwerki są bezgłośne. Trzaskanie drewna zachowuje dotychczasowe ustawienia.

Wystarczy włączyć „Odtwarzaj animację”. Pokaz działa także w ręcznie wybranej porze roku, przy wyłączonej porze dnia i w trybie standardowym. Nie wymaga połączenia z internetem. Poza wyznaczoną godziną wtyczka nie ładuje animacji fajerwerków.

Świąteczne niespodzianki
Dekoracje pojawiają się według daty lokalnej na komputerze. Nie trzeba ich włączać. Są widoczne również przy ręcznie ustawionej porze roku, w trybie standardowym oraz po zatrzymaniu animacji. W pozostałe dni wtyczka nie ładuje dekoracji.
• Od 30 października do 1 listopada na kamiennym podeście po prawej stronie paleniska świeci latarnia z dyni.
• Od 24 do 26 grudnia za lewym fotelem stoi choinka z ciepłymi lampkami.
• Od Wielkiej Soboty do Poniedziałku Wielkanocnego na lewej części podestu stoi koszyczek z pisankami. Tapeta oblicza datę niedzieli wielkanocnej dla każdego roku według kalendarza gregoriańskiego metodą Meeusa, Jonesa i Butchera.
Każdy z tych zakresów obejmuje oba dni graniczne. Zmiana dekoracji następuje w ciągu 30 sekund po lokalnej północy.

Światło i pogoda
• Pora dnia. Świt, dzienne światło, zmierzch i noc wynikają z daty, czasu i współrzędnych. Po wyłączeniu światło za oknem pozostaje wieczorne.
• Pogoda. Po włączeniu aktualne dane z Open-Meteo sterują opadami, wiatrem, mgłą i zachmurzeniem niezależnie od widoku lasu. Po wyłączeniu tapeta nie wysyła zapytań. W zimowym lesie pada wtedy śnieg. Inne sezony mają pogodny widok.

Aby wrócić do standardowego zimowego wieczoru ze śniegiem, wybierz „Zima” i wyłącz „Pora dnia” oraz „Pogoda”. „Odtwarzaj animację” i „Trzaskanie drewna” sterują ruchem i dźwiękiem. Po zatrzymaniu animacji zegar, kalendarz i opcjonalne odczyty pogody dalej działają.

Domyślnie włączone są automatyczne pory roku, pora dnia, animacja i życie za oknem. Pogoda i dźwięk są wyłączone. Współrzędne 51.11, 17.04 odpowiadają Wrocławiowi. Aby zmienić miejsce, wpisz szerokość i długość geograficzną w stopniach z kropką dziesiętną, oddzielone przecinkiem.

Kalendarz i prywatność
Kalendarz działa lokalnie i uwzględnia półkulę. Wtyczka zawiera terminy astronomiczne z dokładnością do minuty na lata 2025–2040. Poza tym okresem używa przybliżonych dat 20 marca, 21 czerwca, 22 września i 21 grudnia. Tapeta sprawdza czas po powrocie do widoku i zwykle co 30 sekund. Przy wschodzie i zachodzie Księżyca oraz gdy Słońce przechodzi przez okna, tapeta aktualizuje położenie ciał niebieskich co sekundę.

W trakcie normalnej pracy tylko włączona pogoda wymaga internetu. Wykrywanie pozycji jest osobną czynnością uruchamianą w ustawieniach. Open-Meteo otrzymuje współrzędne zaokrąglone do dwóch miejsc dziesiętnych przy uruchomieniu, włączeniu pogody, zmianie lokalizacji, po powrocie do pulpitu i mniej więcej co 30 minut.

Po odblokowaniu ekranu lub wybudzeniu tapeta sprawdza pogodę ponownie. Bliskie w czasie zdarzenia nie powodują serii zapytań. W wersjach Plasmy bez modułu SignalWatcher tapeta wykrywa powrót widoku i przerwy w pracy zegara dłuższe niż 20 sekund. Mechanizm działa także po wyłączeniu animacji. Jeśli sieć jeszcze nie wróciła, tapeta ponawia pobieranie po około 5, 15, 30, 60 i 120 sekundach, a następnie co 5 minut. Ostatnie udane dane są utrzymywane w pamięci do dwóch godzin. Następnie tapeta przyjmuje lekkie zachmurzenie bez opadów.

Wymagania i pliki
Potrzebne są KDE Plasma 6, akceleracja grafiki Qt Quick i Qt Multimedia z obsługą VP9 oraz Opus. Animowane wnętrze działa w pętli 40 sekund.

Instalacja przez skopiowanie folderu
Rozpakuj fireplace-four-seasons-4.4.1.zip. Skopiuj cały folder fireplace-four-seasons do ~/.local/share/plasma/wallpapers/. Jeśli katalog wallpapers nie istnieje, utwórz go. W Dolphinie skrót Ctrl+H pokazuje ukryte katalogi. Po skopiowaniu sprawdź, czy istnieje plik ~/.local/share/plasma/wallpapers/fireplace-four-seasons/metadata.json.

Zmiana z wersji 4.4.0 lub starszej
Identyfikator zmienił się z pl.local.czteryporyroku na fireplace-four-seasons. Zainstaluj tę wersję jako nową wtyczkę. Obie mają tę samą nazwę na liście, ale Plasma przechowuje ich ustawienia osobno.

Instalacja w terminalu
Zamiast kopiowania folderu możesz otworzyć terminal w katalogu z pobranym archiwum i uruchomić

kpackagetool6 --type Plasma/Wallpaper --install ./fireplace-four-seasons-4.4.1.zip

Przy kolejnych aktualizacjach wtyczki z identyfikatorem fireplace-four-seasons użyj opcji --upgrade zamiast --install. Jeśli Plasma nadal wyświetla poprzedni widok, wybierz na chwilę inny typ tapety i wróć do Chatki albo zaloguj się ponownie.

Aby usunąć wtyczkę, wybierz wcześniej inną tapetę i wykonaj

kpackagetool6 --type Plasma/Wallpaper --remove fireplace-four-seasons

Źródła
Położenie Księżyca opiera się na skróconych szeregach okresowych z Astronomical Algorithms Jeana Meeusa. Obliczenia wschodu i zachodu uwzględniają paralaksę, promień kątowy tarczy i refrakcję. W teście 23 wschodów i zachodów we Wrocławiu, Nowym Jorku, Singapurze i Sydney maksymalna różnica względem godzin USNO podawanych z dokładnością do minuty wyniosła około 30 sekund. Sprawdzono także dwie doby w Tromsø bez przekroczenia horyzontu.
https://aa.usno.navy.mil/faq/RST_defs
https://aa.usno.navy.mil/faq/GAST
https://aa.usno.navy.mil/data/api
Fazy są obliczane z różnicy długości ekliptycznych Księżyca i Słońca. Wynik sprawdzono na podstawie 49 faz głównych z tablic USNO na rok 2027.
https://aa.usno.navy.mil/faq/moon_phases
https://aa.usno.navy.mil/api/moon/phases/year?year=2027
Daty równonocy oraz przesileń pochodzą z U.S. Naval Observatory.
https://aa.usno.navy.mil/data/Earth_Seasons
Obliczenia położenia Słońca wykorzystują wzory NOAA.
https://gml.noaa.gov/grad/solcalc/solareqns.PDF
Dane pogodowe dostarcza Open-Meteo na licencji CC BY 4.0. Wtyczka przelicza dane modelowe na wizualizację.
https://open-meteo.com/en/docs
https://creativecommons.org/licenses/by/4.0/

Grafiki powstały z pomocą narzędzia ImageGen. Projekt zawiera również kod tworzony przy wsparciu AI, lokalne nagrania syntetyzowanych dźwięków oraz shadery Qt Quick.
https://github.com/andrzejroskowicz/fireplace-four-seasons
