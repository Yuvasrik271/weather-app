const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const cityName = document.getElementById("city");
const dateText = document.getElementById("date");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const feels = document.getElementById("feels");

const message = document.getElementById("message");


// Search button
searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        return;
    }

    searchCity(city);
});


// Press Enter to search
cityInput.addEventListener("keypress", (event) => {

    if (event.key === "Enter") {
        searchBtn.click();
    }

});


// Search city
async function searchCity(city) {

    try {

        message.textContent = "Searching...";

        const locationResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        const locationData = await locationResponse.json();

        if (!locationData.results) {
            message.textContent = "City not found.";
            return;
        }

        const place = locationData.results[0];

        getWeather(
            place.latitude,
            place.longitude,
            place.name,
            place.country
        );

    } catch (error) {

        message.textContent = "Unable to find the city.";

    }
}


// Get weather
async function getWeather(latitude, longitude, name, country) {

    try {

        message.textContent = "Loading weather...";

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
        );

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        cityName.textContent = `${name}, ${country}`;

        temperature.textContent =
            `${Math.round(current.temperature_2m)}°C`;

        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        wind.textContent =
            `${Math.round(current.wind_speed_10m)} km/h`;

        feels.textContent =
            `${Math.round(current.apparent_temperature)}°C`;

        condition.textContent =
            getWeatherCondition(current.weather_code);

        weatherIcon.textContent =
            getWeatherIcon(current.weather_code);

        dateText.textContent =
            formatDate(current.time);

        message.textContent = "";

    } catch (error) {

        message.textContent = "Unable to load weather data.";

    }
}


// Weather condition
function getWeatherCondition(code) {

    if (code === 0) {
        return "Clear Sky";
    }

    if (code >= 1 && code <= 3) {
        return "Partly Cloudy";
    }

    if (code >= 45 && code <= 48) {
        return "Foggy";
    }

    if (code >= 51 && code <= 57) {
        return "Drizzle";
    }

    if (code >= 61 && code <= 67) {
        return "Rainy";
    }

    if (code >= 71 && code <= 77) {
        return "Snowy";
    }

    if (code >= 80 && code <= 82) {
        return "Rain Showers";
    }

    if (code >= 95 && code <= 99) {
        return "Thunderstorm";
    }

    return "Unknown Weather";
}


// Weather icon
function getWeatherIcon(code) {

    if (code === 0) {
        return "☀️";
    }

    if (code >= 1 && code <= 3) {
        return "⛅";
    }

    if (code >= 45 && code <= 48) {
        return "🌫️";
    }

    if (code >= 51 && code <= 57) {
        return "🌦️";
    }

    if (code >= 61 && code <= 67) {
        return "🌧️";
    }

    if (code >= 71 && code <= 77) {
        return "❄️";
    }

    if (code >= 80 && code <= 82) {
        return "🌦️";
    }

    if (code >= 95 && code <= 99) {
        return "⛈️";
    }

    return "🌤️";
}


// Date
function formatDate(date) {

    const weatherDate = new Date(date);

    return weatherDate.toLocaleString([], {
        weekday: "long",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
    });
}


// My Location button
locationBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {

        message.textContent =
            "Geolocation is not supported by your browser.";

        return;
    }

    message.textContent = "Finding your location...";

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            try {

                const response = await fetch(
                    `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&format=json`
                );

                const data = await response.json();

                let name = "My Location";
                let country = "";

                if (data.name) {
                    name = data.name;
                }

                if (data.country) {
                    country = data.country;
                }

                getWeather(
                    latitude,
                    longitude,
                    name,
                    country
                );

            } catch (error) {

                getWeather(
                    latitude,
                    longitude,
                    "My Location",
                    ""
                );

            }

        },

        () => {

            message.textContent =
                "Location permission was denied.";

        }

    );

});