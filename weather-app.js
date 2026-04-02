// Weather App JavaScript (FINAL UPDATED)

// 🔑 Replace with your real API key
const API_KEY = 'a17d3437897ce5d26391e43513708d06';

const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// State
let currentUnit = 'metric';
let currentCity = 'Bangalore';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const btnSearch = document.getElementById('btnSearch');
const btnLocation = document.getElementById('btnLocation');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const weatherContent = document.getElementById('weatherContent');
const unitBtns = document.querySelectorAll('.unit-btn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    getWeatherByCity(currentCity);

    btnSearch.addEventListener('click', handleSearch);

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    btnLocation.addEventListener('click', handleLocationClick);

    unitBtns.forEach(btn => {
        btn.addEventListener('click', handleUnitChange);
    });
});

// Search
function handleSearch() {
    const city = searchInput.value.trim();
    if (city) {
        getWeatherByCity(city);
    } else {
        showError("Please enter a city name");
    }
}

// Location
function handleLocationClick() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                getWeatherByCoords(latitude, longitude);
            },
            () => {
                showError('Location access denied. Please search manually.');
            }
        );
    } else {
        showError('Geolocation not supported.');
    }
}

// Unit toggle
function handleUnitChange(e) {
    const newUnit = e.target.dataset.unit;
    if (newUnit !== currentUnit) {
        currentUnit = newUnit;
        unitBtns.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        getWeatherByCity(currentCity);
    }
}

// 🌍 Get weather by city
async function getWeatherByCity(city) {
    showLoading();

    try {
        const encodedCity = encodeURIComponent(city);

        // Current weather
        const currentResponse = await fetch(
            `${BASE_URL}/weather?q=${encodedCity}&appid=${API_KEY}&units=${currentUnit}`
        );

        const currentData = await currentResponse.json();

        if (currentData.cod !== 200) {
            throw new Error(currentData.message);
        }

        currentCity = currentData.name;

        // Forecast
        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?q=${encodedCity}&appid=${API_KEY}&units=${currentUnit}`
        );

        const forecastData = await forecastResponse.json();

        displayWeather(currentData, forecastData);
        hideLoading();

    } catch (error) {
        showError("City not found. Please check spelling.");
        console.error(error);
    }
}

// 📍 Get weather by location
async function getWeatherByCoords(lat, lon) {
    showLoading();

    try {
        const currentResponse = await fetch(
            `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`
        );

        const currentData = await currentResponse.json();

        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`
        );

        const forecastData = await forecastResponse.json();

        currentCity = currentData.name;

        displayWeather(currentData, forecastData);
        hideLoading();

    } catch (error) {
        showError("Unable to fetch location weather.");
    }
}

// 🎯 Display weather
function displayWeather(current, forecast) {
    document.getElementById('cityName').textContent =
        current.name + ', ' + current.sys.country;

    document.getElementById('dateTime').textContent =
        formatDateTime(new Date());

    document.getElementById('tempValue').textContent =
        Math.round(current.main.temp);

    document.getElementById('weatherCondition').textContent =
        current.weather[0].description;

    document.getElementById('feelsLike').textContent =
        Math.round(current.main.feels_like) + '°';

    document.getElementById('humidity').textContent =
        current.main.humidity + '%';

    document.getElementById('windSpeed').textContent =
        Math.round(current.wind.speed) + (currentUnit === 'metric' ? ' km/h' : ' mph');

    document.getElementById('pressure').textContent =
        current.main.pressure + ' mb';

    document.getElementById('visibility').textContent =
        (current.visibility / 1000).toFixed(1) + ' km';

    document.getElementById('cloudCover').textContent =
        current.clouds.all + '%';

    document.getElementById('sunrise').textContent =
        formatTime(new Date(current.sys.sunrise * 1000));

    document.getElementById('sunset').textContent =
        formatTime(new Date(current.sys.sunset * 1000));

    // 🌤️ Icon
    const iconCode = current.weather[0].icon;
    document.getElementById('weatherIcon').src =
        `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

    displayForecast(forecast);
    displayHourlyForecast(forecast);
}

// 📅 Forecast
function displayForecast(forecast) {
    const forecastGrid = document.getElementById('forecastGrid');
    forecastGrid.innerHTML = '';

    const daily = forecast.list.filter(item =>
        new Date(item.dt * 1000).getHours() === 12
    ).slice(0, 5);

    daily.forEach(day => {
        const div = document.createElement('div');
        div.className = 'forecast-card';

        div.innerHTML = `
            <p>${formatDay(new Date(day.dt * 1000))}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">
            <p>${Math.round(day.main.temp)}°</p>
        `;

        forecastGrid.appendChild(div);
    });
}

// ⏰ Hourly
function displayHourlyForecast(forecast) {
    const container = document.getElementById('hourlyForecast');
    container.innerHTML = '';

    forecast.list.slice(0, 8).forEach(hour => {
        const div = document.createElement('div');

        div.innerHTML = `
            <p>${formatTime(new Date(hour.dt * 1000))}</p>
            <img src="https://openweathermap.org/img/wn/${hour.weather[0].icon}.png">
            <p>${Math.round(hour.main.temp)}°</p>
        `;

        container.appendChild(div);
    });
}

// 🧠 Helpers
function formatDateTime(date) {
    return date.toLocaleString();
}

function formatDay(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function formatTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// UI states
function showLoading() {
    loadingState.style.display = 'block';
    errorState.style.display = 'none';
    weatherContent.style.display = 'none';
}

function hideLoading() {
    loadingState.style.display = 'none';
    weatherContent.style.display = 'block';
}

function showError(msg) {
    loadingState.style.display = 'none';
    weatherContent.style.display = 'none';
    errorState.style.display = 'block';
    document.getElementById('errorMessage').textContent = msg;
}

// 🚨 API check
if (API_KEY === 'YOUR_REAL_API_KEY') {
    console.warn("⚠️ Add your OpenWeatherMap API key");
}