const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusMessage = document.getElementById("status");
const weatherContent = document.getElementById("weather-content");
const welcomeState = document.getElementById("welcome-state");
const forecastGrid = document.getElementById("forecast-grid");

const weatherCodes = {
  0: { label: "Clear sky", icon: "☀" },
  1: { label: "Mainly clear", icon: "🌤" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁" },
  45: { label: "Fog", icon: "🌫" },
  48: { label: "Depositing rime fog", icon: "🌫" },
  51: { label: "Light drizzle", icon: "🌦" },
  53: { label: "Moderate drizzle", icon: "🌦" },
  55: { label: "Dense drizzle", icon: "🌧" },
  56: { label: "Light freezing drizzle", icon: "🌧" },
  57: { label: "Dense freezing drizzle", icon: "🌧" },
  61: { label: "Slight rain", icon: "🌧" },
  63: { label: "Moderate rain", icon: "🌧" },
  65: { label: "Heavy rain", icon: "🌧" },
  66: { label: "Light freezing rain", icon: "🌧" },
  67: { label: "Heavy freezing rain", icon: "🌧" },
  71: { label: "Slight snow", icon: "❄" },
  73: { label: "Moderate snow", icon: "❄" },
  75: { label: "Heavy snow", icon: "❄" },
  77: { label: "Snow grains", icon: "❄" },
  80: { label: "Slight rain showers", icon: "🌦" },
  81: { label: "Moderate rain showers", icon: "🌧" },
  82: { label: "Violent rain showers", icon: "⛈" },
  85: { label: "Slight snow showers", icon: "🌨" },
  86: { label: "Heavy snow showers", icon: "🌨" },
  95: { label: "Thunderstorm", icon: "⛈" },
  96: { label: "Thunderstorm with hail", icon: "⛈" },
  99: { label: "Thunderstorm with heavy hail", icon: "⛈" }
};

function getWeatherInfo(code) {
  return weatherCodes[code] || { label: "Conditions unavailable", icon: "—" };
}

async function findCity(name) {
  const url = `${GEOCODING_API}?count=1&language=en&format=json&name=${encodeURIComponent(name)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("The city search service is not responding. Please try again.");
  const data = await response.json();
  if (!data.results || data.results.length === 0) throw new Error("City not found. Check the spelling and try another city.");
  const city = data.results[0];
  return {
    name: city.name,
    country: city.country || "",
    latitude: city.latitude,
    longitude: city.longitude
  };
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
    forecast_days: "5",
    timezone: "auto"
  });
  const response = await fetch(`${FORECAST_API}?${params.toString()}`);
  if (!response.ok) throw new Error("Could not load the weather forecast. Please try again.");
  return response.json();
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function formatDate(dateString, options = { weekday: "short", month: "short", day: "numeric" }) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined, options);
}

function renderCurrent(city, weather) {
  const current = weather.current;
  const info = getWeatherInfo(current.weather_code);
  document.getElementById("current-location").textContent = [city.name, city.country].filter(Boolean).join(", ");
  document.getElementById("current-date").textContent = formatDate(current.time.slice(0, 10), { weekday: "long", month: "long", day: "numeric" });
  document.getElementById("current-temp").textContent = `${Math.round(current.temperature_2m)}°`;
  document.getElementById("current-icon").textContent = info.icon;
  document.getElementById("current-description").textContent = info.label;
  document.getElementById("feels-like").textContent = `${Math.round(current.apparent_temperature)}°C`;
  document.getElementById("wind-speed").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
  document.getElementById("daylight").textContent = current.is_day ? "Daytime" : "Nighttime";
  document.getElementById("updated-label").textContent = `LOCAL TIME · ${current.time.slice(11, 16)}`;
}

function renderForecast(daily) {
  forecastGrid.replaceChildren();
  daily.time.forEach((date, index) => {
    const info = getWeatherInfo(daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-card";

    const day = document.createElement("div");
    day.className = "forecast-day";
    day.textContent = index === 0 ? "Today" : formatDate(date, { weekday: "short" });

    const icon = document.createElement("span");
    icon.className = "forecast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = info.icon;

    const description = document.createElement("div");
    description.className = "forecast-desc";
    description.textContent = info.label;

    const temps = document.createElement("div");
    temps.className = "forecast-temps";
    const high = document.createElement("span");
    high.textContent = `${Math.round(daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.textContent = `${Math.round(daily.temperature_2m_min[index])}°`;
    temps.append(high, low);

    card.append(day, icon, description, temps);
    forecastGrid.append(card);
  });
}

async function searchWeather(cityName) {
  const name = cityName.trim();
  if (!name) {
    setStatus("Please type a city name before searching.", true);
    cityInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = "Loading...";
  setStatus("Finding your city and fetching live weather...");
  weatherContent.hidden = true;

  try {
    const city = await findCity(name);
    const weather = await getWeather(city.latitude, city.longitude);
    renderCurrent(city, weather);
    renderForecast(weather.daily);
    weatherContent.hidden = false;
    welcomeState.hidden = true;
    setStatus(`Showing live weather for ${city.name}.`);
    localStorage.setItem("skycast-last-city", city.name);
  } catch (error) {
    setStatus(error instanceof TypeError ? "Network problem. Check your internet connection and try again." : error.message, true);
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span aria-hidden="true">→</span>';
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

document.querySelectorAll(".city-chip").forEach((button) => {
  button.addEventListener("click", () => {
    cityInput.value = button.dataset.city;
    searchWeather(button.dataset.city);
  });
});

// Restore the last searched city, if one is available.
const lastCity = localStorage.getItem("skycast-last-city");
if (lastCity) {
  cityInput.value = lastCity;
  searchWeather(lastCity);
}
