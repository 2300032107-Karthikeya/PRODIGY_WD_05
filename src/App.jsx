import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const API_KEY = "75a34f06e7de4bb4889111056261602";

  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState(
    localStorage.getItem("unit") || "C"
  );
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    document.body.className = darkMode ? "dark" : "light";
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("unit", unit);
  }, [unit]);

  useEffect(() => {
    getLocationWeather();
  }, []);

  const fetchWeather = async (query) => {
    setLoading(true);
    setError("");
    setWeatherData(null);

    try {
      const response = await fetch(
        `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${query}`
      );

      if (!response.ok) {
        throw new Error("City not found");
      }

      const data = await response.json();
      setWeatherData(data);
    } catch (err) {
      setError("Unable to fetch weather data.");
    }

    setLoading(false);
  };

  const handleSearch = () => {
    if (!city) return;
    fetchWeather(city);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const getLocationWeather = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = `${position.coords.latitude},${position.coords.longitude}`;
          fetchWeather(coords);
        },
        () => {
          // If denied, do nothing
        }
      );
    }
  };

  const toggleUnit = () => {
    setUnit(unit === "C" ? "F" : "C");
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const getTemperature = () => {
    if (!weatherData) return "";
    return unit === "C"
      ? `${weatherData.current.temp_c}°C`
      : `${weatherData.current.temp_f}°F`;
  };

  return (
    <div className="container">
      <h1>Weather App</h1>

      <div className="controls">
        <button onClick={toggleUnit}>
          Switch to °{unit === "C" ? "F" : "C"}
        </button>
        <button onClick={toggleTheme}>
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={handleKeyPress}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {weatherData && (
        <div className="weather-card">
          <h2>
            {weatherData.location.name},{" "}
            {weatherData.location.country}
          </h2>
          <h3>{getTemperature()}</h3>
          <p>{weatherData.current.condition.text}</p>
          <img
            src={weatherData.current.condition.icon}
            alt="weather icon"
          />
          <p>Humidity: {weatherData.current.humidity}%</p>
          <p>Wind: {weatherData.current.wind_kph} kph</p>
        </div>
      )}
    </div>
  );
}

export default App;
