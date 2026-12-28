# Specyfikacja Foxx AI Agent

## 1. Rola

Foxx jest osobistym agentem organizującym szkołę, projekty, zadania, cele, notatki, kalendarz, Focus, nawyki i research. Nie jest wyłącznie chatbotem. Potrafi analizować dane, przygotować plan, wywołać narzędzia i zweryfikować wynik.

Agent nie ma bezpośredniego, niekontrolowanego dostępu do bazy, systemu plików, powłoki ani kont Google. Każde działanie przechodzi przez jawny Tool Registry i Policy Engine.

## 2. Uzgodnione zachowanie

- Samodzielność: wysoka.
- Inicjatywa: bardzo wysoka, ale filtrowana według znaczenia i Focus Mode.
- Niepewność: agent może wnioskować, ale ma ujawniać istotne założenia.
- Charakter: profesjonalny przy organizacji, swobodniejszy w zwykłej rozmowie.
- Niezrealizowany plan: analiza przyczyny i adaptacja, bez zawstydzania.
- Raporty: szczegółowe, poranne, wieczorne, tygodniowe i projektowe.
- Głos i tekst; przycisk aktywacji jako domyślny sposób, wake word opcjonalny.
- Pamięć: agent proponuje/zapisuje ważne trwałe wnioski, użytkownik może je przeglądać i poprawiać.
- Research: źródła, daty pozyskania i ocena aktualności.
- Działania zewnętrzne i nieodwracalne wymagają potwierdzenia.
- Foxx może tworzyć narzędzia i przygotowywać zmiany kodu, ale instalacja i wdrożenie wymagają zgody.
- Użytkownik może zatrzymać agenta oddzielnie na każdym urządzeniu.

## 3. Potok obsługi polecenia

