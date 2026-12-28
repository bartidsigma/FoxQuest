# Etap 0 — zabezpieczenie danych i synchronizacji

## Status

**Analiza kodu: wykonana częściowo. Zmiany produkcyjne: żadnych.**

Ten dokument jest pierwszym technicznym krokiem po audycie. Nie zmienia schematu Firestore, nie wykonuje migracji i nie dotyka danych konta. Przed zmianami wymagany jest backup oraz środowisko testowe.

## 1. Potwierdzone fakty z `main`

### 1.1 Obecna synchronizacja

W `www/index.html`:
- Firebase SDK 10.14.1 jest ładowany z CDN w wariancie compat.
- konfiguracja projektu Firebase znajduje się inline w kliencie; webowy `apiKey` jest identyfikatorem projektu, nie tajnym kluczem serwerowym.
- stan aplikacji jest trzymany w globalnym obiekcie `db` i lokalnie pod kluczem `foxquest` (z fallbackiem do starszego klucza).
- `save()` zapisuje cały stan do localStorage, a po 450 ms wykonuje `set(cloudData(), {merge:true})` w `users/{uid}`.
- `loadCloudUser()` pobiera dokument, a następnie zakłada listener `onSnapshot`.
- listener nadpisuje lokalne tablice i mapy polami ze snapshotu.
- tablice takie jak `tasks`, `notes`, `lessons` i `focus` są zapisywane jako całe wartości, a nie jako niezależne rekordy.

**Konsekwencja:** `merge:true` nie scala elementów tablic. Dwie zmiany różnych zadań wykonane na dwóch urządzeniach mogą doprowadzić do zastąpienia całej tablicy przez ostatni zapis.

### 1.2 Reguły Firestore

