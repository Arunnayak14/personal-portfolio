# Project 04: Live Weather Dashboard

A weather site that fetches live temperature, weather icons, and a 5-day forecast for any city, using `fetch` with `async/await`. No API key and no build step.

## Folder structure

```
project-04-weather-dashboard/
├── index.html   page structure: search form and the four view containers
├── style.css    layout, sky themes, responsive rules
├── script.js    validation, API calls, DOM rendering, error handling
└── README.md
```

## Run it

Open `index.html` in a browser. If your browser blocks anything, serve the folder instead:

```
npx serve .
```

(or use the VS Code "Live Server" extension).

## API used

[Open-Meteo](https://open-meteo.com/) is free for non-commercial use and needs no key.

1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=Tokyo` turns a city name into coordinates.
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..` returns current weather and daily forecasts.

Weather icons are emoji chosen from the WMO weather code in the response, so there are no image files or icon libraries.

## Where each requirement lives (script.js)

- **Async JavaScript**: `fetchJSON`, `getPlace`, and `getForecast` use `fetch` and `await`. `search()` runs them in sequence, because the forecast needs the coordinates first. It uses `AbortController` to cancel stale requests and to time out after 10 seconds.
- **Dynamic DOM injection**: `renderCurrent` and `renderForecast` build elements with `createElement` and `replaceChildren`. They use `textContent`, never `innerHTML`, so API text can't inject markup.
- **Validation and error states**: `validateCity` blocks empty, too short, too long, and non-letter input before any request is sent. `showError` handles city not found, network failure, server error, and timeout, with a Try again button. A loading state is shown while requests run.

## Things to try

- Search `Tokyo`, `São Paulo`, or `New York`.
- Submit an empty field, `a`, or `12345` to see validation messages.
- Search `Xyzzyqq` to see the "city not found" state.
- In DevTools, open Network and set Offline, then search to see the network error.
- Throttle the network to "Slow 3G" and search twice quickly. Only the latest result renders.

## Ideas to extend it

- A °C / °F toggle (Open-Meteo supports `temperature_unit=fahrenheit`).
- Recent searches as clickable chips.
- "Use my location" with `navigator.geolocation`.
- An hourly forecast chart.
- Debounced autocomplete suggestions from the geocoding API.
