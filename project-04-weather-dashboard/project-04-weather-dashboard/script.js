"use strict";

/* ---------- Config ---------- */
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const TIMEOUT_MS = 10000;
const STORAGE_KEY = "weather:lastCity";
const DEFAULT_CITY = "London";

/* WMO weather code groups: [codes, label, icon, sky theme] */
const CODES = [
  [[0], "Clear sky", "☀️", "clear"],
  [[1], "Mainly clear", "🌤️", "clear"],
  [[2], "Partly cloudy", "⛅", "cloud"],
  [[3], "Overcast", "☁️", "cloud"],
  [[45, 48], "Fog", "🌫️", "fog"],
  [[51, 53, 55], "Drizzle", "🌦️", "rain"],
  [[56, 57], "Freezing drizzle", "🌧️", "rain"],
  [[61, 63, 65], "Rain", "🌧️", "rain"],
  [[66, 67], "Freezing rain", "🌧️", "rain"],
  [[71, 73, 75, 77], "Snow", "❄️", "snow"],
  [[80, 81, 82], "Rain showers", "🌦️", "rain"],
  [[85, 86], "Snow showers", "🌨️", "snow"],
  [[95, 96, 99], "Thunderstorm", "⛈️", "storm"],
];

/* ---------- DOM references ---------- */
const $ = (id) => document.getElementById(id);
const app = $("app");
const form = $("search-form");
const input = $("city-input");
const fieldError = $("field-error");
const views = { loading: $("view-loading"), error: $("view-error"), result: $("view-result") };

/* ---------- Small helpers ---------- */
class AppError extends Error {}   // errors whose message is safe to show to the user

/* Create an element. textContent (not innerHTML) keeps API text from injecting markup. */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function iconEl(icon, label) {
  const node = el("span", "icon", icon);
  node.setAttribute("role", "img");
  node.setAttribute("aria-label", label);
  return node;
}

function describe(code, isDay = 1) {
  const hit = CODES.find(([codes]) => codes.includes(code));
  const [, label, icon, sky] = hit || [null, "Unknown", "🌡️", "cloud"];
  const night = !isDay && sky === "clear";
  return {
    label,
    icon: night ? "🌙" : icon,
    sky: sky === "clear" ? (night ? "clear-night" : "clear-day") : sky,
  };
}

const store = {
  get() { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } },
  set(value) { try { localStorage.setItem(STORAGE_KEY, value); } catch { /* storage unavailable */ } },
};

/* ---------- Input validation ---------- */
function validateCity(value) {
  const city = value.trim();
  if (!city) return "Enter a city name to search.";
  if (city.length < 2) return "City names need at least 2 characters.";
  if (city.length > 60) return "That name is too long. Use 60 characters or fewer.";
  if (!/^[\p{L}\s.'-]+$/u.test(city)) return "Use letters only. Numbers and symbols aren’t allowed.";
  return "";
}

function setFieldError(message) {
  fieldError.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

/* ---------- Data layer (async/await + fetch) ---------- */
async function fetchJSON(url, signal) {
  let res;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new AppError("Couldn’t reach the weather service. Check your internet connection and try again.");
  }
  if (!res.ok) {
    throw new AppError(`The weather service returned an error (status ${res.status}). Try again in a moment.`);
  }
  return res.json();
}

async function getPlace(city, signal) {
  const params = new URLSearchParams({ name: city, count: "1", language: "en", format: "json" });
  const data = await fetchJSON(`${GEO_URL}?${params}`, signal);
  const place = data.results?.[0];
  if (!place) throw new AppError(`No city found for “${city}”. Check the spelling or try a nearby larger city.`);
  return place;
}

function getForecast({ latitude, longitude }, signal) {
  const params = new URLSearchParams({
    latitude, longitude, timezone: "auto", forecast_days: "5",
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
  });
  return fetchJSON(`${FORECAST_URL}?${params}`, signal);
}

/* ---------- Rendering (dynamic DOM injection) ---------- */
function showView(name) {
  for (const [key, node] of Object.entries(views)) node.hidden = key !== name;
  app.setAttribute("aria-busy", String(name === "loading"));
}

function fact(label, value) {
  const wrap = el("div");
  wrap.append(el("dt", "", label), el("dd", "", value));
  return wrap;
}

function renderCurrent(place, data) {
  const c = data.current;
  const u = data.current_units;
  const w = describe(c.weather_code, c.is_day);
  document.body.dataset.sky = w.sky;

  const temp = el("span", "temp", String(Math.round(c.temperature_2m)));
  temp.append(el("small", "unit", u.temperature_2m));
  const now = el("div", "now");
  now.append(temp, iconEl(w.icon, w.label));

  const facts = el("dl", "facts");
  facts.append(
    fact("Feels like", `${Math.round(c.apparent_temperature)}${u.apparent_temperature}`),
    fact("Humidity", `${c.relative_humidity_2m}${u.relative_humidity_2m}`),
    fact("Wind", `${Math.round(c.wind_speed_10m)} ${u.wind_speed_10m}`),
  );

  $("current").replaceChildren(
    el("h2", "place", place.name),
    el("p", "region", [place.admin1, place.country].filter(Boolean).join(", ")),
    now,
    el("p", "summary", w.label),
    facts,
  );
}

function weekday(isoDate) {
  // Noon avoids off-by-one-day bugs from time zone conversion.
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString(undefined, { weekday: "long" });
}

function renderForecast(data) {
  const d = data.daily;
  const rows = d.time.map((date, i) => {
    const w = describe(d.weather_code[i]);
    const row = el("li", "day");
    row.append(
      el("span", "day-name", i === 0 ? "Today" : weekday(date)),
      iconEl(w.icon, w.label),
      el("span", "day-label", w.label),
      el("span", "day-temps", `${Math.round(d.temperature_2m_max[i])}° / ${Math.round(d.temperature_2m_min[i])}°`),
      el("span", "day-rain", `${d.precipitation_probability_max[i] ?? 0}% rain`),
    );
    return row;
  });
  $("forecast").replaceChildren(...rows);
}

function showError(message) {
  $("error-message").textContent = message;
  showView("error");
}

/* ---------- Search flow ---------- */
let activeController = null;
let lastCity = DEFAULT_CITY;

async function search(city) {
  activeController?.abort();                 // cancel any request still in flight
  const controller = new AbortController();
  activeController = controller;
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, TIMEOUT_MS);

  lastCity = city;
  showView("loading");

  try {
    const place = await getPlace(city, controller.signal);
    const data = await getForecast(place, controller.signal);   // needs the coordinates first
    renderCurrent(place, data);
    renderForecast(data);
    showView("result");
    store.set(place.name);
  } catch (err) {
    if (err.name === "AbortError" && !timedOut) return;   // replaced by a newer search
    if (timedOut) showError("The request took too long. Check your connection and try again.");
    else if (err instanceof AppError) showError(err.message);
    else { console.error(err); showError("Something unexpected went wrong. Try again in a moment."); }
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- Events ---------- */
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = validateCity(input.value);
  setFieldError(message);
  if (!message) search(input.value.trim());
});

input.addEventListener("input", () => setFieldError(""));
$("retry-btn").addEventListener("click", () => search(lastCity));

/* First load: last searched city, or a default so the page is never empty. */
search(store.get() || DEFAULT_CITY);
