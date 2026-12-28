# Foxx — dokumentacja techniczna

Ta dokumentacja opisuje stan repozytorium FoxQuest na bazie gałęzi `main` z 28.12.2026 oraz docelową architekturę agenta Foxx.

## Nawigacja

- [Audyt obecnego stanu](AUDIT.md) — mapa plików, funkcji, ryzyk i niepotwierdzonych elementów.
- [Etap 0: zabezpieczenie danych i synchronizacji](PHASE_0_DATA_SAFETY.md) — potwierdzone problemy synchronizacji, docelowy protokół, blokady, testy i bezpieczna kolejność prac.
- [Architektura docelowa](ARCHITECTURE.md) — warstwy aplikacji, urządzenia, synchronizacja i infrastruktura.
- [Model danych i synchronizacja](DATA_MODEL.md) — obecny dokument Firestore, docelowe encje, migracja i konflikty.
- [Specyfikacja AI Agent](AI_AGENT.md) — przepływ decyzji, narzędzia, pamięć, routing modeli i autonomia.
- [Plan przebudowy](MIGRATION_PLAN.md) — kolejność, kryteria akceptacji, testy i rollback.
- [Rejestr decyzji](DECISIONS.md) — zatwierdzone wybory produktowe, założenia i kwestie do potwierdzenia.

## Zakres tej zmiany

To jest **pakiet dokumentacji i planowania**, nie przebudowa kodu. Nie przeniesiono ani nie zmodyfikowano istniejących plików aplikacji, reguł Firebase ani konfiguracji buildów. Dokumenty umieszczono w osobnej gałęzi, aby można je było przejrzeć bez ryzyka dla działającego produktu.

## Zasady czytania audytu

- **Potwierdzone w kodzie** — wniosek wynika bezpośrednio z plików na `main`.
- **Wniosek architektoniczny** — konsekwencja zaobserwowanego sposobu implementacji.
- **Do sprawdzenia poza repozytorium** — wymaga dostępu do Firebase Console, ustawień GitHub, urządzeń lub gotowych buildów.
- Brak implementacji w repozytorium nie dowodzi, że funkcja nie istnieje w jakimś lokalnym buildzie; oznacza, że nie ma jej w analizowanym źródle `main`.

## Punkt odniesienia

- Repozytorium: `bartidsigma/FoxQuest`
- Gałąź bazowa: `main`
- Commit bazowy audytu: `8a9092976c0a2fdd5587cb3645c4de67aee96b68`
- Data audytu: 2026-12-28