Obecny `firestore.rules` dopuszcza odczyt i zapis dokumentu `users/{userId}), jeżeli zalogowany UID jest równy `userId`.

To zapewnia podstawowy podział danych pomiędzy kontami, ale reguły:
- nie walidują schematu ani typów pól;
- nie ograniczają rozmiarów tablic i tekstów;
- nie chronią poszczególnych pól przed zmianą przez klienta;
- nie definiują jawnych reguł dla przyszłych podkolekcji.

Po migracji każda nowa ścieżka Firestore musi mieć świadomie zaprojektowane reguły. Reguła dla dokumentu nadrzędnego nie powinna być traktowana jako automatyczna ochrona podkolekcji.

### 1.3 Konfiguracja Firebase

W repozytorium nie znaleziono `firebase.json`. Reguły istnieją jako plik, ale repo nie zawiera obecnie widocznej konfiguracji CLI, która jednoznacznie wiązałaby projekt i ścieżki deployu. Nie wolno zakładać, że plik `firestore.rules` jest tym samym, co reguły aktualnie wdrożone w Firebase Console.

### 1.4 Android — dane lokalne

Kod natywny jest przechowywany w `native/`, a `native/install.py` kopiuje go do generowanego projektu Androida podczas CI.

`FoxWidget` i `FoxPlugin` używają Android SharedPreferences do danych widżetów i licznika wody. To lokalny cache/most do widżetów, nie pełna baza współdzielona z Firestore. Trzeba określić, które wartości są źródłowe, a które są tylko kopią do prezentacji.

`FoxCalendar` używa systemowego Calendar Provider. To dostęp do kalendarzy zsynchronizowanych z Androidem, a nie dowód istnienia pełnego OAuth Google Calendar API.

### 1.5 Uwierzytelnianie

W formularzu logowania kod próbuje utworzyć konto po błędach `auth/user-not-found` oraz `auth/invalid-credential`. Drugi kod może również oznaczać błędne hasło do istniejącego konta, więc komunikat i przepływ błędu wymagają poprawy. To problem UX/auth flow, nie dowód obejścia uwierzytelniania.

### 1.6 Build i podpisywanie APK

- Repozytorium śledzi plik `debug.keystore`.
- Gdy sekrety podpisywania release nie są skonfigurowane, workflow buduje debug APK.
- Job publikujący release może opublikować APK nawet wtedy, gdy EXE nie powstało.
- Nie znaleziono lockfile w głównym katalogu repozytorium.

Przed dystrybucją aktualizowalnych APK trzeba ustalić, jakim certyfikatem podpisany jest build zainstalowany na telefonie. Nie wolno zmieniać klucza release bez zaplanowanej migracji instalacji. Publicznego debug keystore nie należy używać do produkcyjnego podpisywania.

## 2. Docelowy minimalny protokół synchronizacji

Nie wdrażać go bezpośrednio w produkcji. Najpierw przygotować adapter i testy na danych testowych.

### 2.1 Zasady

1. Każdy rekord domenowy ma własne stabilne ID.
2. Zmiana jest zapisywana lokalnie przed wysłaniem do chmury.
3. Każda zmiana otrzymuje `operationId`, `deviceId`, `baseRevision`, `schemaVersion` i czas lokalny.
4. Operacje oczekujące trafiają do trwałego outbox na urządzeniu.
5. Operacje są idempotentne — ponowienie tego samego `operationId` nie tworzy drugiego efektu.
6. Konflikt jest rozstrzygany per encja/pole, nigdy przez zastąpienie całego stanu użytkownika.
7. Usunięcia są reprezentowane tombstone z czasem usunięcia i możliwością odzyskania.
8. Snapshot z chmury nie może bezwarunkowo zastąpić lokalnych zmian oczekujących w outbox.
9. Zmiany serwerowe i klientowskie są rozdzielone; klient nie może sam zmieniać pól audytu ani uprawnień.
10. Utrata połączenia nie może blokować lokalnego dodawania zadań i notatek.

### 2.2 Przepływ

```mermaid
flowchart TD
  A[UI / agent] --> B[Domain service]
  B --> C[Local database transaction]
  C --> D[Entity update]
  C --> E[Durable outbox operation]
  E --> F{Network available?}
  F -- No --> G[Keep queued locally]
  G --> F
  F -- Yes --> H[Sync worker]
  H --> I[Validate UID, schema, revision, policy]
  I --> J{Conflict?}
  J -- No --> K[Commit idempotently]
  J -- Yes --> L[Conflict resolver]
  L --> K
  K --> M[Pull changes by cursor]
  M --> N[Update local database]
  N --> O[Notify UI subscribers]
