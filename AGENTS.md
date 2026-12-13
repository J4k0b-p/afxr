# AGENTS.md — afxr

Instrukcje dla agentów AI (Claude, Codex, Cursor itp.) pracujących nad tym repo.
Czytaj w całości przed każdą zmianą. Zasady wizualne, ruch i haptyka są w **`DESIGN.md`**. Ten plik nie powtarza ich; odsyła tam.

---

## 1. Czym jest projekt

- **afxr** to aplikacja mobilna (iOS + Android, web tylko pomocniczo) w **React Native + Expo (SDK 58)** z **Expo Router**.
- Etap: **MVP**. Cel: działające widoki, nawigacja z bocznym drawerem i realne interakcje **bez backendu/API**.
- Docelowo aplikacja dla **milionów użytkowników**, więc priorytety to kolejno:
  1. **Performance** (60/120 fps, zero janku przy gestach, szybki cold start)
  2. **Przejrzystość UI** (czytelna hierarchia, mało elementów na ekranie)
  3. **Odczucie** (sprężyste animacje + haptyka w kluczowych momentach)

## 2. Stack (stan na start)

| Obszar | Wybór | Uwagi |
|---|---|---|
| Runtime | Expo SDK 58, React Native 0.88, React 19.3 | **Tylko New Architecture** (Reanimated 4 nie wspiera starej) |
| Routing | `expo-router` (file-based, `src/app/`) | `typedRoutes` włączone |
| Kompilator | React Compiler (`experiments.reactCompiler`) | **Nie dodawaj** ręcznie `useMemo`/`useCallback`/`memo`, chyba że profiler wykaże potrzebę |
| Animacje | `react-native-reanimated` 4.x + `react-native-worklets` | Jedyny silnik animacji. **Nie używaj** `Animated` z RN |
| Gesty | `react-native-gesture-handler` 3.x | Nowe API hookowe: `usePanGesture`, `useTapGesture` + `GestureDetector` |
| Haptyka | `expo-haptics` | Wyłącznie przez wrapper `src/lib/haptics.ts` (`haptics.open()` itd.). Szczegóły w DESIGN.md §7 |
| Fonty | `expo-font` + `@expo-google-fonts/space-grotesk` + `@expo-google-fonts/inter` | Tylko przez `ThemedText` / `Typography`; import wag subpathami. DESIGN.md §4 |
| Tokeny | `theme.ts`, `typography.ts`, `motion.ts` w `src/constants/` | Hooki: `useTheme()`, `useElevation()`, `useMotion()` |
| Drawer | **Własny komponent** (Reanimated + RNGH 3 `usePanGesture` + `react-native-svg`) | `src/components/drawer/`, API: `useDrawer()`. DESIGN.md §6 |
| SVG | `react-native-svg` | Kształt kropli i ikony (do czasu wyboru zestawu ikon) |
| Bottom sheet | `@expo/ui/community/bottom-sheet` (już w deps) | Natywny (SwiftUI/Compose), API zgodne z `@gorhom/bottom-sheet` |
| Ikony | `expo-symbols` (już w deps) | SF Symbols na iOS. `react-native-svg` tylko dla własnych ikon/ilustracji |
| Obrazy | `expo-image` | Nigdy `Image` z RN |
| Dane | Seed JSON + `expo-sqlite/kv-store` | Patrz §5 |
| Wykresy | **Na razie brak** | `victory-native` + `@shopify/react-native-skia` dopiero gdy pojawi się ekran z wykresami (Skia dokłada kilka MB do bundla) |

### Instalacja nowych paczek
```bash
npx expo install <pakiet>   # ZAWSZE zamiast npm/yarn add — dobiera wersję zgodną z SDK
```
Przed dodaniem zależności: (1) sprawdź, czy Expo nie ma własnego modułu, (2) sprawdź zgodność z **Reanimated 4 / RNGH 3 / New Arch**, (3) dopisz ją do tabeli powyżej z jednym zdaniem uzasadnienia.
**Nie dodawaj** `@gorhom/bottom-sheet` (oficjalnie celuje w Reanimated 3 / RNGH 2), `react-native-modal`, `lottie` ani bibliotek UI-kitów bez uzgodnienia.

## 3. Expo zmienia się szybko — nie ufaj pamięci

Przed pisaniem kodu dotykającego API Expo/RN:
1. Odczytaj major `expo` z `package.json` (teraz **58**).
2. Korzystaj z docs w tej wersji: `https://docs.expo.dev/versions/v58.0.0/`
3. Indeks z poprawkami typowych błędów LLM: `https://docs.expo.dev/llms.txt`
4. Dla RNGH 3 i Reanimated 4 sprawdzaj typy w `node_modules/*/lib/typescript` — API różni się od RNGH 2 / Reanimated 3.

