# Plan przebudowy FoxQuest → Foxx

## Zasada nadrzędna

Nie robić big-bang rewrite. Użytkownik chce duże, spójne aktualizacje, ale każda musi mieć testy, backup i możliwość rollbacku. Duży release może zawierać kilka modułów, lecz wewnątrz musi mieć małe, kontrolowane kroki.

Nie zmieniać obecnego UI ani nie usuwać funkcji w pierwszej migracji.

## Etap 0 — inwentaryzacja i zabezpieczenie

**Cel:** ustalić rzeczywisty stan produkcyjny.

Prace:
- potwierdzić działanie WWW, EXE, APK na urządzeniach;
- sprawdzić Firebase Console, region, billing, Auth i reguły;
- potwierdzić klucz podpisujący APK i sekrety GitHub;
- przygotować eksport danych i kopię Firestore;
- odtworzyć backup na koncie testowym;
- spisać wszystkie kolekcje i pola faktycznie używane;
- sprawdzić wszystkie otwarte PR-y i gałęzie.

Akceptacja:
- można odtworzyć dane z backupu;
- wiadomo, jaki klucz podpisuje obecny APK;
- jest testowe konto i osobny projekt Firebase lub bezpieczne środowisko testowe;
- żaden test nie modyfikuje produkcyjnych danych.

## Etap 1 — fundament kodu

**Cel:** rozdzielić warstwy bez zmiany funkcjonalności.

