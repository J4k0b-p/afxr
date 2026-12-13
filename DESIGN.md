# DESIGN.md — afxr

Źródło prawdy dla wyglądu, ruchu i haptyki. Kod czyta wartości z `src/constants/theme.ts` i `src/constants/motion.ts`; ten dokument opisuje **co** i **dlaczego**.
Status: **v0.6**. Ustalone: layout, kolory, typografia (wariant B), ruch, haptyka, drawer (A1, zaimplementowany).

Mapa plików:
| Sekcja | Plik w kodzie |
|---|---|
| §2 layout, §3 kolory, cienie | `src/constants/theme.ts` + `src/hooks/use-theme.ts` |
| §4 typografia | `src/constants/typography.ts` + `src/components/themed-text.tsx` |
| §5–§6 ruch, drawer | `src/constants/motion.ts` + `src/hooks/use-motion.ts` |
| §7 haptyka | `src/lib/haptics.ts` |

---

## 1. Zasady

1. **Szybko, potem ładnie.** Animacja nigdy nie blokuje interakcji; każdą można przerwać palcem w połowie.
2. **Fizyka zamiast krzywych.** Ruch elementów to springi (z prędkością z gestu), nie `timing` z easingiem. `timing` tylko do fade/kolorów.
3. **Bounce przy otwieraniu, pewność przy zamykaniu.** Wejście może lekko przestrzelić (sprężystość, „żywość”), wyjście jest krytycznie tłumione (szybkie, zdecydowane).
4. **Haptyka potwierdza, nie dekoruje.** Wibracja = „coś się wydarzyło / zatrzasnęło”. Brak haptyki przy przewijaniu i zwykłej nawigacji.
5. **Jedna akcja główna na ekran.** Mało elementów, wyraźna hierarchia, dużo powietrza.

## 2. Layout i podstawowe tokeny

| Token | Wartości | Użycie |
|---|---|---|
| `Space` | `xxs 2 · xs 4 · sm 8 · md 12 · lg 16 · xl 20 · xxl 24 · x3 32 · x4 48 · x5 64` | Wyłącznie te wartości. Marginesy ekranu: `Layout.screenPadding` = **20** |
| `Radius` | `sm 10`, `md 16`, `lg 24`, `xl 32`, `full 999` | Karty `lg`, przyciski ikon `md` (14 w mocku → `md`), przyciski główne `full`, drawer `xl` |
| Pole dotyku | min **44×44 pt** (`Layout.minTouch`) | Mniejsze ikony dostają `Layout.hitSlop` |
| Max szerokość treści | 640 (`Layout.maxContentWidth`) | Tablet/web: treść wycentrowana |

`Spacing` (klucze `one…six`) to legacy szablonu Expo; usuniemy go razem z ekranami szablonu.

### 2.1 Anatomia ekranu głównego (z mocka, iPhone 17 Pro 402×874)
Header (przycisk menu 44×44 · powiadomienia · avatar) → `label` z datą → `display` powitanie → karta podsumowania (`surface`, `border`, `Radius.lg`) → treść / empty state z jednym przyciskiem głównym. Odstępy pionowe między blokami: `x3` (32) / `xxl` (24).

## 3. Kolory

Kod: `src/constants/theme.ts` (`Palette`, `Colors`). W komponentach: `const c = useTheme()`.
Podgląd: canvas „afxr — paleta i typografia”.

### 3.1 Kolory marki
| Rola | Nazwa | Hex | Skala |
|---|---|---|---|
| Primary: tło aplikacji | **Mist** | `#F0F4F8` | neutral-50 |
| Secondary: tekst, ciemne powierzchnie | **Ink** | `#1A2432` | neutral-900 |
| Accent: akcje, focus, highlight | **Ember** | `#F16813` | accent-500 |

### 3.2 Skale
- **Neutral** (chłodny, odcień Mist → Ink): `0 #FFFFFF · 50 #F0F4F8 · 100 #E3E9F0 · 200 #CDD6E1 · 300 #AAB7C6 · 400 #8494A8 · 500 #5B6C82 · 600 #4A596C · 700 #354253 · 800 #253141 · 900 #1A2432 · 950 #0E141C`
- **Accent**: `50 #FFF4EC · 100 #FFE4D1 · 200 #FDC6A0 · 300 #FAA46B · 400 #F5843B · 500 #F16813 · 600 #D4540A · 700 #AF4209 · 800 #8A350D · 900 #6F2D0F`

