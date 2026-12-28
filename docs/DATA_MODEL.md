# Model danych i synchronizacja

## 1. Obecny model

W \`www/index.html\` główny stan aplikacji znajduje się w globalnym obiekcie \`db\`. Aktualnie rozpoznane pola:

| Pole | Znaczenie | Gdzie używane |
|---|---|---|
| \`tasks\` | zadania, questy i zadania szkolne | dashboard, calendar, planner, school |
| \`moods\` | dzienna energia/nastrój | dashboard, planner |
| \`sleep\` | liczba godzin snu per dzień | levelup, Health Connect |
| \`water\` | licznik wody per dzień | levelup, Android widget |
| \`nodes\` | węzły mapy myśli | mind map |
| \`subjects\` | przedmioty | School Hub |
| \`lessons\` | plan lekcji | School Hub, planner |
| \`focus\` | historia sesji | Focus, Weekly Review |
| \`focusActive\` | aktywna sesja Focus | Focus |
| \`notes\` | notatki | Notes, Weekly Review |
| \`repo\` | identyfikator repozytorium | migracja ze starej nazwy |

Dane są przechowywane lokalnie w \`localStorage\` pod kluczem \`foxquest\` (z fallbackiem do starszego klucza) i wysyłane do \`users/{uid}\` w Firestore.

## 2. Obecny przepływ synchronizacji

\`\`\`mermaid
flowchart TD
  A[UI mutates global db] --> B[save()]
  B --> C[localStorage]
  B --> D[450 ms debounce]
  D --> E[set users/uid with merge]
  E --> F[Firestore onSnapshot]
  F --> G[replace local db fields]
  G --> H[renderAll()]
\`\`\`

To prosty mechanizm, ale nie jest bezpiecznym protokołem wielourządzeniowym. \`merge:true\` scala pola dokumentu, ale nie scala semantycznie elementów tablic. Gdy dwa urządzenia zmienią \`tasks\`, zapis jednego urządzenia może zastąpić całą tablicę drugiego.

## 3. Problemy wymagające naprawy

1. Cały stan użytkownika jest jednym dokumentem. Firestore ma limit rozmiaru dokumentu 1 MiB.
2. Brak osobnych wersji i identyfikatorów operacji.
3. Brak trwałej kolejki zmian offline.
4. Listener zastępuje lokalne tablice i mapy.
5. Brak zasad konfliktów per encja.
6. Brak tombstones i bezpiecznej synchronizacji usunięć.
7. \`focusActive\` jest jednym współdzielonym stanem, chociaż sesja może być aktywna na więcej niż jednym urządzeniu.
8. Nie ma jawnego \`schemaVersion\`.
9. Import/eksport nie obejmuje w pełni przyszłych typów danych i nie wykonuje migracji.
10. Brak limitów i walidacji pól na poziomie reguł lub zaufanego backendu.

## 4. Docelowe encje

Proponowana struktura logiczna (nie musi być odwzorowana 1:1 na kolekcje Firestore):

| Encja | Główne pola | Uwagi |
|---|---|---|
| UserProfile | id, timezone, locale, preferences | małe ustawienia konta |
| Task | id, title, description, status, dueAt, priority, estimate, projectId, subjectId | jedno źródło prawdy dla zadań |
| Project | id, title, status, goalId, dates, priority | powiązania z zadaniami |
| CalendarEvent | id, provider, externalId, startAt, endAt, timezone, status | własne i zewnętrzne wydarzenia |
| Subject | id, title, color, metadata | szkoła |
| Lesson | id, subjectId, weekday, start, duration, exceptions | plan cykliczny |
| Note | id, body, tags, category, links, sourceIds | notatki i baza wiedzy |
| Goal | id, title, horizon, status, milestones | cele długoterminowe |
| Habit | id, schedule, trackingPolicy | nawyki |
| FocusSession | id, deviceId, taskId, startedAt, endedAt, state | sesje per urządzenie |
| DailyMetric | date, mood, sleep, water | dane dzienne; prywatność do ustalenia |
| MindMapNode | id, parentId, title, position, links | graf wiedzy/myśli |
| AgentMemory | id, type, content, source, confidence, updatedAt, expiresAt | pamięć kontrolowana przez użytkownika |
| AgentAction | id, requestId, tool, inputSummary, status, resultSummary, undoRef | historia działań |
| AgentSuggestion | id, category, proposal, status, createdAt | propozycje |
| Device | id, platform, capabilities, lastSeenAt, availability | bez dokładnego śledzenia lokalizacji |
| DeviceJob | id, targetCapability, payloadRef, lease, status, attempts | delegowanie |

## 5. Wspólne pola i kontrakty

Dla synchronizowanych encji:
- \`id\`: stabilny UUID;
- \`userId\`: właściciel;
- \`createdAt\`, \`updatedAt\`: serwerowe znaczniki czasu, jeśli online;
- \`revision\`: rosnąca wersja encji;
- \`schemaVersion\`: wersja kontraktu;
- \`originDeviceId\`: urządzenie inicjujące;
- \`deletedAt\`: tombstone, jeśli usunięto;
- \`lastOperationId\`: identyfikator ostatniej operacji.

Nie przechowywać obiektu całej historii w jednym polu. Duże załączniki i pliki trzymać osobno, a w encjach zapisywać referencje.

## 6. Docelowy układ Firestore

Proponowany kształt:

\`\`\`text
users/{uid}/profile/main
users/{uid}/tasks/{taskId}
users/{uid}/projects/{projectId}
users/{uid}/events/{eventId}
users/{uid}/subjects/{subjectId}
users/{uid}/lessons/{lessonId}
users/{uid}/notes/{noteId}
users/{uid}/goals/{goalId}
users/{uid}/habits/{habitId}
users/{uid}/focusSessions/{sessionId}
users/{uid}/dailyMetrics/{date}
users/{uid}/mindMapNodes/{nodeId}
users/{uid}/agentMemory/{memoryId}
users/{uid}/agentActions/{actionId}
users/{uid}/agentSuggestions/{suggestionId}
users/{uid}/devices/{deviceId}
users/{uid}/deviceJobs/{jobId}
users/{uid}/syncOperations/{operationId}
\`\`\`

To propozycja. W praktyce kolekcje powinny powstać tylko wtedy, gdy potrzebne są zapytania, synchronizacja lub kontrola dostępu. Małe ustawienia mogą pozostać w profilu.

## 7. Zasady konfliktów

Nie stosować jednego globalnego last-write-wins dla całego profilu.

| Dane | Zasada |
|---|---|
| Task title/description | konflikt pola; nowsza rewizja albo ekran wyboru |
| Task status | operacja idempotentna; completion ma datę i źródło |
| Due date / plan | preferować konflikt jawny, bo zmienia harmonogram |
| Notes | rewizje treści; zachować kopię konfliktową |
| Mind map position | last-write-wins dla pozycji, jeśli to akceptowalne |
| Daily metrics | merge per data i pole |
| FocusSession | rekord per sesja/per urządzenie, nie jeden globalny \`focusActive\` |
| AgentMemory | wersje i historia zmian; nie nadpisywać bez śladu |
| Delete | tombstone, synchronizacja i możliwość odzyskania |

## 8. Outbox/inbox

Każde urządzenie zapisuje lokalną zmianę i rekord outbox w jednej lokalnej transakcji. Po uzyskaniu sieci wysyła operację. Backend/Sync Engine sprawdza:
- UID i urządzenie;
- schemaVersion;
- operationId i idempotency;
- baseRevision;
- dozwolone przejście statusu;
- zakres uprawnień.

Po akceptacji operacja trafia do wspólnego stanu. Urządzenia pobierają zmiany od ostatniego kursora i aktualizują lokalną bazę. Powtórzenie tej samej operacji nie może tworzyć duplikatu.

## 9. Migracja z obecnego dokumentu

1. Zatrzymać ryzykowne zmiany schematu i wykonać eksport JSON.
2. Zapisać snapshot dokumentu Firestore dla konta testowego.
3. Dodać migrator \`v0 -> v1\`, który odczyta obecne tablice i mapy.
4. Zachować identyfikatory istniejących obiektów; jeśli brakuje ID, generować je deterministycznie z hash/namespace i zachować mapę migracji.
5. Zapisać rekordy w nowych kolekcjach.
6. Porównać liczbę rekordów, pola, relacje i daty.
7. Włączyć tryb dual-read/dual-write wyłącznie na środowisku testowym.
8. Po testach przełączyć konto testowe na nowy model.
9. Produkcyjną migrację wykonać z kopią, logiem i procedurą rollback.
10. Stary dokument pozostawić tylko do odczytu przez uzgodniony okres, następnie zarchiwizować.

Nie usuwać starego dokumentu automatycznie po migracji.

## 10. Backup, eksport i odzyskiwanie

- Backup automatyczny przed migracją i przed dużymi zmianami.
- Eksport użytkownika do wersjonowanego JSON.
- Test przywracania na odrębnym koncie testowym.
- Kopie bazy lokalnej na urządzeniu, z szyfrowaniem danych wrażliwych.
- Retencja i usuwanie danych muszą być jawne.
- Backup nie może zawierać kluczy, tokenów OAuth ani haseł.

## 11. Reguły Firestore

Reguły powinny:
- ograniczać każdą ścieżkę do UID;
- walidować wymagane pola, typy i zakresy;
- odrzucać nieznane lub niedozwolone pola, jeśli to możliwe;
- ograniczać rozmiary tekstów i tablic;
- rozdzielać dane użytkownika od urządzeń i kolejek;
- zabraniać klientowi modyfikowania pól serwerowych i logów nieprzeznaczonych do zapisu klienta.

Dla operacji OAuth, wysyłania wiadomości, delegowania do urządzeń i innych działań uprzywilejowanych używać zaufanej warstwy serwerowej.
