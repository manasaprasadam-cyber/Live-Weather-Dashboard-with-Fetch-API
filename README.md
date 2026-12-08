# SkyCast — InternCircle Project 04

A responsive live weather dashboard built with HTML, CSS and vanilla JavaScript. It uses the free Open-Meteo Geocoding and Forecast APIs; no API key is required.

## Features

- Search for a city and retrieve its coordinates with the Geocoding API.
- Show current temperature, feels-like temperature, humidity, wind speed and day/night status.
- Display a five-day forecast with weather labels, icons and daily high/low temperatures.
- Handle empty input, unknown cities, HTTP errors and network failures with friendly messages.
- Disable the search button while data is loading.
- Save and restore the last searched city with `localStorage`.
- Responsive layout for mobile and desktop.
- Uses `textContent` and DOM element creation for displaying API/user data.

## Run locally

1. Extract the ZIP file.
2. Open the folder in Visual Studio Code.
3. Start `index.html` with the Live Server extension (recommended), or serve the folder with any local static web server.
4. Search for a city such as Hyderabad, Mumbai or London.

An internet connection is required because the app fetches live data from Open-Meteo.

## Project files

- `index.html` — page structure and accessible form.
- `style.css` — responsive visual design.
- `script.js` — API requests, weather-code mapping, rendering and UI states.

## APIs used

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Provider: [Open-Meteo](https://open-meteo.com/)

## Error handling note for submission

The application validates the city input before making a request. It checks `response.ok` before parsing JSON, displays a clear message when no city is found, catches network failures, and restores the search button after each request using `finally`.

## Before submitting to InternCircle

1. Run the app and test at least three valid cities.
2. Test an invalid city name and an empty search.
3. Publish the folder using GitHub Pages.
4. Submit both the live app URL and the GitHub repository URL, along with the error-handling note above.

## Learning reminder

Review `findCity()`, `getWeather()`, `renderForecast()` and `searchWeather()` so you can explain how `fetch`, `async/await`, JSON parsing, dynamic DOM rendering and error handling work.
