# Rejestr decyzji Foxx

## 1. Zatwierdzone decyzje produktowe

| Obszar | Decyzja |
|---|---|
| Charakter produktu | osobisty, proaktywny AI Agent, nie tylko chatbot |
| Zakres | szkoła, zadania, projekty, cele, notatki, kalendarz, Focus, nawyki, research |
| Integracja modułów | jeden połączony system |
| Planowanie | uwzględnia dostępny czas, obciążenie, terminy i kontekst |
| Konflikty | wykrywa konflikty między obszarami i proponuje rozwiązania |
| Postępy | centralny obraz celów, relacji i postępów |
| Samodzielność | wysoka; agent wykonuje rutynowe i odwracalne działania |
| Proaktywność | bardzo wysoka, ale ograniczona priorytetami i Focus Mode |
| Niepewność | wnioskuje i komunikuje istotne założenia |
| Pamięć | agent zarządza pamięcią, użytkownik może ją przeglądać i poprawiać |
| Urządzenia | desktop → laptop Lenovo → telefon OPPO jako hierarchia mocy, z samodzielnym fallbackiem |
| AI | lokalne i darmowe rozwiązania najpierw, koszty bliskie zera |
| Jakość | jakość odpowiedzi ma priorytet nad czasem, bez zawieszania urządzeń |
| Interfejs | Chat AI + dashboard, zachować cyberpunkowy wygląd |
| Lisek | aktywny element UI i desktop companion |
| Głos | tekst i głos; przycisk domyślnie, wake word opcjonalny |
| Raporty | poranne, wieczorne, tygodniowe i projektowe |
| Focus | przerwanie tylko w sytuacjach naprawdę pilnych |
| Integracje | Google Calendar, Gmail, kontakty/Android, Windows, przeglądarka |
| Google Drive | nie wybrano |
| Internet | autonomiczny research, gdy jest potrzebny |
| Pliki | szeroki dostęp z bezpiecznymi ograniczeniami i zgodą |
| Zewnętrzne działania | potwierdzenie przed wysłaniem, udostępnianiem, ważnym usunięciem itp. |
| Automatyzacje | wykrywa wzorce i proponuje; zdarzenia najpierw przedstawia do zgody |
| Offline | lokalne funkcje działają offline i synchronizują później |
| Rozwój | agent może przygotować kod/testy, ale instalacja i wdrożenie wymagają zgody |
| Naprawy | backup, testy, wersjonowanie i rollback |
| Aktualizacje | automatyczne pobranie/instalacja po testach, w ramach kontrolowanego release |
| Strategia wdrażania | większe, spójne aktualizacje, nie dziesiątki mikrowydań |
| Fundament | najpierw AI Core |
| Obecny projekt | przebudowa architektury z zachowaniem interfejsu |

## 2. Założenia techniczne przyjęte do projektu

To rekomendacje architektoniczne, nie decyzje już wdrożone:
- Firebase Auth zostaje na start.
- Firestore zostaje jako warstwa synchronizacji.
- Electron i Capacitor zostają.
- UI zostaje na start w obecnym stacku webowym.
- AI działa lokalnie jako pierwsza opcja.
- Cloud AI jest opcjonalnym fallbackiem, domyślnie wyłączonym lub limitowanym.
- Dane synchronizowane są encjami i operacjami, nie całym dokumentem użytkownika.
- LLM nie ma bezpośredniego dostępu do systemu operacyjnego ani bazy.
- Każda akcja przechodzi przez narzędzie, schemat i policy engine.

## 3. Kwestie do potwierdzenia przed wdrożeniem

1. Czy konto Firebase ma zostać w obecnym projekcie, czy stworzyć osobny projekt testowy/produkcyjny?
2. Czy dostęp do plików ma być domyślnie szeroki, czy początkowo tylko do wybranych folderów?
3. Które typy danych mają być wyłącznie lokalne, a które synchronizowane w chmurze?
4. Czy synchronizacja Google Calendar ma być dwukierunkowa od pierwszej wersji?
5. Jak długo przechowywać historię działań i pamięć epizodyczną?
6. Czy automatyczne aktualizacje EXE/APK mają być instalowane bez pytania, jeśli podpis i testy są poprawne? (wymaga jeszcze zaprojektowania bezpiecznego mechanizmu i rollbacku)
7. Jakie dokładnie podzespoły ma komputer stacjonarny i Lenovo IdeaPad Gaming 3? Potrzebne do doboru modeli, nie do samego projektu architektury.
8. Czy obecny Android release signing key jest już skonfigurowany w GitHub Secrets i używany przez zainstalowaną wersję?

## 4. Reguły niepodlegające negocjacji bez ponownej decyzji

- Nie usuwać obecnych danych bez backupu.
- Nie scalać PR #17 automatycznie; najpierw porównać animacje i oczekiwany wygląd.
- Nie publikować APK podpisanego debug key jako stabilnej wersji aktualizacyjnej.
- Nie uruchamiać płatnego modelu AI w tle bez limitu kosztów.
- Nie wysyłać e-maili ani nie udostępniać plików bez potwierdzenia.
- Nie modyfikować krytycznych ustawień ani nie zwiększać samodzielnie uprawnień.
- Nie zmieniać UI podczas pierwszego refaktoru fundamentów.
