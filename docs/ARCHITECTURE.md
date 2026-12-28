# Docelowa architektura Foxx

## 1. Cel

Foxx ma być jednym osobistym agentem działającym na kilku urządzeniach, ale bez pojedynczego punktu awarii. Telefon musi samodzielnie wykonywać podstawowe zadania offline; komputer stacjonarny jest głównym źródłem mocy, laptop drugim, telefon trzecim.

Docelowy układ:
- istniejący cyberpunkowy interfejs pozostaje;
- logika aplikacji zostaje oddzielona od widoków;
- AI jest orkiestratorem korzystającym z narzędzi, a nie bezpośrednim edytorem bazy;
- dane są lokalne i synchronizowane operacjami, nie jednym nadpisywanym dokumentem;
- modele uruchamiane są tylko wtedy, gdy są potrzebne;
- przypomnienia i rutynowe automatyzacje działają deterministycznie, bez stałego wywoływania LLM.

## 2. Diagram wysokiego poziomu

\`\`\`mermaid
flowchart TB
  UI[FoxQuest UI / Chat / Dashboard] --> APP[Application Services]
  APP --> DOMAIN[Domain Core]
  APP --> AGENT[Agent Orchestrator]
  AGENT --> POLICY[Policy & Permission Engine]
  AGENT --> ROUTER[Model Router]
  AGENT --> TOOLS[Tool Registry]
  POLICY --> TOOLS
  ROUTER --> DESKTOP[Desktop Local Model]
  ROUTER --> LAPTOP[Laptop Local Model]
  ROUTER --> PHONE[Phone Local Model]
  TOOLS --> DOMAIN
  DOMAIN --> LOCAL[Local Repository / SQLite]
  LOCAL <--> SYNC[Sync Engine / Outbox]
  SYNC <--> CLOUD[Firestore Sync Gateway]
  CLOUD --> EXT[Cloud Functions / External Integrations]
  TOOLS --> OS[Windows / Android APIs]
  TOOLS --> GOOGLE[Calendar / Gmail OAuth]
  AGENT --> AUDIT[Action Log & Memory]
\`\`\`

## 3. Warstwy

### 3.1 Presentation
- Dashboard, Chat AI, Action Center, Activity, Automations, Memory, AI Settings.
- Istniejące zakładki School, Focus, Calendar, Mind Map, Notes zostają.
- Widoki nie zapisują bezpośrednio do Firestore ani localStorage.
- UI wysyła intencje/komendy do Application Services i renderuje stan.
- Lisek pozostaje wizualnym companionem; stan agenta może sterować jego animacją, ale animacja nie może blokować logiki aplikacji.

### 3.2 Application Services
Warstwa przypadków użycia, np.:
- \`CreateTask\`, \`CompleteTask\`, \`MoveTask\`;
- \`GenerateDailyPlan\`, \`ApplyScheduleProposal\`;
- \`CreateNote\`, \`LinkNoteToProject\`;
- \`StartFocusSession\`, \`FinishFocusSession\`;
- \`CreateCalendarEvent\`, \`SendEmail\`;
- \`RunResearch\`, \`SaveKnowledgeSource\`.

Ta warstwa weryfikuje wejście, wywołuje domenę, zapisuje operację i publikuje zdarzenie.

### 3.3 Domain Core
Niezależne od platformy reguły i modele:
- Tasks & Projects;
- Calendar & Schedule;
- School;
- Notes & Knowledge;
- Goals & Habits;
- Focus;
- Memory;
- Device/Agent Actions.

Czysta logika planowania z \`planner.js\` powinna trafić do domenowego Planning Engine jako deterministyczny algorytm, który AI może wywołać i którego wynik może wyjaśnić. Nie wyrzucać istniejącego algorytmu bez testów porównawczych.

### 3.4 Agent Core
- Context Builder: zbiera tylko kontekst potrzebny do danego zadania.
- Intent/Task Planner: zamienia polecenie na kroki.
- Model Router: wybiera model i urządzenie.
- Tool Registry: jawna lista narzędzi i schematów.
- Policy Engine: sprawdza uprawnienia i poziom ryzyka.
- Executor: wykonuje zatwierdzone narzędzia.
- Verifier: sprawdza, czy skutek nastąpił.
- Memory Manager: proponuje zapis/aktualizację pamięci.
- Audit Log: zapisuje decyzję, użyte narzędzia i rezultat.

Model nie otrzymuje bezpośredniego dostępu do bazy ani systemu operacyjnego. Model może zaproponować wywołanie narzędzia; kod aplikacji waliduje je i decyduje, czy jest dozwolone.

### 3.5 Local Runtime per device
Każde urządzenie ma własny Local Runtime:
- Desktop Runtime: Windows, lokalny model, dostęp do plików w dozwolonych zakresach, powiadomienia, tray, harmonogram.
- Laptop Runtime: podobny zestaw, model dobierany do rzeczywistego sprzętu.
- Mobile Runtime: Android WorkManager, powiadomienia, lokalna baza, kalendarz systemowy, widgety, model mały i uruchamiany na żądanie.

Runtime musi działać także wtedy, gdy pozostałe urządzenia są wyłączone. Brak komputera oznacza wolniejsze lub ograniczone wykonanie, nie całkowity brak działania.

### 3.6 Cloud / Sync Gateway
- Firebase Authentication pozostaje tożsamością użytkownika.
- Firestore przechowuje zsynchronizowane dane i kolejki.
- Cloud Functions mogą obsługiwać operacje wymagające zaufanego środowiska, webhooki i OAuth token exchange.
- Nie uruchamiać płatnego AI API w chmurze domyślnie.
- Klucze OAuth i tokeny odświeżania przechowywać w bezpiecznym magazynie serwerowym, nie w frontendzie ani w paczce EXE/APK.

## 4. Przepływ danych i komend

### Komenda użytkownika
1. UI przyjmuje polecenie tekstowe lub głosowe.
2. Context Builder pobiera odpowiednie dane i preferencje.
3. Router wybiera lokalny model lub deterministyczny handler.
4. Planner tworzy listę kroków.
5. Policy Engine klasyfikuje działania.
6. Executor wywołuje narzędzia przez Application Services.
7. Każda zmiana ma identyfikator, walidację, preconditions i log.
8. Verifier sprawdza wynik.
9. Memory Manager zapisuje tylko przydatne, trwałe wnioski.
10. UI pokazuje wynik, źródła, wykonane działania i ewentualne błędy.

### Przykład delegowania między urządzeniami
\`\`\`mermaid
sequenceDiagram
  participant P as Phone Agent
  participant S as Sync Queue
  participant D as Desktop Agent
  participant C as Shared Data
  P->>P: Rozpoznaj polecenie i wymagane zasoby
  P->>S: Utwórz job z ID, zakresem i timeoutem
  S->>D: Dostarcz job, gdy desktop online
  D->>D: Sprawdź uprawnienia i możliwości
  D->>C: Zapisz rezultat / artefakt
  D->>S: Oznacz job jako ukończony
  S->>P: Dostarcz status
  Note over P,D: Jeśli desktop offline, telefon wykonuje lokalny fallback albo wyjaśnia ograniczenie
\`\`\`

Każdy job ma lease/timeout, retry limit, idempotency key i status. Dwa urządzenia nie mogą wykonać tej samej operacji zewnętrznej bez wspólnej blokady/klucza idempotencji.

## 5. Synchronizacja i offline-first

Docelowo każde urządzenie zapisuje zmiany do własnej lokalnej bazy i kolejki outbox. Sync Engine przesyła operacje do chmury, a następnie pobiera brakujące zmiany.

Zalecane elementy każdej operacji:
- \`operationId\` — UUID;
- \`entityType\`, \`entityId\`;
- \`operationType\`;
- \`payload\`;
- \`baseRevision\`;
- \`deviceId\`;
- \`createdAt\`;
- \`schemaVersion\`;
- \`idempotencyKey\`.

Nie trzeba od razu implementować pełnego CRDT. W pierwszej wersji wystarczy:
- oddzielne dokumenty/rekordy encji;
- aktualizacje pól zamiast nadpisywania całych kolekcji;
- rewizje i reguły konfliktów per typ danych;
- tombstones dla usunięć;
- dziennik operacji;
- wykrywanie konfliktu i ekran rozwiązania, jeśli automatyczne scalenie nie jest bezpieczne.

## 6. Model bezpieczeństwa

- Domyślnie read-only dla nowych integracji.
- Uprawnienia per urządzenie i per integracja.
- Zakres dostępu do plików musi być widoczny i możliwy do ograniczenia.
- Potwierdzenie dla wysyłania e-maili, udostępniania, usuwania ważnych plików i nieodwracalnych działań zewnętrznych.
- Działania wewnętrzne powinny mieć undo/rollback, jeśli to możliwe.
- Model nie może sam zwiększać uprawnień.
- Każde narzędzie waliduje dane i tożsamość użytkownika.
- Sekrety i tokeny nie mogą być zapisane w repozytorium ani kliencie.
- Audit Log musi umożliwiać podgląd i cofnięcie operacji, gdzie to możliwe.

## 7. Rekomendowany układ katalogów docelowych

To propozycja, nie obecna struktura. Migracja powinna być stopniowa i nie wymaga natychmiastowego przeniesienia całego UI.

\`\`\`text
src/
├── app/                    # bootstrap, routing, composition root
├── presentation/
│   ├── dashboard/
│   ├── chat/
│   ├── school/
│   ├── calendar/
│   ├── focus/
│   ├── notes/
│   ├── mind-map/
│   ├── action-center/
│   └── settings/
├── domain/
│   ├── tasks/
│   ├── projects/
│   ├── calendar/
│   ├── school/
│   ├── notes/
│   ├── goals/
│   ├── focus/
│   ├── planning/
│   ├── memory/
│   └── devices/
├── application/
│   ├── commands/
│   ├── queries/
│   ├── services/
│   └── events/
├── agent/
│   ├── orchestrator/
│   ├── context/
│   ├── model-router/
│   ├── tools/
│   ├── policies/
│   ├── executor/
│   ├── memory/
│   └── audit/
├── infrastructure/
│   ├── persistence/
│   ├── sync/
│   ├── firebase/
│   ├── oauth/
│   └── logging/
├── platforms/
│   ├── desktop/
│   ├── android/
│   └── web/
└── shared/
    ├── contracts/
    ├── schemas/
    └── utils/

tests/
├── unit/
├── integration/
├── sync/
├── agent/
└── e2e/

docs/
\`\`\`

Zalecenie: zachować JavaScript, dopóki nie zostanie przygotowany działający build z testami. TypeScript jest dobrym kierunkiem dla kontraktów i agentowych narzędzi, ale migracja całego projektu na raz zwiększyłaby ryzyko. Najpierw wprowadzić moduły i schematy; następnie stopniowo typować nowe warstwy.

## 8. Technologie — wybór ostrożny

| Obszar | Kierunek |
|---|---|
| UI | Obecny HTML/CSS/JS zachować na start |
| Desktop | Electron pozostaje |
| Android | Capacitor pozostaje; natywne moduły przez pluginy |
| Auth | Firebase Auth |
| Sync | Firestore jako transport/synchronizacja |
| Lokalna baza | SQLite na urządzeniach; wybór biblioteki po spike'u |
| AI runtime | Lokalny serwer/model na desktop/laptop; mały runtime mobilny |
| Agent | Własny, mały orchestrator + jawne narzędzia |
| Walidacja | JSON Schema lub równoważne schematy |
| Testy | Node test runner/Vitest po wyborze toolchainu; Playwright dla UI |
| CI | GitHub Actions, lockfile, testy i build matrix |

Nie dodawać frameworka, bazy wektorowej ani usług AI w chmurze tylko dlatego, że są popularne. Każda zależność musi rozwiązywać konkretny problem i przejść ocenę kosztu oraz wydajności.

## 9. Rzeczy wymagające prototypu

1. Jeden mały model na telefonie: rzeczywiste opóźnienie, pamięć i zużycie baterii.
2. Lokalny model na laptopie i desktopie po sprawdzeniu CPU/RAM/GPU.
3. Wspólny kontrakt jobów i delegowanie do urządzenia.
4. SQLite + sync adapter dla Firestore.
5. OAuth Google Calendar i Gmail z minimalnymi zakresami.
6. Natywne powiadomienia niezależne od uruchomionego LLM.

## 10. Czego nie robić

- Nie umieszczać modelu AI w \`index.html\`.
- Nie dawać modelowi bezpośredniego dostępu do Firestore, filesystemu ani shell.
- Nie wysyłać całego profilu i wszystkich notatek do modelu przy każdej komendzie.
- Nie uruchamiać modeli stale w tle tylko po to, by pilnować terminów.
- Nie zakładać, że telefon może utrzymywać proces AI przez całą dobę.
- Nie uzależniać powiadomień od komputera.
- Nie przenosić wszystkich danych do chmury bez klasyfikacji prywatności.