Komendy:
```bash
npx expo start              # dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnoza zależności
npx expo install --fix      # naprawa wersji
```
Moduły natywne spoza Expo Go (np. Skia) wymagają **development build** (`npx expo run:ios|android` albo `eas build --profile development`). `ios/` i `android/` są generowane (CNG): nie edytuj ich ręcznie, konfiguruj przez `app.json` i config pluginy.

## 4. Struktura katalogów (docelowa)

```
afxr/
├─ AGENTS.md                 ← ten plik
├─ DESIGN.md                 ← design system: kolory, typografia, ruch, haptyka
├─ app.json
├─ src/
│  ├─ app/                   ← TYLKO trasy (każdy plik = ekran), _layout.tsx = nawigatory
│  ├─ components/
│  │  ├─ ui/                 ← prymitywy: Button, Card, Text, Pressable, Icon…
│  │  ├─ drawer/             ← własny drawer (Drawer, DrawerContent, DrawerProvider)
│  │  └─ <feature>/          ← komponenty specyficzne dla funkcji
│  ├─ constants/
│  │  ├─ theme.ts            ← Palette, Colors (light/dark), Space, Radius, Layout, Elevation
│  │  ├─ typography.ts       ← FontFamily, FontAssets, skala Typography
│  │  └─ motion.ts           ← presety springów i czasów (źródło prawdy dla animacji)
│  ├─ lib/
│  │  ├─ haptics.ts          ← jedyny punkt wywołań expo-haptics
│  │  └─ storage.ts          ← wrapper kv-store (namespacing, wersjonowanie)
│  ├─ data/
│  │  ├─ seed/*.json         ← dane startowe (mock backend)
│  │  ├─ types.ts            ← typy encji
│  │  └─ repositories/*.ts   ← async CRUD na JSON (kontrakt jak przyszłe API)
│  └─ hooks/                 ← useTheme, useDrawer, useCollection…
└─ assets/
```
Aliasy importów: `@/*` → `src/*`, `@/assets/*` → `assets/*`. Nazwy plików w **kebab-case** (`drawer-content.tsx`), komponenty w PascalCase, hooki `use-*.ts`.

## 5. Warstwa danych (tymczasowy backend na JSON)

Cel: ekrany nie wiedzą, że API nie istnieje. Później podmieniamy tylko `repositories/`.

- **Seed:** `src/data/seed/<kolekcja>.json` — tablica rekordów z `id: string` (ID generuj w kodzie, np. `Date.now().toString(36) + losowy sufiks`).
- **Persystencja:** `expo-sqlite/kv-store` (async, działa w Expo Go, to odpowiednik `localStorage`; jest też `expo-sqlite/localStorage/install`, jeśli potrzebny globalny `localStorage`). Instalacja: `npx expo install expo-sqlite`.
- **Klucze:** `afxr:v1:<kolekcja>` — wartość to `JSON.stringify(Rekord[])`. Zmiana kształtu danych = podbij `v1 → v2` i dopisz migrację w `storage.ts`.
- **Pierwsze uruchomienie:** brak klucza → zapisz seed → czytaj ze storage.
- **Repozytorium:** każda kolekcja eksportuje `list()`, `get(id)`, `create(input)`, `update(id, patch)`, `remove(id)`. **Wszystko zwraca `Promise`**, nawet jeśli dane są lokalne (kontrakt jak przy fetch).
- **Opcjonalna sztuczna latencja** (`DEV_LATENCY_MS`, domyślnie 0) do testowania skeletonów i stanów ładowania.
- Każdy ekran z danymi ma 4 stany: **loading (skeleton)**, **empty**, **error**, **content**.
- Komponenty nigdy nie czytają storage bezpośrednio, tylko przez hooki (`useCollection('tasks')`) lub repozytoria.

## 6. Zasady wydajności (obowiązkowe)

- Animacje i gesty **tylko na UI thread**: `useSharedValue`, `useAnimatedStyle`, worklety. Zero `setState` w `onUpdate` gestu.
- Animuj **wyłącznie `transform` i `opacity`** (ewentualnie `backgroundColor` przez `interpolateColor`). Nie animuj `width/height/top/left/margin`, bo to wymusza layout.
- Z workletu do JS tylko przez `scheduleOnRN` (z `react-native-worklets`), np. dla haptyki lub zmiany stanu po zakończeniu animacji.
- Listy: `FlatList`/`FlashList` z stałą `keyExtractor`; nigdy `ScrollView` + `.map()` dla >20 elementów.
- Obrazy przez `expo-image` z `contentFit` i `transition`.
- Żadnych ciężkich obliczeń w renderze; parsowanie JSON i sortowanie w repozytorium.
- Szanuj **Reduce Motion**: `useReducedMotion()` z Reanimated, wtedy springi zastępujemy krótkim fade (patrz DESIGN.md).
- Nowa zależność natywna lub > ~200 KB w bundlu wymaga uzasadnienia w notatce zmiany.

## 7. Workflow: Zmiana → Implementacja → Testy UI/UX

Każde zadanie przechodzi przez trzy etapy, w tej kolejności.

