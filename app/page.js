'use client';
import { useState } from 'react';

const POPULAR_CITIES = [
  // Pakistan Cities
  'Islamabad', 'Karachi', 'Lahore', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala',
  'Hyderabad', 'Abbottabad', 'Bahawalpur', 'Sargodha', 'Sukkur',
  'Larkana', 'Sheikhupura', 'Rahim Yar Khan', 'Jhang', 'Dera Ghazi Khan',
  'Gujrat', 'Sahiwal', 'Wah Cantonment', 'Mardan', 'Kasur',
  'Dera Ismail Khan', 'Nawabshah', 'Mingora', 'Mirpur Khas', 'Chiniot',
  'Kamoke', 'Sadiqabad', 'Burewala', 'Jacobabad', 'Muzaffargarh',
  'Kohat', 'Khanewal', 'Hafizabad', 'Okara', 'Turbat',
  'Muridke', 'Muzaffarabad', 'Pakpattan', 'Khuzdar', 'Charsadda',
  'Nowshera', 'Tando Allah Yar', 'Mansehra', 'Lodhran', 'Vehari',
  'Attock', 'Mianwali', 'Chakwal', 'Jhelum', 'Bahawalnagar',
  'Narowal', 'Mandi Bahauddin', 'Swabi', 'Haripur', 'Bannu',
  'Swat', 'Chitral', 'Gilgit', 'Skardu', 'Hunza',
  'Nankana Sahib', 'Toba Tek Singh', 'Layyah', 'Bhakkar', 'Khushab',
  'Mastung', 'Hub', 'Chaman', 'Zhob', 'Gwadar',
  'Khairpur', 'Dadu', 'Shikarpur', 'Kamber', 'Matiari',
  'Umerkot', 'Mirpurkhas', 'Badin', 'Thatta', 'Tharparkar',
  // World Cities
  'London', 'New York', 'Dubai', 'Paris', 'Tokyo',
  'Mumbai', 'Sydney', 'Toronto', 'Berlin', 'Singapore',
  'Istanbul', 'Cairo', 'Bangkok', 'Moscow', 'Rome',
  'Madrid', 'Beijing', 'Shanghai', 'Los Angeles', 'Chicago',
  'Riyadh', 'Doha', 'Kuwait', 'Ankara', 'Tehran'
];

export default function Home() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  const handleInput = (e) => {
    const value = e.target.value;
    setCity(value);

    if (value.trim().length > 0) {
      const filtered = POPULAR_CITIES.filter(c =>
        c.toLowerCase().startsWith(value.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const selectCity = (selectedCity) => {
    setCity(selectedCity);
    setSuggestions([]);
    fetchWeather(selectedCity);
  };

  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) return;
    setLoading(true);
    setError('');
    setWeather(null);

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${process.env.NEXT_PUBLIC_WEATHER_API_KEY}&units=metric`
      );
      const data = await res.json();

      if (data.cod !== 200) {
        setError('City not found. Please try again.');
      } else {
        setWeather(data);
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getWeather = () => {
    setSuggestions([]);
    fetchWeather(city);
  };

  const getWeatherIcon = (condition) => {
    const c = condition.toLowerCase();
    if (c.includes('clear')) return '☀️';
    if (c.includes('cloud')) return '☁️';
    if (c.includes('rain')) return '🌧️';
    if (c.includes('snow')) return '❄️';
    if (c.includes('thunder')) return '⛈️';
    if (c.includes('mist') || c.includes('fog')) return '🌫️';
    return '🌤️';
  };

  const getBgColor = (condition) => {
    if (!condition) return 'from-blue-400 to-blue-600';
    const c = condition.toLowerCase();
    if (c.includes('clear')) return 'from-orange-400 to-yellow-500';
    if (c.includes('cloud')) return 'from-gray-400 to-gray-600';
    if (c.includes('rain')) return 'from-blue-600 to-blue-800';
    if (c.includes('snow')) return 'from-blue-200 to-blue-400';
    if (c.includes('thunder')) return 'from-gray-700 to-gray-900';
    return 'from-blue-400 to-blue-600';
  };

  const condition = weather?.weather[0]?.main || '';

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBgColor(condition)} flex items-center justify-center p-4`}>
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🌤️ Weather App</h1>
          <p className="text-white/80">Search any city to get current weather</p>
        </div>

        {/* Search Box */}
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 mb-6 relative">
          <div className="flex gap-2">
            <input
              type="text"
              value={city}
              onChange={handleInput}
              onKeyDown={e => e.key === 'Enter' && getWeather()}
              placeholder="Enter city name..."
              className="flex-1 bg-white/30 text-white placeholder-white/70 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50"
              autoComplete="off"
            />
            <button
              onClick={getWeather}
              disabled={loading}
              className="bg-white text-blue-600 font-semibold px-6 py-3 rounded-xl hover:bg-white/90 transition disabled:opacity-60"
            >
              {loading ? '...' : 'Search'}
            </button>
          </div>

          {/* Suggestions Dropdown */}
          {suggestions.length > 0 && (
            <div className="absolute left-4 right-4 top-20 bg-white rounded-xl shadow-xl z-10 overflow-hidden">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => selectCity(s)}
                  className="w-full text-left px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition border-b border-gray-100 last:border-0"
                >
                  🌍 {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/30 backdrop-blur-md text-white rounded-2xl p-4 mb-6 text-center">
            ❌ {error}
          </div>
        )}

        {/* Weather Card */}
        {weather && (
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-white">

            {/* City & Country */}
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold">{weather.name}, {weather.sys.country}</h2>
              <p className="text-white/80 capitalize mt-1">{weather.weather[0].description}</p>
            </div>

            {/* Big Temperature */}
            <div className="text-center mb-6">
              <span className="text-8xl">{getWeatherIcon(condition)}</span>
              <p className="text-7xl font-thin mt-2">{Math.round(weather.main.temp)}°C</p>
              <p className="text-white/70 mt-1">Feels like {Math.round(weather.main.feels_like)}°C</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/20 rounded-xl p-4 text-center">
                <p className="text-white/70 text-sm">Humidity</p>
                <p className="text-2xl font-bold">💧 {weather.main.humidity}%</p>
              </div>
              <div className="bg-white/20 rounded-xl p-4 text-center">
                <p className="text-white/70 text-sm">Wind Speed</p>
                <p className="text-2xl font-bold">💨 {weather.wind.speed} m/s</p>
              </div>
              <div className="bg-white/20 rounded-xl p-4 text-center">
                <p className="text-white/70 text-sm">Min Temp</p>
                <p className="text-2xl font-bold">🌡️ {Math.round(weather.main.temp_min)}°C</p>
              </div>
              <div className="bg-white/20 rounded-xl p-4 text-center">
                <p className="text-white/70 text-sm">Max Temp</p>
                <p className="text-2xl font-bold">🌡️ {Math.round(weather.main.temp_max)}°C</p>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}