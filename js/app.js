const API_KEY = "34a053cb6f5ccdfc1337e3141786b9de";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// Grab all HTML elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const cityName = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const description = document.getElementById("description");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const errorMsg = document.getElementById("errorMsg");

// AQI lookup table
const aqiLevels = {
  1: {
    label: "Good",
    class: "aqi-good",
    advice: "Air quality is excellent. Perfect for outdoor activities!",
  },
  2: {
    label: "Fair",
    class: "aqi-fair",
    advice:
      "Air quality is acceptable. Sensitive individuals should limit prolonged outdoor exposure.",
  },
  3: {
    label: "Moderate",
    class: "aqi-moderate",
    advice:
      "Sensitive groups may experience health effects. Consider reducing outdoor activities.",
  },
  4: {
    label: "Poor",
    class: "aqi-poor",
    advice:
      "Health effects possible for everyone. Limit outdoor activities and wear a mask.",
  },
  5: {
    label: "Very Poor",
    class: "aqi-verypoor",
    advice: "Health alert! Avoid outdoor activities. Keep windows closed.",
  },
};

// Initialise map
let map = L.map("map").setView([20.5937, 78.9629], 5);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors",
}).addTo(map);
let marker = null;

// Update map position
function updateMap(lat, lon, label) {
  map.setView([lat, lon], 10);
  if (marker) marker.remove();
  marker = L.marker([lat, lon]).addTo(map).bindPopup(label).openPopup();
}

// Search button click
searchBtn.addEventListener("click", function () {
  const city = cityInput.value.trim();
  if (city === "") {
    errorMsg.textContent = "Please enter a city name.";
    return;
  }
  errorMsg.textContent = "";
  fetchWeather(city);
});

// Enter key support
cityInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") searchBtn.click();
});

// Fetch weather
async function fetchWeather(city) {
  const url = `${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
    );

    const data = await response.json();

    // Log full response for debugging
    console.log("Gemini status:", response.status);
    console.log("Gemini response:", JSON.stringify(data));

    // Check if Gemini returned an error
    if (!data.candidates || data.candidates.length === 0) {
      return res.status(500).json({
        error: "Gemini error",
        details: data,
      });
    }

    const text = data.candidates[0].content.parts[0].text;
    res.status(200).json({ result: text });
  } catch (error) {
    console.log("Catch error:", error.message);
    res.status(500).json({ error: error.message });
  }
}

// Update weather UI
function updateUI(data) {
  cityName.textContent = `${data.name}, ${data.sys.country}`;
  description.textContent = data.weather[0].description;
  temperature.textContent = `${Math.round(data.main.temp)}\u00B0C`;
  humidity.textContent = `Humidity: ${data.main.humidity}%`;
  windSpeed.textContent = `Wind: ${data.wind.speed} m/s`;
  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  weatherIcon.alt = data.weather[0].description;
  updateMap(
    data.coord.lat,
    data.coord.lon,
    `${data.name}, ${data.sys.country}`,
  );
  fetchAQI(data.coord.lat, data.coord.lon);

  // Store weather context for AI
  window.weatherContext = {
    city: `${data.name}, ${data.sys.country}`,
    temperature: `${Math.round(data.main.temp)}°C`,
    condition: data.weather[0].description,
  };
}

// Fetch AQI
async function fetchAQI(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
    );

    const data = await response.json();

    // Log full response for debugging
    console.log("Gemini status:", response.status);
    console.log("Gemini response:", JSON.stringify(data));

    // Check if Gemini returned an error
    if (!data.candidates || data.candidates.length === 0) {
      return res.status(500).json({
        error: "Gemini error",
        details: data,
      });
    }

    const text = data.candidates[0].content.parts[0].text;
    res.status(200).json({ result: text });
  } catch (error) {
    console.log("Catch error:", error.message);
    res.status(500).json({ error: error.message });
  }
}

// Update AQI UI
function updateAQI(aqi, components) {
  const level = aqiLevels[aqi];
  const aqiBadge = document.getElementById("aqiBadge");
  const aqiLabel = document.getElementById("aqiLabel");
  const aqiAdvice = document.getElementById("aqiAdvice");

  aqiBadge.textContent = aqi;
  aqiBadge.className = `aqi-badge ${level.class}`;
  aqiLabel.textContent = level.label;
  aqiLabel.className = `aqi-label ${level.class}`;
  aqiAdvice.textContent = level.advice;

  document.getElementById("pm25").textContent =
    `PM2.5: ${components.pm2_5.toFixed(1)}`;
  document.getElementById("pm10").textContent =
    `PM10: ${components.pm10.toFixed(1)}`;
  document.getElementById("co").textContent = `CO: ${components.co.toFixed(1)}`;
}