### 3.3 Tokeny semantyczne
| Token | Light | Dark | Użycie |
|---|---|---|---|
| `bg` | `#F0F4F8` | `#0E141C` | tło ekranu |
| `surface` | `#FFFFFF` | `#1A2432` | karty, przyciski ikon, sheet |
| `surfaceMuted` | `#E3E9F0` | `#243042` | tory progress, tła pól, skeleton |
| `border` | `#D5DDE7` | `#2E3B4E` | obramowania kart (1 px) |
| `borderStrong` | `#CDD6E1` | `#354253` | separatory aktywne, focus pól |
| `scrim` | Ink 40% | czarny 55% | pod drawerem / modalem |
| `text` | `#1A2432` | `#F0F4F8` | tekst główny |
| `textSecondary` | `#4A596C` | `#AAB7C6` | opisy, callout |
| `textTertiary` | `#5B6C82` | `#93A2B5` | etykiety, metadane, placeholdery |
| `accent` | `#F16813` | `#F16813` | wypełnienie przycisku głównego, ikony aktywne |
| `accentPressed` | `#D4540A` | `#F5843B` | stan wciśnięcia |
| `accentSoft` | `#FFE9D9` | `#3A2418` | tło ikon akcentu, wskaźnik zakładki |
| `accentText` | `#AF4209` | `#F5843B` | **tekst i linki** w kolorze akcentu |
| `onAccent` | `#1A2432` | `#1A2432` | **tekst na akcencie** |
| `success` / `Soft` / `Text` | `#178A5C` / `#E3F4EC` / `#12704A` | `#3CC48A` / `#12301F` / `#3CC48A` | zapis, ukończenie |
| `warning` / `Soft` / `Text` | `#D99A00` / `#FBF1D9` / `#8A6407` | `#F2C14E` / `#33280B` / `#F2C14E` | ostrzeżenia (**żółty**, nie pomarańczowy) |
| `danger` / `Soft` / `Text` | `#D93036` / `#FCE4E5` / `#C02A30` | `#FF6B6E` / `#3A1A1C` / `#FF8A8C` | błędy, akcje destrukcyjne |
| `info` / `Soft` / `Text` | `#2F6FB0` / `#E2ECF7` / `#285F98` | `#6AA8E8` / `#142A40` / `#6AA8E8` | informacje |

### 3.4 Reguły kontrastu (sprawdzone, WCAG AA 4.5:1)
- **Na akcencie zawsze `onAccent` (Ink), nigdy biały.** Ink/Ember = 5.0:1, biały/Ember = 3.1:1 (nie przechodzi).
- **Czysty Ember nie jest kolorem tekstu na jasnym tle** (2.8:1). Tekst i linki → `accentText`.
- `textTertiary` przechodzi na `bg`, `surface` i `surfaceMuted` w obu trybach. Nie schodzimy jaśniej.
- Pary `xText` na `xSoft` (chipy statusu) ≥ 4.8:1.
- Kolory semantyczne różnią się też jasnością, nie tylko barwą.

### 3.5 Cienie (`Elevation`, przez `useElevation()`)
`sm` dla kart w spoczynku, `md` dla kart uniesionych i FAB, `lg` dla drawera, sheetów i modali. W dark mode cienie są słabe; separację daje `border`.

## 4. Typografia: **Space Grotesk + Inter** (wariant B)

Kod: `src/constants/typography.ts` (`Typography`, `FontFamily`, `FontAssets`). W komponentach: `<ThemedText type="headline">`.

