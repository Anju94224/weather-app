'use client';
import { useState, useRef } from 'react';

const POPULAR_CITIES = [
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
  'London', 'New York', 'Dubai', 'Paris', 'Tokyo',
  'Mumbai', 'Sydney', 'Toronto', 'Berlin', 'Singapore',
  'Istanbul', 'Cairo', 'Bangkok', 'Moscow', 'Rome',
  'Madrid', 'Beijing', 'Shanghai', 'Los Angeles', 'Chicago',
  'Riyadh', 'Doha', 'Kuwait', 'Ankara', 'Tehran'
];

export default function Home() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const searchRef = useRef(null);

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
    setForecast(null);
    setSelectedDay(null);
    setSuggestions([]);

    try {
      const [weatherRes, forecastRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${process.env.NEXT_PUBLIC_WEATHER_API_KEY}&units=metric`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${process.env.NEXT_PUBLIC_WEATHER_API_KEY}&units=metric`)
      ]);

      const weatherData = await weatherRes.json();
      const forecastData = await forecastRes.json();

      if (weatherData.cod !== 200) {
        setError('City not found. Please try again.');
      } else {
        setWeather(weatherData);
        setForecast(forecastData);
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

  const handleBlur = () => {
    setTimeout(() => setSuggestions([]), 300);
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

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return '🌅 Morning';
    if (hour >= 12 && hour < 17) return '☀️ Afternoon';
    if (hour >= 17 && hour < 20) return '🌇 Evening';
    return '🌙 Night';
  };

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  });

  const getWeeklyForecast = () => {
    if (!forecast) return [];
    const days = {};
    forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const dateKey = date.toLocaleDateString('en-US');
      const today = new Date().toLocaleDateString('en-US');
      const dayLabel = dateKey === today
        ? 'Today'
        : date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      if (!days[dayLabel]) days[dayLabel] = [];
      days[dayLabel].push(item);
    });
    return Object.entries(days);
  };

  const weeklyForecast = getWeeklyForecast();
  const condition = weather?.weather[0]?.main || '';

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBgColor(condition)} p-4`}>
      <div className="max-w-2xl mx-auto pt-8">

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-1">🌤️ Weather App</h1>
          <p className="text-white/80">Search any city for current weather</p>
        </div>

        {/* Search Box */}
        <div className="relative mb-6" ref={searchRef}>
          <div className="flex gap-2 bg-white/20 backdrop-blur-md rounded-2xl p-3">
            <input
              type="text"
              value={city}
              onChange={handleInput}
              onKeyDown={e => e.key === 'Enter' && getWeather()}
              placeholder="Enter city name..."
              className="flex-1 bg-white/30 text-white placeholder-white/70 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white/50 text-lg"
              autoComplete="off"
              onBlur={handleBlur}
            />
            <button
              onClick={getWeather}
              disabled={loading}
              className="bg-white text-blue-600 font-bold px-6 py-3 rounded-xl hover:bg-white/90 transition disabled:opacity-60 text-lg"
            >
              {loading ? '...' : 'Search'}
            </button>
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto">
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
          <div className="bg-red-500/30 backdrop-blur-md text-white rounded-2xl p-4 mb-6 text-center text-lg">
            ❌ {error}
          </div>
        )}

        {/* Main Weather Card */}
        {weather && (
          <>
            <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-white mb-4">

              {/* City & Time */}
              <div className="mb-4">
                <h2 className="text-3xl font-bold">{weather.name}, {weather.sys.country}</h2>
                <p className="text-white/80 mt-1">{currentDate}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="bg-white/20 rounded-full px-4 py-1 text-sm font-semibold">
                    🕐 {currentTime}
                  </span>
                  <span className="bg-white/20 rounded-full px-4 py-1 text-sm font-semibold">
                    {getTimeOfDay()}
                  </span>
                </div>
              </div>

              {/* Temp & Icon */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-8xl font-thin">{Math.round(weather.main.temp)}°C</p>
                  <p className="text-white/80 capitalize text-xl mt-1">{weather.weather[0].description}</p>
                  <p className="text-white/70 mt-1">Feels like {Math.round(weather.main.feels_like)}°C</p>
                </div>
                <span className="text-9xl">{getWeatherIcon(condition)}</span>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-white/20 rounded-xl p-3 text-center">
                  <p className="text-white/70 text-sm">Humidity</p>
                  <p className="text-xl font-bold">💧 {weather.main.humidity}%</p>
                </div>
                <div className="bg-white/20 rounded-xl p-3 text-center">
                  <p className="text-white/70 text-sm">Wind</p>
                  <p className="text-xl font-bold">💨 {weather.wind.speed} m/s</p>
                </div>
                <div className="bg-white/20 rounded-xl p-3 text-center">
                  <p className="text-white/70 text-sm">Precipitation</p>
                  <p className="text-xl font-bold">🌧️ {weather.rain?.['1h'] ?? 0}%</p>
                </div>
              </div>

              {/* Icon Row — Today first */}
              {weeklyForecast.length > 0 && (
                <div className="border-t border-white/30 pt-4">
                  <p className="text-white/70 text-xs mb-3">📅 Click a day for hourly forecast</p>
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {weeklyForecast.map(([dayLabel, items], i) => {
                      const avgTemp = Math.round(items.reduce((s, x) => s + x.main.temp, 0) / items.length);
                      const minTemp = Math.round(Math.min(...items.map(x => x.main.temp_min)));
                      const dayCondition = items[0].weather[0].main;
                      const isSelected = selectedDay === i;
                      const shortLabel = dayLabel === 'Today' ? 'Today' : dayLabel.split(',')[0];
                      return (
                        <button
                          key={i}
                          onClick={() => setSelectedDay(isSelected ? null : i)}
                          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition ${isSelected ? 'bg-white/40 ring-2 ring-white' : 'hover:bg-white/20'}`}
                        >
                          <p className="text-white/70 text-xs font-semibold">{shortLabel}</p>
                          <span className="text-2xl">{getWeatherIcon(dayCondition)}</span>
                          <p className="text-sm font-bold">{avgTemp}°</p>
                          <p className="text-xs text-white/60">{minTemp}°</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Expanded Hourly for Selected Day */}
            {selectedDay !== null && weeklyForecast[selectedDay] && (
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-white mb-4">
                <p className="text-white font-bold text-lg mb-4">
                  🕐 Hourly Forecast — {weeklyForecast[selectedDay][0]}
                </p>
                <div className="space-y-2">
                  {weeklyForecast[selectedDay][1].map((item, j) => {
                    const time = new Date(item.dt * 1000).toLocaleTimeString('en-US', {
                      hour: '2-digit', minute: '2-digit', hour12: true
                    });
                    return (
                      <div key={j} className="flex items-center justify-between bg-white/10 rounded-xl px-4 py-3">
                        <span className="text-white/80 w-24 text-sm font-semibold">{time}</span>
                        <span className="text-2xl">{getWeatherIcon(item.weather[0].main)}</span>
                        <span className="font-bold w-16 text-center">{Math.round(item.main.temp)}°C</span>
                        <span className="text-white/70 capitalize text-xs hidden sm:block">{item.weather[0].description}</span>
                        <span className="text-white/70 text-xs">💧 {item.main.humidity}%</span>
                        <span className="text-white/70 text-xs">💨 {item.wind.speed}m/s</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}