### Etap 1: Zmiana (ustalenie zakresu)
- Jednym–trzema zdaniami: co zmieniamy i po co (z perspektywy użytkownika).
- Lista plików do dodania / zmiany / usunięcia.
- Jeśli zmiana dotyka wyglądu, ruchu lub haptyki, wskaż sekcję DESIGN.md, której się trzyma (lub którą rozszerza).
- Niejasność, która zmienia wynik → pytanie **przed** kodem.

### Etap 2: Implementacja
- Kod w TypeScript `strict`, bez `any` (wyjątek: zewnętrzne typy z komentarzem).
- Kolory, odstępy, promienie, typografia, czasy i springi **wyłącznie z tokenów** (`theme.ts`, `typography.ts`, `motion.ts`). Zero hardkodowanych `#hex`, `fontSize: 18` i `damping: 15` w komponentach.
- Tekst tylko przez `<ThemedText type="…">`. Przy własnym `Text`/`TextInput` ustawiaj `fontFamily: FontFamily.*`, nigdy samo `fontWeight` (Android ignoruje je dla fontów własnych).
- Na akcencie tekst w `onAccent`, tekst w kolorze akcentu przez `accentText` (DESIGN.md §3.4).
- Nowy kod nie używa legacy `Spacing`, `Fonts`, `BottomTabInset`, `MaxContentWidth` ani aliasów `background*`.
- Haptyka tylko przez `@/lib/haptics`.
- Przed oddaniem: `npx tsc --noEmit` i `npx expo lint` bez błędów (pierwsze `expo lint` samo doda konfigurację ESLint).

### Etap 3: Testy UI/UX (checklista do każdej zmiany UI)
- [ ] iOS i Android: animacja płynna, brak przycięć przy szybkim, przerwanym geście (złap drawer w połowie animacji).
- [ ] Haptyka: odpala się dokładnie raz na zdarzenie, nie „terkocze” w trakcie przeciągania.
- [ ] Light i dark mode.
- [ ] Mały ekran (iPhone SE / 360 dp) i duży (Pro Max / tablet): nic nie ucieka poza safe area.
- [ ] Reduce Motion włączone: brak bounce, UI nadal czytelny.
- [ ] Dostępność: `accessibilityRole`/`accessibilityLabel` na elementach dotykowych, pole dotyku ≥ 44×44 pt, Dynamic Type nie łamie layoutu.
- [ ] Stany danych: loading / empty / error / content.
- [ ] Wejście/wyjście z ekranu i powrót (back gesture na iOS, przycisk wstecz na Androidzie zamyka drawer, zanim cofnie ekran).
- [ ] Performance Monitor (menu dev): UI i JS ≥ 55 fps podczas animacji.

## 8. Format oddawania pracy (pliki)

Pracujemy na plikach: użytkownik podmienia je w projekcie i uruchamia. Każda odpowiedź z kodem kończy się **notatką zmian** w tym formacie:

```
### Notatka zmian — <krótki tytuł>

| Plik (pełna ścieżka od katalogu projektu) | Akcja | Co robi |
|---|---|---|
| afxr/src/lib/haptics.ts | NOWY | Wrapper na expo-haptics: semantyczne zdarzenia (tap, toggle, success…) |
| afxr/src/app/_layout.tsx | ZMIANA | Opakowuje aplikację w DrawerProvider i GestureHandlerRootView |
| afxr/src/components/hint-row.tsx | USUŃ | Komponent z szablonu, nieużywany |

**Komendy do uruchomienia:** `npx expo install expo-haptics` (jeśli są nowe zależności)
**Jak przetestować:** 2–4 kroki odtwarzające nową funkcję.
**Uwagi:** wymagany dev build / znane ograniczenia (jeśli są).
```

Zasady:
- Zawsze **pełne pliki**, nie fragmenty ani diffy (plik ma się dać wkleić 1:1).
- W paczce (zip) **tylko pliki zmienione w danej iteracji**, nie cały projekt ani pliki z poprzednich paczek.
- Ścieżki zawsze od katalogu głównego projektu `afxr/…`.
- Pliki do usunięcia wypisuj jawnie, jako `USUŃ`.
- Nie zmieniaj plików niezwiązanych z zadaniem; drobne poprawki „przy okazji” zgłoś w Uwagach zamiast je robić.

## 9. Czego nie robić

- Nie edytuj `ios/`, `android/` ręcznie.
- Nie używaj `Animated` z `react-native`, `LayoutAnimation`, `setTimeout` do sterowania animacją.
- Nie wywołuj `Haptics.*` bezpośrednio w komponentach.
- Nie importuj danych JSON bezpośrednio do ekranów (tylko przez repozytoria/hooki).
- Nie wprowadzaj nowego systemu stylowania (NativeWind, Tamagui, Unistyles) bez decyzji; obecnie `StyleSheet` + tokeny.
- Nie wywołuj `console.log` w workletach w ścieżce gorącej (gest/animacja).