- **Space Grotesk** (500/600/700): nagłówki, liczby, etykiety, przyciski. Geometryczny, „ostry”, daje charakter marki.
- **Inter** (400/500/600): tekst ciągły i UI. Maksymalna czytelność w małych rozmiarach.
- Ładowanie: `useFonts(FontAssets)` w `src/app/_layout.tsx`. Splash trzyma się do załadowania. Importujemy pojedyncze wagi (subpath), więc do bundla trafia tylko 6 plików.
- **Android:** przy fontach własnych `fontWeight` nie wybiera wagi. Każda waga to osobna `fontFamily`; tak są zbudowane tokeny i tak piszemy style ręczne.

### 4.1 Skala
| Wariant | Krój | Rozmiar / LH | Tracking | Max Dynamic Type | Użycie |
|---|---|---|---|---|---|
| `display` | SG 600 | 40 / 42 | −1.4 | 1.2× | powitanie, hero ekranu głównego |
| `title` | SG 600 | 28 / 32 | −0.84 | 1.3× | tytuł ekranu |
| `headline` | SG 600 | 22 / 28 | −0.55 | 1.4× | nagłówek sekcji, empty state |
| `subhead` | Inter 600 | 17 / 22 | −0.2 | 1.6× | tytuł karty, wiersz listy |
| `body` | Inter 400 | 17 / 24 | −0.2 | 1.8× | tekst ciągły |
| `callout` | Inter 400 | 15 / 22 | −0.1 | 1.8× | opisy (kolor `textSecondary`) |
| `caption` | Inter 500 | 13 / 18 | 0 | 1.6× | podpisy, metadane (`textSecondary`) |
| `label` | SG 500, WERSALIKI | 12 / 16 | +0.96 | 1.4× | etykiety sekcji, data (`textTertiary`) |
| `numeric` | SG 500, tabular | 26 / 30 | −1 | 1.3× | liczby w statystykach |
| `button` | SG 600 | 16 / 20 | 0 | 1.4× | etykiety przycisków |
| `link` | Inter 500 | 15 / 20 | −0.1 | 1.6× | linki tekstowe (`accentText`) |

Zasady: maks. **3 rozmiary na ekran** (poza liczbami); nagłówki zawsze SG, tekst zawsze Inter; wersaliki tylko w `label`; długie teksty max ~65 znaków w linii.

---

## 5. Ruch (motion)

### 5.1 Silnik
`react-native-reanimated` 4.x. Springi definiujemy przez **`duration` + `dampingRatio`** (API Reanimated 4). Są czytelniejsze niż `stiffness/damping/mass` i łatwo je stroić: `duration` to percepcyjny czas, `dampingRatio < 1` daje bounce.

### 5.2 Presety (`src/constants/motion.ts`)

| Nazwa | `duration` | `dampingRatio` | Charakter | Gdzie |
|---|---|---|---|---|
| `snappy` | 300 | 0.85 | szybki, ledwo wyczuwalny overshoot | press/release przycisków, toggle, chipy |
| `bouncy` | 480 | 0.68 | wyraźna sprężystość | **otwarcie drawera**, wejście kart, modal/sheet in |
| `playful` | 600 | 0.55 | zabawny, 1–2 odbicia | wyłącznie momenty sukcesu (checkmark, ukończenie) |
| `settle` | 380 | 1.0 | bez bounce, zdecydowany | **zamknięcie drawera**, dismiss, wyjście |
| `fade` | `timing` 180 ms | — | — | opacity, kolory, cross-fade |

Zasady stosowania:
- Po puszczeniu gestu przekazuj prędkość: `withSpring(target, { ...motion.bouncy, velocity: e.velocityX })`.
- **Press feedback:** `scale 1 → 0.96` na `onPressIn` (`snappy`), powrót do 1 na `onPressOut` (`bouncy`). Karty: 0.98.
- **Stagger list przy wejściu:** 30 ms między elementami, max 8 elementów (dalsze bez opóźnienia). `entering={FadeInDown.springify()...}` zbudowane na presetach.
- **Reduce Motion:** gdy `useReducedMotion()` → wszystkie springi zamieniamy na `fade` (180 ms), translacje skracamy do 0, scale wyłączony.
- Zakaz animowania właściwości layoutu (width/height/margin/top/left).

## 6. Drawer (panel boczny)

### 6.1 Decyzja: **własny komponent**

Przeanalizowane opcje:

| Opcja | Plusy | Minusy |
|---|---|---|
| `expo-router/drawer` (pod spodem `react-native-drawer-layout` 4.2, już w `node_modules`) | Integracja z routingiem, a11y, obsługa back na Androidzie | Spring **na sztywno**: `stiffness 1000, damping 500, overshootClamping: true`, czyli zero bounce i brak konfiguracji. Transformacja treści ograniczona do `drawerType` (`front/back/slide`) |
| `ReanimatedDrawerLayout` z `react-native-gesture-handler` | Lekki, na Reanimated | Również `overshootClamping: true` na sztywno; brak skalowania/zaokrąglania treści |
| **Własny: Reanimated 4 + RNGH 3** | Pełna kontrola nad springiem, transformacją treści, haptyką na progach, rubber-bandingiem. ~250–300 linii, zero nowych zależności | Back handler, a11y i focus trzeba napisać samemu (zakres znany, opisany niżej) |

Gotowe drawery dają „płaskie” otwarcie bez sprężystości, a właśnie na niej nam zależy. Własny komponent nie kosztuje nowych zależności i nadal współpracuje z Expo Router: drawer to warstwa w `_layout.tsx`, a nawigacja odbywa się przez `router.push/replace` z jego wnętrza.

### 6.2 Wygląd i ruch (specyfikacja)

Styl: **„push & scale”**. Panel wjeżdża z lewej, a ekran główny jest odpychany w prawo, lekko się zmniejsza i zaokrągla rogi, jak karta odsunięta na bok.

| Parametr | Zamknięty (progress 0) | Otwarty (progress 1) |
|---|---|---|
| Szerokość panelu | — | `min(screenWidth × 0.78, 340)` |
| Panel `translateX` | `-width` | 0 |
| Treść `translateX` | 0 | `width × 0.86` |
| Treść `scale` | 1 | 0.92 |
| Treść `borderRadius` | 0 | `Radius.xl` (32) |
| Treść cień | brak | miękki cień w lewo (krok 2: kolor) |
| Scrim nad treścią | opacity 0 | opacity 0.25 (tap = zamknij) |
| Elementy menu | `translateX -16`, opacity 0 | 0 / 1, stagger 25 ms, `bouncy` |

- Jedna wartość źródłowa: `progress` (SharedValue 0→1); wszystko inne to `interpolate` z `Extrapolation.CLAMP`. **Wyjątek: overshoot**, czyli przy springu `bouncy` progress może chwilowo przekroczyć 1 (~1.03). Panel i treść mają wtedy lekko „przejechać i wrócić”, dlatego dla `translateX` nie clampujemy górnej granicy.
- **Otwieranie:** spring drawera `duration 600 / dampingRatio 0.72` (wolniejszy wariant `bouncy`) + prędkość gestu.
- **Zamykanie:** spring `duration 460 / dampingRatio 1` (wolniejszy `settle`, bez bounce).
- Drawer ma własne springi (`DrawerMotion.openSpring/closeSpring`), ~25% wolniejsze od globalnych presetów. Duży panel w zbyt szybkim ruchu był nieczytelny (feedback z testu na telefonie).
- **Rubber-band:** przeciąganie poza otwarty stan daje opór (`overdrag × 0.15`, max 24 pt).
- **Decyzja po puszczeniu:** `velocityX > 500` → otwórz; `< -500` → zamknij; w innym razie próg `progress > 0.5`.

### 6.3 Gesty
- Otwieranie: **edge swipe** z lewej krawędzi (strefa 24 pt) + przycisk menu w headerze.
- Zamykanie: swipe w lewo w dowolnym miejscu panelu/scrima, tap w scrim, back na Androidzie.
- `activeOffsetX: [-10, 10]`, `failOffsetY: [-12, 12]`, żeby nie kraść pionowego scrolla.
- Na ekranach ze swipe’ami poziomymi (karuzele) edge swipe wyłączany przez `useDrawer().setGestureEnabled(false)`.

