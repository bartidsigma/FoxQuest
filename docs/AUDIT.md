# Audyt obecnego FoxQuest

## 1. Zakres i ograniczenia

Przejrzano drzewo repozytorium \`main\`, pliki źródłowe aplikacji, konfigurację Electron/Capacitor, natywne źródła Androida, reguły Firestore, workflow GitHub Actions oraz historię wybranych Pull Requestów.

Nie wykonano:
- uruchomienia aplikacji na Windowsie ani Androidzie;
- testu instalacyjnego EXE/APK;
- odczytu produkcyjnej bazy Firestore ani Firebase Console;
- sprawdzenia sekretów GitHub Actions;
- pomiaru wydajności, RAM, CPU, GPU lub baterii;
- audytu zawartości lokalnych gałęzi i plików, których nie ma na GitHubie.

Dlatego ten dokument rozdziela fakty z repozytorium od rzeczy wymagających testu środowiskowego.

## 2. Mapa repozytorium — stan obecny

\`\`\`text
FoxQuest/
├── .github/workflows/
│   └── build.yml              # CI: EXE, APK, GitHub Pages, Release
├── main.js                    # proces główny Electron, okna, tray, lokalny HTTP
├── package.json               # zależności i konfiguracja electron-builder
├── capacitor.config.json      # konfiguracja aplikacji Android
├── firestore.rules            # reguły dostępu Firestore
├── debug.keystore             # klucz używany do buildów debug APK
├── native/
│   ├── install.py              # kopiuje źródła do generowanego android/
│   ├── java/
│   │   ├── MainActivity.java
│   │   ├── FoxPlugin.java
│   │   ├── FoxCalendar.java
│   │   ├── FoxSleep.java
│   │   ├── FoxOverlay.java
│   │   └── FoxWidget.java
│   └── res/                    # grafiki, layouty i metadane widżetów
└── www/
    ├── index.html              # HTML/CSS i duża część rdzenia JS
    ├── fox.js                  # rysowanie SVG liska
    ├── fox-animations.js       # animacje scen
    ├── pet.html                # widok desktop companion
    ├── i18n.js                 # tłumaczenia
    ├── planner.js              # czysta logika planowania
    ├── levelup.js              # XP, statystyki, dashboard, sen i woda
    ├── school.js               # School Hub
    ├── focus.js                # Focus Mode
    ├── extra.js                # Planner, Notes, Weekly Review
    └── levelup.css             # style dodatkowej warstwy dashboardu
\`\`\`

Ważne: katalog \`android/\` nie jest śledzony jako kompletna platforma. CI generuje go przez \`npx cap add android\`, a następnie kopiuje do niego pliki z \`native/\`. Źródłem prawdy dla własnych zmian Androida jest zatem katalog \`native/\` oraz skrypt instalacyjny, nie wygenerowany katalog builda.

## 3. Mapa odpowiedzialności obecnych modułów

| Plik | Odpowiedzialność | Ocena |
|---|---|---|
| \`www/index.html\` | HTML, CSS, Firebase, auth, lokalny stan, zapis, listener, kalendarz, mapa myśli i bazowe UI | Zbyt wiele odpowiedzialności w jednym pliku |
| \`www/planner.js\` | \`planWeek\`, \`streakInfo\` | Dobry kandydat do wydzielenia jako czysta domenowa logika |
| \`www/levelup.js\` | XP, statystyki, sen, woda, widget bridge | Łączy domenę, UI i integrację natywną |
| \`www/school.js\` | przedmioty, lekcje, zadania szkolne | Funkcjonalny moduł, ale operuje bezpośrednio na globalnym \`db\` |
| \`www/focus.js\` | timer, pauza, historia sesji | Funkcjonalny moduł, ale operuje bezpośrednio na globalnym \`db\` |
| \`www/extra.js\` | Planner UI, Notes, Weekly Review | Łączy widoki i zapis domenowy |
| \`www/fox.js\` | generowanie SVG lisa | Zachować jako osobny moduł wizualny |
| \`www/fox-animations.js\` | animacje lisa | Zachować, testować niezależnie od logiki agenta |
| \`main.js\` | okna Electron, serwer lokalny, tray, patrol lisa, autostart | Dobry punkt startu dla Desktop Runtime, ale nie jest agentem |
| \`native/java/*\` | kalendarz Androida, Health Connect, overlay, widżety | Zachować i opakować w czytelne adaptery platformowe |
| \`native/install.py\` | instalacja kodu Androida do generowanego projektu | Wrażliwy punkt builda; wymaga testów idempotencji |
| \`firestore.rules\` | dostęp użytkownika do dokumentu | Minimalne reguły; potrzebna walidacja schematu i testy |

## 4. Co jest już zaimplementowane

### Aplikacja i użytkownik
- Firebase Authentication: logowanie e-mail/hasło i ścieżka tworzenia konta.
- Lokalne przechowywanie stanu w \`localStorage\`.
- Firestore jako zdalna kopia/synchronizacja jednego dokumentu użytkownika.
- WWW, Electron i Android współdzielą główną aplikację webową.

### Dane i funkcje
- Zadania i terminy.
- Nastrój/energia dzienna.
- Sen i woda.
- Mapa myśli.
- Przedmioty, plan lekcji i zadania szkolne.
- Focus Mode z pauzą, wznowieniem, historią i statystykami.
- Notes z kategorią, tagami i linkami do zadań/przedmiotów.
- Planner tygodnia i ręczne przypinanie zadań do dni.
- Weekly Review.
- XP, poziomy i streak.
- Wewnętrzny kalendarz z terminami zadań.

### Android
- Capacitor plugin \`FoxNative\`.
- Odczyt i zapis wydarzeń przez Android Calendar Provider.
- Odczyt snu z Health Connect na Androidzie 14+.
- Widżety lisa, zadań i wody.
- Floating overlay liska jako foreground service.
- Dane widżetów i overlay w Android SharedPreferences.

### Windows
- Electron BrowserWindow dla dashboardu i osobne okno lisa.
- Lokalny serwer HTTP na interfejsie localhost zamiast \`file://\`.
- Tray, ukrywanie okna, autostart i patrol lisa.
- Zewnętrzne linki otwierane w przeglądarce systemowej.

## 5. Najważniejsze problemy architektoniczne

### A. Jeden globalny obiekt i globalne funkcje

\`index.html\` zawiera ponad 45 KB treści i definiuje globalny obiekt \`db\`, \`save()\`, \`renderAll()\`, \`taskRow()\` itd. Moduły dołączają się przez natychmiastowe funkcje IIFE i wielokrotnie opakowują \`renderAll\`.

Przykłady:
- \`levelup.js\` zastępuje \`taskRow\`, \`renderAll\`, \`renderStats\`;
- \`school.js\`, \`focus.js\` i \`extra.js\` opakowują \`renderAll\`;
- moduły tworzą widoki przez klonowanie elementów nawigacji.

Ryzyko: kolejność skryptów staje się częścią logiki aplikacji; testowanie i bezpieczna rozbudowa są trudne. Docelowo potrzebny jest jawny bootstrap, moduły ES, serwisy domenowe i kontrolowane subskrypcje stanu.

### B. Synchronizacja całego dokumentu Firestore

W \`index.html\` funkcja \`cloudData()\` składa niemal cały stan użytkownika. \`save()\` po 450 ms wykonuje \`set(cloudData(), {merge:true})\`. Listener \`onSnapshot\` zastępuje lokalny stan danymi z dokumentu.

Ryzyka:
- równoczesne zapisy z telefonu i komputera mogą nadpisywać całe zestawy danych;
- lokalne zmiany mogą zostać zastąpione przez snapshot z innego urządzenia;
- brak jawnego outbox/inbox i trwałej kolejki offline;
- brak wersjonowania operacji i rozwiązywania konfliktów;
- duży dokument rośnie wraz z historią i zbliża się do limitu Firestore 1 MiB;
- jeden listener i jeden dokument stają się wąskim gardłem.

### C. Brak AI Agent Core

W repozytorium nie znaleziono:
- klienta lokalnego modelu LLM;
- serwisu routingu modeli między urządzeniami;
- orkiestratora agenta;
- rejestru narzędzi z walidacją;
- trwałej pamięci agenta;
- dziennika działań i zatwierdzeń;
- kolejki zadań urządzeń;
- silnika proaktywnego i harmonogramu zdarzeń AI.

\`planWeek()\` jest deterministycznym algorytmem JavaScript, a nie agentem AI. To wartościowy istniejący mechanizm, który agent powinien móc wywoływać jako narzędzie.

### D. Integracje nie są równoważne pełnej integracji Google

Androidowy \`FoxCalendar\` używa systemowego Calendar Provider. Może odczytywać kalendarz konta Google zsynchronizowanego z Androidem, ale to nie jest pełna integracja Google Calendar API przez OAuth.

Nie znaleziono integracji Gmail ani pełnego OAuth do Google Calendar w analizowanych plikach.

### E. Dane i backup

Eksport/import danych jest realizowany z poziomu UI. Import aktualizuje tylko część znanych pól. Nie ma jawnego schematu, wersji danych ani procesu migracji. Backup nie jest równoważny wersjonowanemu snapshotowi.

### F. Bezpieczeństwo i prywatność

- Reguły Firestore sprawdzają, czy UID zalogowanego użytkownika odpowiada UID dokumentu. To dobry minimalny podział użytkowników.
- Reguły nie walidują pól, typów, rozmiaru ani dopuszczalnych zmian dokumentu.
- Klucz Firebase Web API widoczny w kliencie jest konfiguracją publiczną projektu, a nie tajnym kluczem serwerowym. Ochrona danych zależy od reguł, konfiguracji Auth i limitów.
- Nie znaleziono warstwy uprawnień dla działań agenta, ponieważ agent nie jest jeszcze zaimplementowany.
- Brak jawnej polityki retencji i eksportu/usuwania pamięci AI.

### G. Build i zależności

- Brak pliku lockfile w drzewie repozytorium; \`npm install\` może pobierać różne wersje zależności po czasie.
- CI sprawdza składnię inline JS, ale nie ma zestawu testów domenowych, integracyjnych ani end-to-end.
- APK buduje się jako release, jeśli zestaw sekretów podpisujących jest dostępny; w przeciwnym razie CI tworzy debug APK.
- \`debug.keystore\` jest śledzony w repozytorium. Nie może być kluczem do podpisywania docelowych aktualizacji produkcyjnych.
- Workflow publikuje APK nawet, jeśli build EXE nie powiedzie się; może więc powstać release zawierający tylko APK. Trzeba jawnie zdecydować, czy jest to pożądane.
- Wersja Electron i Capacitor powinna zostać oceniona pod kątem aktualnych poprawek bezpieczeństwa i zgodności przed upgrade'em, a nie aktualizowana mechanicznie.

## 6. Ryzyka i priorytety

| Priorytet | Problem | Skutek | Działanie |
|---|---|---|---|
| P0 | Brak kopii i migracji danych przed zmianą schematu | utrata danych | backup i test odtworzenia |
| P0 | Whole-document sync | konflikty / nadpisywanie | nowy protokół synchronizacji |
| P0 | Brak walidacji działań agenta | błędne lub nieautoryzowane zmiany | policy engine i walidacja |
| P1 | Monolityczny index.html | kosztowna rozbudowa | moduły i warstwy |
| P1 | Brak lockfile i testów | niestabilne buildy | lockfile i test suite |
| P1 | Brak obserwowalności | trudne diagnozowanie | logi, identyfikatory operacji |
| P2 | Integracje Google niepełne | brak spójnego kalendarza/maili | OAuth i adaptery |
| P2 | Brak autonomii urządzeń | Foxx nie działa samodzielnie | Local Runtime per platforma |

## 7. Git i historia zmian

- \`main\` ma commit audytu \`8a909297...\`.
- PR #18 został scalony do \`main\` 28.12.2026 i dodaje osobną głowę lisa dla pozy chodzenia. Wcześniejsza notatka, że PR nie był scalony, była nieaktualna.
- PR #17 pozostaje otwarty. Gałąź \`revert/head-47\` zmienia animacje zabawy i geometrię głowy lisa; nie należy scalać go automatycznie, bez porównania wizualnego.
- Gałąź \`feature/foxx\` jest za \`main\` o 10 commitów i nie zawiera zmian do scalenia według porównania GitHub.
- W repozytorium są stare gałęzie feature/fix. Przed usuwaniem trzeba sprawdzić, czy nie zawierają unikalnych poprawek.

## 8. Kontrole poza repozytorium — do wykonania przed wdrożeniem

1. Firebase Console: Authentication providers, authorized domains, Firestore region, usage, billing plan, backup policy.
2. GitHub Settings: czy cztery sekrety Android release signing są skonfigurowane; kto ma dostęp do repo i Actions.
3. Android: czy debug-signed APK był kiedykolwiek dystrybuowany jako aktualizowalny build; jaki klucz podpisywał APK zainstalowany na telefonie.
4. Urządzenia: rzeczywisty model CPU/RAM/GPU komputera stacjonarnego i Lenovo; pomiar pamięci i temperatur przy lokalnym modelu.
5. Windows: zachowanie autostartu, tray, lokalnego serwera i aktualizacji po restarcie.
6. Android: ograniczenia baterii ColorOS, uprawnienia overlay, powiadomienia i praca WorkManager w tle.
7. Test danych: eksport lokalny i chmurowy, import na kopii, test konfliktu dwóch urządzeń.

## 9. Werdykt

FoxQuest nie wymaga wyrzucenia obecnych funkcji. Wymaga rozdzielenia ich od monolitycznego stanu, synchronizacji i UI. Najpierw należy zabezpieczyć dane, zdefiniować kontrakty i zbudować nowy fundament; dopiero potem przenosić istniejące widoki do nowych serwisów. Nie należy dodawać AI bezpośrednio do obecnego \`index.html\`.
