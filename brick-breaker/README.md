# PRISM BREAKER — HTML5 Arcade Game

## Uruchomienie lokalne i na hostingu statycznym
1. Otwórz `index.html` bezpośrednio w przeglądarce lub umieść cały katalog na dowolnym hostingu statycznym (GitHub Pages, Netlify, serwer portalu).
2. Gra działa bez zewnętrznych bibliotek i bez połączenia z internetem.

## Osadzenie w `<iframe>` na portalu
```html
<iframe
  src="https://twoja-domena.pl/prism-breaker/index.html"
  width="450"
  height="800"
  style="border:0; max-width:100%; aspect-ratio:9/16;"
  allow="autoplay"
  loading="lazy">
</iframe>
```

## Pakowanie do aplikacji Android (Capacitor)
```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

## Podpięcie opcjonalnej reklamy nagradzanej (opcjonalnie)
Przycisk `+1 Życie` na ekranie przegranej pozostaje ukryty do momentu rejestracji dostawcy SDK:
```js
window.BB.Ads.registerProvider({
  isReady: () => true,
  showRewarded: () => myAdSdk.showRewardedVideo() // zwraca Promise<boolean>
});
```