### 6.4 A11y i system
- Otwarty drawer: treść `importantForAccessibility="no-hide-descendants"` / `accessibilityElementsHidden`, focus na pierwszy element menu.
- `BackHandler` (Android): najpierw zamyka drawer.
- Status bar: bez zmian koloru (unikamy migania).
- API: `useDrawer()` → `{ open(), close(), toggle(), isOpen, progress }`.

### 6.5 Wybrany wariant: **A1, Kropla + obrót strzałki** (zaimplementowany)
Kod: `src/components/drawer/` (`drawer-provider.tsx`, `drawer.tsx`, `drawer-drop.tsx`, `drawer-content.tsx`).

**Stan zwinięty:**
- Z panelu widać **pasek 3 pt** na całej wysokości i **kroplę** 28×124 pt (jedna miękka krzywa, bez prostego odcinka).
- Środek kropli na **1/4 wysokości ekranu**, w kropli strzałka `›` (accent-400 `#F5843B`).
- Obszar dotyku kropli ma min. 44 pt. Dodatkowo działa edge swipe w strefie 24 pt od krawędzi.
- Treść ekranów z drawerem ma lewy margines `Layout.drawerInset` = **36 pt**.

**Otwieranie** (jak w §6.2, push & scale):
- Kropla jedzie z prawą krawędzią panelu i zostaje jego uchwytem.
- Strzałka obraca się 0 → 180° (`duration 720 / dampingRatio 0.6`, start +80 ms) i po otwarciu wskazuje „zamknij”. Przy przeciąganiu obrót podąża za palcem.
- Pozycje menu wjeżdżają kaskadowo, sterowane progresem, więc działa to także w trakcie gestu.

**Kolor panelu:** light `drawerBg` = Ink `#1A2432`. W dark `#243042`, bo Ink zlewa się z tłem `#0E141C`.

**Powitanie:** pod logiem, `headline` w kolorze `drawerText`, imię wyróżnione accent-400, maks. 2 linie.
- 20 tekstów w `src/data/seed/greetings.json` (token `{name}`); część przypisana do pory dnia: rano 5–12, popołudnie 12–18, wieczór 18–22, noc 22–5.
- Nowy tekst losowany **przy każdym otwarciu** (w chwili decyzji, gdy panel jest jeszcze ukryty), nigdy dwa razy z rzędu ten sam.
- Wjeżdża w kaskadzie zaraz po logo.

**Zawartość panelu (MVP):** logo `afxr.`, powitanie, etykieta MENU, jedna pozycja **Start** (aktywna: tło `drawerItemActiveBg`, tekst accent-400) i karta profilu na dole (awatar w kolorze akcentu, imię i nazwisko, „Profil i ustawienia”).

**Status bar:** gdy panel jest otwarty, zegar leży na Ink, więc na ten czas status bar jest jasny (`light`).

**Ekran startowy:** w nagłówku tylko przycisk powiadomień (prawy górny róg). Awatar przeniesiony do drawera.

## 7. Haptyka

### 7.1 Biblioteka
**`expo-haptics`**: oficjalny moduł Expo, działa w Expo Go, pokrywa impact (light/medium/heavy/soft/rigid), notification (success/warning/error) i selection. Inne pozycje z listy (`reanimated`, `gesture-handler`, `bottom-sheet`, `svg`, `skia`, `victory-native`) **nie są bibliotekami haptyki**, tylko animacji, gestów i grafiki, więc wybór sprowadza się do `expo-haptics`.

### 7.2 Wrapper `src/lib/haptics.ts`
Komponenty wołają **zdarzenia semantyczne**, nie surowe API:

| Zdarzenie | Mapowanie expo-haptics | Kiedy |
|---|---|---|
| `haptics.tap()` | `impactAsync(Light)` | przyciski główne (na `onPressIn`), nie każdy link |
| `haptics.select()` | `selectionAsync()` | toggle, segmented control, zmiana zakładki, pickery |
| `haptics.open()` | `impactAsync(Soft)` | **drawer/sheet/modal osiągnął stan otwarty** |
| `haptics.close()` | `impactAsync(Light)` | **drawer/sheet zamknięty gestem** |
| `haptics.threshold()` | `selectionAsync()` | przekroczenie progu w trakcie gestu (np. 50% drawera, pull-to-refresh „gotowe”) |
| `haptics.snap()` | `impactAsync(Rigid)` | sheet zatrzasnął się na snap poincie |
| `haptics.longPress()` | `impactAsync(Medium)` | aktywacja long-press / menu kontekstowe |
| `haptics.success()` | `notificationAsync(Success)` | zapis, ukończenie zadania |
| `haptics.warning()` | `notificationAsync(Warning)` | akcja destrukcyjna przed potwierdzeniem |
| `haptics.error()` | `notificationAsync(Error)` | błąd walidacji/operacji |