Prace:
- dodać lockfile i ustabilizować build;
- wprowadzić moduły ES lub bundler bez zmiany UX;
- wydzielić bootstrap, auth, state, persistence, rendering;
- wyeliminować wielokrotne opakowywanie globalnego \`renderAll\`;
- wprowadzić schematy danych i migracje wersji;
- wydzielić domenową logikę planowania, XP, Focus i streak;
- dodać testy jednostkowe do obecnych funkcji.

Akceptacja:
- WWW/EXE/APK mają ten sam UX i zachowanie;
- wszystkie istniejące funkcje przechodzą testy regresji;
- brak bezpośrednich zapisów do Firestore z widoków;
- build jest powtarzalny z lockfile.

## Etap 2 — lokalna baza i nowa synchronizacja

**Cel:** naprawić fundament wielourządzeniowy.

Prace:
- wybrać lokalny storage po spike'u: SQLite lub adapter IndexedDB/SQLite zależnie od platformy;
- wprowadzić repozytoria per domena;
- zdefiniować outbox/inbox, operationId, revision i tombstones;
- dodać conflict resolver per encja;
- dodać kolekcje Firestore per encja;
- napisać migrator ze starego dokumentu;
- uruchomić testy równoczesnych zmian telefonu i desktopu.

Akceptacja:
- zadanie utworzone offline synchronizuje się po powrocie sieci;
- edycja tego samego zadania na dwóch urządzeniach nie powoduje cichej utraty danych;
- powtórzona operacja nie tworzy duplikatu;
- usunięcie jest synchronizowane i możliwe do odzyskania;
- stary dokument pozostaje dostępny do rollbacku.

## Etap 3 — Agent Foundation

**Cel:** zbudować minimalny działający agent bez integracji wysokiego ryzyka.

Prace:
- Agent Orchestrator;
- Context Builder;
- Tool Registry i JSON Schema;
- Policy Engine;
- Action Log;
- prosty Model Router;
- lokalny endpoint modelu na desktopie;
- deterministyczne narzędzia do odczytu i tworzenia zadań/notatek;
- interfejs Chat AI i podgląd planu działań.

Akceptacja:
- Foxx potrafi odczytać zadania i kalendarz;
- utworzyć zadanie z rozmowy;
- wykonać wieloetapowe polecenie;
- pokazać plan przed istotną zmianą;
- zalogować narzędzia i wynik;
- nie wykonuje akcji R3 bez potwierdzenia.

## Etap 4 — Planning, Memory i Proactive Engine

**Cel:** agent zaczyna rozumieć zależności i działać proaktywnie.

Prace:
- zintegrować istniejący Planner jako deterministyczne narzędzie;
- kontekst szkoły, projektów, celów, Focus i dostępnego czasu;
- pamięć durable/episodic/knowledge;
- raporty dzienne i tygodniowe;
- event-driven scheduler;
- propozycje automatyzacji i konfliktów.

Akceptacja:
- plan bierze pod uwagę terminy, obciążenie i lekcje;
- sugestie są odróżnione od wykonanych zmian;
- pamięć można przeglądać i poprawiać;
- zwykłe przypomnienia działają bez uruchomionego LLM.

## Etap 5 — Multi-device runtime

**Cel:** komputer, laptop i telefon współpracują, ale nie są od siebie zależne.

Prace:
- rejestr urządzeń i capability heartbeat;
- job queue, lease, timeout i retry;
- lokalny model na telefonie po benchmarku;
- routing desktop → laptop → phone według dostępności i zasobów;
- Android WorkManager i lokalne powiadomienia;
- Windows background runtime i autostart;
- per-device pause/stop.

Akceptacja:
- telefon działa offline z podstawowymi funkcjami;
- desktop przejmuje trudniejsze zadanie, gdy jest dostępny;
- po wyłączeniu desktopu telefon nie traci przypomnień;
- job nie wykonuje się dwa razy;
- urządzenia mogą zostać zatrzymane niezależnie.

## Etap 6 — Integracje

**Cel:** pełny dostęp do usług zewnętrznych.

Prace:
- Google Calendar OAuth i synchronizacja wydarzeń;
- Gmail OAuth z minimalnymi zakresami;
- kontakty i Android API;
- przeglądarka/research;
- Windows filesystem z ograniczonymi scope;
- bezpieczny magazyn tokenów;
- approval flow dla działań zewnętrznych.

Akceptacja:
- odczyt i zapis kalendarza zgodnie z uprawnieniami;
- e-mail jest tylko przygotowany, dopóki użytkownik nie potwierdzi wysłania;
- tokeny nie trafiają do repozytorium, logów ani lokalnego plaintext;
- cofnięcie uprawnień zatrzymuje dalsze działania.

## Etap 7 — Stabilizacja i wydanie

**Cel:** niezawodny release.

Prace:
- testy end-to-end dla WWW/EXE/APK;
- testy sync i offline;
- testy migracji i rollback;
- monitoring błędów i diagnostyka;
- aktualizacje aplikacji z podpisem;
- kopie zapasowe i odtwarzanie;
- performance budget dla każdego urządzenia.

Akceptacja:
- release jest podpisany właściwym kluczem;
- rollback jest sprawdzony;
- nie ma krytycznych regresji;
- koszty chmury są mierzone i ograniczone.

## Test matrix

| Scenariusz | Oczekiwany wynik |
|---|---|
| Utworzenie task offline na telefonie | lokalny zapis, późniejszy sync |
| Edycja tego samego task na dwóch urządzeniach | jawny merge/conflict, bez cichej utraty |
| Desktop offline | telefon działa lokalnie |
| Długie zadanie AI | delegacja z timeoutem lub fallback |
| Duplikat joba | jeden efekt dzięki idempotency |
| Odrzucone potwierdzenie | brak wykonania |
| Błąd narzędzia | rollback/komunikat, log |
| Migracja v0 → v1 | liczby i relacje zgodne |
| Przywrócenie backupu | dane odtworzone na środowisku testowym |
| Brak sekretów signing | CI nie publikuje pozornie produkcyjnego APK bez jawnego oznaczenia |

## Plan rollbacku

- Każdy etap ma osobną gałąź i PR.
- Przed zmianą danych: eksport i snapshot.
- Migracja ma być powtarzalna i idempotentna.
- Nowy klient musi rozpoznawać starszą wersję schematu.
- Nie usuwać starego dokumentu do czasu potwierdzenia migracji.
- Jeśli synchronizacja zawiedzie, zatrzymać dual-write, zachować outbox i wrócić do poprzedniego klienta.
- Każdy release ma mieć numer wersji, artefakty i instrukcję odtworzenia.

## Co zrobić jako pierwsze

1. Zamknąć audyt środowiskowy Firebase/Android/Windows.
2. Zabezpieczyć backup i potwierdzić klucz podpisujący APK.
3. Dodać lockfile i testy dla obecnego \`planner.js\`.
4. Zaprojektować kontrakty encji i migrator.
5. Dopiero wtedy rozpocząć refaktor monolitu.