```

### 2.3 Model Firestore — kierunek, nie gotowa migracja

- `users/{uid}/profile/main` — ustawienia i małe preferencje.
- `users/{uid}/tasks/{taskId}` — pojedyncze zadania.
- `users/{uid}/notes/{noteId}` — pojedyncze notatki.
- analogiczne kolekcje dla pozostałych encji dopiero wtedy, gdy mają realną potrzebę synchronizacji lub osobnego dostępu.
- `users/{uid}/devices/{deviceId}` — rejestr urządzeń i capabilities.
- `users/{uid}/syncOperations/{operationId}` — ślad operacji, jeśli testy potwierdzą, że potrzebny jest wspólny dziennik.

Nie tworzyć kolekcji na zapas. Ostateczny model ma być wynikiem testów zapytań, kosztu odczytów/zapisów i reguł bezpieczeństwa.

### 2.4 Lokalna baza

Nie wybierać jeszcze SQLite ani IndexedDB w ciemno. Wykonać krótki spike na WWW, Electron i Capacitor:
- transakcje encji + outbox;
- trwałość po restarcie i offline;
- indeksy i migracje;
- dostęp z wielu okien;
- możliwość backupu i eksportu;
- kompatybilność z natywnymi widżetami.

Wstępny kandydat to IndexedDB dla wspólnej warstwy webowej, ale wybór musi uwzględnić ograniczenia Androida i przyszłego runtime w tle. Jeżeli nie spełni wymagań, porównać adapter SQLite.

## 3. Plan bezpiecznego wykonania

### Krok A — tylko odczyt i kopie

1. W Firebase Console potwierdzić właściwy projekt `foxquest-a78fe`, region Firestore, Authentication providers, authorized domains i plan rozliczeń.
2. Sprawdzić rzeczywiste reguły wdrożone w konsoli i porównać z repozytorium.
3. Wykonać eksport danych Firestore oraz osobny eksport JSON z aplikacji.
4. Zabezpieczyć eksport poza repozytorium; nie dodawać danych osobowych do Git.
5. Odtworzyć kopię w osobnym środowisku testowym i sprawdzić kompletność.
6. Potwierdzić, jaki certyfikat podpisuje aktualnie zainstalowany APK.

**Nie kontynuować migracji danych bez przejścia testu odtworzenia.**

### Krok B — środowisko testowe

1. Utworzyć osobny projekt Firebase lub wyraźnie odseparowaną bazę testową.
2. Dodać konfigurację CLI i jawny wybór projektu; produkcja nie może być domyślnym celem testów.
3. Dodać emulator Firestore/Auth do testów reguł i synchronizacji, jeżeli lokalny workflow to umożliwi.
4. Utworzyć zestaw danych testowych obejmujący wszystkie aktualne pola.
5. Zmierzyć rozmiar dokumentu użytkownika i liczbę rekordów.

### Krok C — prototyp synchronizacji

1. Zaimplementować adapter repozytorium dla jednej encji: Task.
2. Dodać lokalną transakcję oraz trwały outbox.
3. Zaimplementować idempotency i konflikt na podstawie `baseRevision`.
4. Przetestować dwie równoczesne edycje na dwóch klientach.
5. Dopiero po pozytywnych testach rozszerzyć wzorzec na Notes, Subjects, Lessons i pozostałe encje.

### Krok D — migrator

1. Zdefiniować `schemaVersion` starego dokumentu jako v0.
2. Zachować istniejące ID; brakujące ID mapować deterministycznie i zapisać mapę migracji.
3. Przenieść dane do nowego modelu bez kasowania starego dokumentu.
4. Porównać liczbę rekordów, pola, daty, relacje i duplikaty.
5. Uruchomić migrację na kopii i wykonać rollback.
6. Produkcyjne przełączenie dopiero po osobnej zgodzie i pozytywnym raporcie.

## 4. Testy akceptacyjne — warunek przejścia dalej

| Test | Warunek zaliczenia |
|---|---|
| Offline create | zadanie zostaje lokalnie i trafia do chmury po powrocie sieci |
| Dwa urządzenia, różne taski | obie zmiany są zachowane |
| Dwa urządzenia, ten sam task | konflikt jest jawny lub rozstrzygnięty według reguły, bez cichej utraty |
| Powtórzenie operacji | brak duplikatu |
| Snapshot podczas lokalnej edycji | pending lokalna zmiana nie znika |
| Usunięcie offline | tombstone synchronizuje się po powrocie sieci |
| Restart w trybie offline | outbox pozostaje trwały |
| Backup/restore | wszystkie encje i relacje są odtworzone |
| Zły UID | odczyt i zapis odrzucone przez reguły |
| Nieprawidłowy schemat | zapis odrzucony |
| Stary klient | nie nadpisuje nowych pól nieznanym stanem |

## 5. Co jest blokadą

- Brak potwierdzonego backupu i testu odtworzenia.
- Brak odczytu reguł i konfiguracji z Firebase Console.
- Nieznany status klucza podpisującego zainstalowany APK.
- Brak oddzielnego środowiska testowego.
- Nieustalona decyzja o lokalnej bazie.

## 6. Zakres zmian w tym etapie

Dozwolone: dokumentacja, testy na emulatorze i środowisku testowym, prototyp adaptera na gałęzi roboczej.

Niedozwolone przed spełnieniem blokad: migracja produkcyjnych danych, zmiana reguł produkcyjnych, kasowanie starego dokumentu, rotacja klucza APK, zmiana formatu backupu bez migratora.