Reguły:
- **Throttle 80 ms**: dwa zdarzenia w krótszym odstępie, drugie ignorowane.
- Haptyka `open/close` odpala się **przy osiągnięciu stanu** (callback springa / przejście progress przez 0.98 lub 0.02), nie przy starcie animacji. Dzięki temu „klik” zgrywa się z zatrzaśnięciem.
- `threshold` w trakcie przeciągania odpala raz na przejście progu, w obie strony (histereza ±0.05).
- Z workletów: `scheduleOnRN(haptics.threshold)`.
- Globalny wyłącznik w ustawieniach aplikacji (`settings.hapticsEnabled`, persystowany w kv-store). Web: no-op.
- **Start aplikacji:** jedno `haptics.open()` po zakończeniu animacji splash (subtelne „aplikacja gotowa”).

## 8. Bottom sheet

`@expo/ui/community/bottom-sheet` (natywny SwiftUI/Compose, API zgodne z `@gorhom/bottom-sheet`, już w zależnościach). Natywny sheet ma systemową fizykę i jest najwydajniejszy. Haptyka: `open()` przy pokazaniu, `snap()` przy zmianie snap pointu. Jeśli potrzebny będzie w pełni customowy sheet (własny spring), budujemy go analogicznie do drawera.

## 9. Komponenty bazowe (plan)

| Komponent | Ruch | Haptyka |
|---|---|---|
| `PressableScale` ✅ `src/components/ui/pressable-scale.tsx` | scale 0.96 (`snappy` → `bouncy`) | prop `haptic` |
| `Button` (primary/secondary/ghost/destructive) | przez `PressableScale` | primary: `tap`; destructive: `warning` |
| `Card` | scale 0.98, wejście `FadeInDown` + stagger | — |
| `Toggle` | kciuk `bouncy`, tło `fade` | `select` |
| `IconButton` | scale 0.9 | — |
| `Skeleton` | shimmer `timing` 1200 ms loop (opacity) | — |
| `EmptyState` / `ErrorState` | wejście `settle` | `error` przy ErrorState |
| `Toast` | wejście `bouncy` z góry, wyjście `settle` | `success`/`error` |

## 10. Ikony i grafika
- `expo-symbols` (SF Symbols) jako główny zestaw ikon; na Androidzie/web fallback ustalimy w kroku 2.
- `react-native-svg` tylko do własnych ilustracji (empty states, onboarding).
- `@shopify/react-native-skia` + `victory-native`: **odłożone** do pierwszego ekranu z wykresami.

## 11. Ekran główny „Twój garaż” (zaimplementowany)

Kod: `src/app/index.tsx`, `src/components/garage/*`, logika: `src/lib/maintenance.ts`, dane: `src/data/seed/garage.json`.

**Układ (od góry):**
- Tytuł `title` „Twój garaż” + przycisk powiadomień.
- Auto: zdjęcie **152 pt** wysokości (16:9), wyśrodkowane, pod nim nazwa (`headline`).
- Sekcja „Następne wymiany”: etykieta + podsumowanie po prawej, karta z 4 wierszami: **Przebieg, Przegląd, Klocki hamulcowe, Olej**.

**Zdjęcia aut:** `assets/images/cars/*.jpg`, 960×540, tło wypalone w kolorze Mist `#F0F4F8`, więc zlewa się z tłem bez blendingu. W dark mode zdjęcie dostaje `Radius.lg` i wygląda jak jasna „gablota”. Docelowo: PNG z przezroczystością.