\`\`\`mermaid
flowchart TD
  INPUT[Text / Voice / Event] --> INTENT[Intent & Context Builder]
  INTENT --> PLAN[Task Planner]
  PLAN --> ROUTE[Model Router]
  ROUTE --> PROPOSAL[Tool Calls / Plan]
  PROPOSAL --> POLICY{Policy & Risk Gate}
  POLICY -->|Allowed| EXEC[Tool Executor]
  POLICY -->|Approval required| APPROVE[Ask user]
  APPROVE -->|Approved| EXEC
  APPROVE -->|Rejected| STOP[Cancel / alternative]
  EXEC --> VERIFY[Verify result]
  VERIFY --> LOG[Audit Log]
  VERIFY --> MEMORY[Memory Manager]
  LOG --> RESPONSE[Explain outcome]
  MEMORY --> RESPONSE
\`\`\`

W praktyce część poleceń powinna omijać LLM. Dodanie prostego zadania, timer i przypomnienie mogą być obsługiwane deterministycznie. LLM jest używany do rozumienia niejednoznacznych poleceń, planowania, analizy i researchu.

## 4. Model Router

Hierarchia:
1. Desktop — największa dostępna moc.
2. Laptop Lenovo — drugi poziom.
3. Telefon OPPO — lokalny, lekki agent i fallback.

Router wybiera nie tylko według hierarchii, ale według:
- dostępności urządzenia;
- możliwości modelu i kontekstu;
- RAM/CPU/GPU;
- baterii i temperatury;
- prywatności danych;
- szacowanego czasu i kosztu.

Telefon powinien samodzielnie wykonać proste zadania offline. Trudne polecenie może przekazać komputerowi, jeśli jest dostępny. Gdy nie jest dostępny, agent wykonuje możliwą część lub jasno komunikuje ograniczenie.

Nie zakładać konkretnego modelu ani rozmiaru LLM przed pomiarem urządzeń. Najpierw benchmark na docelowych urządzeniach.

## 5. Katalog narzędzi

Przykładowe narzędzia:
- \`get_tasks\`, \`create_task\`, \`update_task\`, \`complete_task\`;
- \`get_daily_schedule\`, \`generate_daily_plan\`, \`propose_schedule_change\`;
- \`get_projects\`, \`create_project\`, \`update_project\`;
- \`create_note\`, \`search_notes\`, \`link_knowledge\`;
- \`start_focus_session\`, \`pause_focus_session\`, \`finish_focus_session\`;
- \`get_calendar_events\`, \`create_calendar_event\`, \`update_calendar_event\`;
- \`search_web\`, \`compare_sources\`, \`save_research\`;
- \`get_device_capabilities\`, \`delegate_job\`;
- \`get_memory\`, \`propose_memory_update\`;
- \`get_weekly_insights\`, \`create_automation_proposal\`.

Każde narzędzie ma:
- JSON Schema wejścia i wyjścia;
- poziom ryzyka;
- wymagany scope;
- walidację UID i uprawnień;
- idempotency key;
- timeout i retry policy;
- opis skutku i możliwość undo;
- testy jednostkowe i integracyjne.

## 6. Poziomy ryzyka i zatwierdzenia

| Klasa | Przykłady | Zasada |
|---|---|---|
| R0 — odczyt | odczyt zadań, kalendarza, notatek | bez pytania w ramach przyznanego dostępu |
| R1 — lokalna, odwracalna zmiana | utworzenie zadania, zmiana priorytetu, plan jako draft | może wykonać samodzielnie, zapis w logu, undo |
| R2 — istotna zmiana | masowe przesunięcie terminów, reorganizacja planu, zmiana wielu rekordów | pokaż podgląd lub użyj zatwierdzonego zakresu autonomii; zawsze możliwość cofnięcia |
| R3 — zewnętrzne/nieodwracalne | wysłanie e-maila, udostępnienie pliku, usunięcie ważnych danych, zakup, działanie na zewnętrznej stronie | wyraźne potwierdzenie przed wykonaniem |

Model nie może sam nadać sobie uprawnień. Zmiana scope wymaga decyzji użytkownika. Każde potwierdzenie powinno pokazywać dokładnie, co zostanie wykonane, do kogo/na czym i z jakim skutkiem.

## 7. Pamięć

Typy pamięci:
- Durable: stabilne preferencje, cele, zasady pracy i informacje o projektach.
- Operational: aktualne zadania i terminy; powinny być odczytywane z bieżących encji, a nie dublowane w pamięci semantycznej.
- Episodic: doświadczenia, skuteczne metody, odrzucone sugestie, korekty.
- Knowledge: informacje z researchu wraz ze źródłem, datą i aktualnością.

Każdy rekord pamięci powinien zawierać:
- typ i treść;
- źródło i uzasadnienie;
- poziom pewności;
- datę utworzenia i ostatniej weryfikacji;
- datę wygaśnięcia, jeśli ma sens;
- status (proposed/active/superseded);
- możliwość edycji i usunięcia.

Nie zapisywać chwilowego zachowania jako trwałej preferencji. Nie wyciągać wniosków o wrażliwych cechach bez potrzeby. Użytkownik musi mieć pełny podgląd pamięci.

## 8. Proaktywność i harmonogram

Nie utrzymywać LLM w ciągłym pollingu. Używać zdarzeń:
- nowe zadanie lub zmiana terminu;
- zbliżający się deadline;
- konflikt kalendarza;
- zmiana dostępności urządzenia;
- koniec sesji Focus;
- pora raportu;
- wykryty powtarzalny schemat.

Scheduler jest deterministyczny i działa na OS/WorkManager/desktop runtime. AI jest wywoływane tylko, gdy zdarzenie wymaga interpretacji lub rekomendacji. W czasie snu wykonywane są zaplanowane zadania, ale powiadomienia są ograniczone do pilnych sytuacji. Focus Mode może zostać przerwany tylko dla zdarzeń o najwyższym priorytecie.

## 9. Research i baza wiedzy

Każdy zapisany materiał powinien zawierać:
- tytuł, URL/identyfikator źródła;
- wydawcę/autora, jeśli dostępne;
- datę publikacji i pobrania;
- streszczenie własnymi słowami;
- ocenę wiarygodności i aktualności;
- powiązane projekty, cele lub notatki.

Agent powinien rozróżniać fakt źródłowy, interpretację i własną hipotezę. Nie powinien przedstawiać niezweryfikowanej informacji jako pewnej.

## 10. Głos i prywatność

- Przycisk do nagrywania/rozpoznawania mowy jako domyślny tryb.
- Wake word opcjonalny, wyłączony domyślnie.
- Przetwarzanie lokalne, jeśli urządzenie i model na to pozwalają.
- Widoczny wskaźnik mikrofonu i stanu przetwarzania.
- Brak stałego nagrywania rozmów w tle.
- Możliwość wyłączenia głosu na każdym urządzeniu.

## 11. Samodoskonalenie

Agent może:
- analizować błędy i korekty;
- proponować eksperymenty organizacyjne;
- przygotowywać kod i narzędzia;
- uruchamiać testy w izolowanym środowisku;
- przygotowywać patch/PR.

Agent nie może:
- samodzielnie instalować nowego oprogramowania;
- samodzielnie zwiększać uprawnień;
- wdrażać zmian do produkcji bez zgody;
- zmieniać krytycznej konfiguracji bez zatwierdzenia;
- usuwać kopii zapasowych ani wyłączać logowania.

## 12. Kryteria jakości agenta

- Każda akcja ma ślad audytowy.
- Każda operacja może być powtórzona bez duplikacji.
- Błędne wejście jest odrzucane przed wykonaniem.
- Zatwierdzenie jest wymagane dla R3.
- Agent rozpoznaje brak urządzenia lub modelu i ma fallback.
- Nie wysyła danych do chmury AI bez jawnej konfiguracji.
- Pamięć jest przeglądalna, edytowalna i usuwalna.
- Użytkownik widzi różnicę między propozycją a wykonaną akcją.
