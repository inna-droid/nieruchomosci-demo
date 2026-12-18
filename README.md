# Wiślana Nieruchomości – demo strony biura nieruchomości

Projekt portfolio: front-end strony biura nieruchomości w Warszawie. Nazwa biura, oferty, agenci i dane kontaktowe są przykładowe.

Podgląd: https://inna-droid.github.io/nieruchomosci-demo/

## Co jest gotowe

- wyszukiwarka ofert mieszkalnych i komercyjnych (kupno / wynajem, typ, dzielnica, cena, metraż, pokoje, sortowanie)
- mapa 18 dzielnic Warszawy z Wisłą i liczbą ofert oraz lista dzielnic
- szybkie filtry: na wyłączność, budżet, 3+ pokoje
- karta oferty z galerią, parametrami, położeniem na mapie i formularzem „Umów oglądanie”
- kalkulator kredytu (rata annuitetowa) i porównanie do 3 ofert
- sekcje: usługi, zrealizowane transakcje, wycena, zespół, newsletter
- interfejs w 5 językach: PL, EN, DE, UA, RU

## Czego nie ma w demo (zakres kolejnego etapu)

- formularze nie wysyłają danych – pokazują tylko potwierdzenie; w wersji produkcyjnej trafiają do CRM lub skrzynki biura
- oferty są zapisane w pliku `js/data/listings.js`; docelowo: panel CMS (np. WordPress) albo import z CRM (Asari, Galactica, EstiCRM)
- opisy ofert są tylko po polsku; tłumaczone jest wyłącznie menu, filtry i teksty stałe
- oprocentowanie w kalkulatorze (7%) jest przykładowe
- brak polityki prywatności, cookies i analityki

## Struktura

```
index.html
css/styles.css
js/
  main.js              – start aplikacji i obsługa zdarzeń
  state.js             – stan filtrów i porównania
  data/                – dzielnice (granice + Wisła), oferty, agenci
  i18n/                – słowniki pl, en, de, uk, ru
  lib/                 – formatowanie cen, filtry, wzór raty kredytu
  ui/                  – mapa, karta oferty, okno oferty, porównanie
img/                   – zdjęcia (pełne i miniatury *_s.jpg)
```

## Uruchomienie

Moduły JavaScript wymagają serwera, więc samo otwarcie `index.html` z dysku nie zadziała.

- Visual Studio Code: rozszerzenie **Live Server** → „Go Live”
- albo w terminalu: `npx serve .`

## Jakość kodu

```
npm install
npm run format   # Prettier
npm run lint     # ESLint
npm run check    # oba, bez zmian w plikach
```

## Źródła

- zdjęcia: [Pexels](https://www.pexels.com) (licencja Pexels)
- granice dzielnic: dane otwarte, repozytorium andilabs/warszawa-dzielnice-geojson
- czcionki: Bricolage Grotesque, Source Sans 3 (Fontsource, jsDelivr)