**Prognozy:**
- Zużycie = max(km od zakupu / interwał km, czas od zakupu / interwał czasu).
- Status: ≥ 100% → **po terminie** (danger), ≥ 80% → **wkrótce** (warning), inaczej w normie (accent).
- Zapas km zaokrąglany do 100 km.

**Animacja wejścia (`Entrance` w motion.ts):**
| Element | Start | Ruch |
|---|---|---|
| Zdjęcie auta | 0 ms | fade + 16 pt w górę + scale 0.94 → 1, spring bouncy |
| Nazwa | 70 ms | fade + 16 pt w górę |
| Nagłówek sekcji i karta | 140 ms | fade + 24 pt w górę |
| Wiersze | 140 + 60 ms × n | fade + 8 pt w górę |
| Paski | wiersz + 220 ms + 80 ms × n | wypełnienie od lewej, 900 ms, ease-out cubic (`scaleX`) |

Zmiana auta przemontowuje treść (`key = car.id`), więc animacja gra od nowa. Reduce Motion: sam fade, paski od razu pełne.

**[TEST] Zmień dane:** mały przycisk pod kartą profilu w drawerze. Przełącza 3 auta z JSON **razem z profilem właściciela** (założenie testowe: 1 auto = 1 profil, `car.ownerId` → `profile.json`) i zamyka panel. Do usunięcia przed wydaniem.

## 12. Widget „Kondycja auta” (drawer, sekcja WIDGETY): wariant C, Prognoza (zaimplementowany)

Miejsce: drawer, pod pozycją menu „Start”, sekcja **WIDGETY** z nazwą aktywnego auta.
Logika (gotowa): `src/lib/health.ts`.

**Wynik 0–100:** średnia z przeglądu, klocków i oleju (zużycie z `getWear()` w maintenance.ts).
| Zużycie pozycji | Wynik pozycji |
|---|---|
| < 80% | 100 − 40·w (łagodnie, 100 → 68) |
| 80–100% | 68·(1 − w)/0.2 (szybko, 68 → 0) |
| ≥ 100% (po terminie) | 0 |

**Progi:** ≥ 70 **Dobra kondycja** (success) · 40–69 **Wymaga uwagi** (warning) · < 40 **Pilne** (danger). Na tle drawera używamy kolorów semantycznych z palety dark (`#3CC48A`, `#F2C14E`, `#FF6B6E`).

**Prognoza:** `getHealthForecast()` liczy wynik co tydzień na 12 tygodni, zakładając średnie tempo jazdy z przebiegu od zakupu części (`kmPerDay()`, domyślnie 40 km/dzień).

**Dane testowe:** Toyota 43 (wymaga uwagi), Nissan 81 (dobra), Cupra 19 (pilne).

**Wybrany wariant C, Prognoza.** Kod: `src/components/widgets/health-forecast-widget.tsx`.
- Nagłówek: wynik (`numeric`, 30 pt) + ocena słowna w kolorze progu; podpis „Prognoza na 12 tygodni, gdy nic nie wymienisz”.
- Wykres 92 pt: linia wyniku tydzień po tygodniu, wypełnienie 12%, przerywane progi 70 (zielony) i 40 (czerwony), kropka „dziś”.
- Znaczniki terminów (`getUpcomingEvents()`): przegląd, olej, klocki, jeśli wypadają w ciągu 12 tygodni; etykiety na dwóch wysokościach, przy prawej krawędzi odwrócone.
- Oś: dziś · 6 tyg. · 12 tyg.
- Kolory stanów na Ink: tokeny `drawerGood` / `drawerAttention` / `drawerUrgent`.

**Animacja przy każdym otwarciu drawera (`ChartMotion`):** linia rysuje się od lewej (start 260 ms, 1000 ms, ease-out), wypełnienie pojawia się razem z nią, kropka „dziś” pulsuje (snappy → bouncy), znaczniki wchodzą po kolei od 960 ms co 140 ms. Reduce Motion: wszystko od razu widoczne.

**Drawer:** sekcja WIDGETY (etykieta + nazwa auta) pod menu; zawartość panelu przewijana, profil zostaje na dole. Kaskada: krok `itemsStep` 0.05 (7 elementów).
