import { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  ChevronLeft, 
  RefreshCw, 
  Wind, 
  Droplets, 
  Moon, 
  Sun, 
  Search, 
  MapPin, 
  Compass, 
  CloudRain, 
  Cloud,
  Navigation
} from 'lucide-react';

const fallbackWeatherData = {
  temp: 26,
  humidity: 72,
  wind: 14,
  condition: 'Partly Cloudy',
  isDay: 1,
  city: 'Bhopal',
  country: 'India'
};

const popularCities = [
  { name: 'Bhopal', country: 'India', lat: 23.25, lon: 77.41, temp: 27, cond: 'Clear Sky' },
  { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, temp: 22, cond: 'Partly Cloudy' },
  { name: 'London', country: 'UK', lat: 51.5074, lon: -0.1278, temp: 18, cond: 'Overcast' },
  { name: 'New York', country: 'USA', lat: 40.7128, lon: -74.0060, temp: 24, cond: 'Clear Sky' },
  { name: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, temp: 34, cond: 'Clear Sky' },
  { name: 'Mumbai', country: 'India', lat: 19.0760, lon: 72.8777, temp: 29, cond: 'Partly Cloudy' }
];

export default function WeatherView() {
  const { setActiveTab } = useDashboard();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [currentLocation, setCurrentLocation] = useState({
    city: fallbackWeatherData.city,
    country: fallbackWeatherData.country,
    lat: 23.25,
    lon: 77.41
  });

  const [weatherData, setWeatherData] = useState({
    temp: fallbackWeatherData.temp,
    humidity: fallbackWeatherData.humidity,
    wind: fallbackWeatherData.wind,
    condition: fallbackWeatherData.condition,
    isDay: fallbackWeatherData.isDay,
    weatherCode: 0
  });

  const getWeatherDesc = (code) => {
    if (code === 0) return 'Clear Sky';
    if (code <= 3) return 'Partly Cloudy';
    if (code <= 48) return 'Foggy';
    if (code <= 67) return 'Rainy';
    if (code <= 77) return 'Snowfall';
    if (code <= 99) return 'Thunderstorm';
    return 'Overcast';
  };

  // Safe fetch helper for manual button clicks
  const loadWeather = async (lat, lon) => {
    if (!navigator.onLine) return;
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m`
      ).catch(() => null);

      if (res && res.ok) {
        const data = await res.json();
        const curr = data.current;
        setWeatherData({
          temp: Math.round(curr.temperature_2m),
          humidity: curr.relative_humidity_2m,
          wind: Math.round(curr.wind_speed_10m),
          condition: getWeatherDesc(curr.weather_code),
          isDay: curr.is_day,
          weatherCode: curr.weather_code
        });
      }
    } catch {
      // Ignore network errors safely
    }
  };

  // Async Effect without synchronous setState in effect body
  useEffect(() => {
    let isMounted = true;

    async function executeFetch() {
      if (!navigator.onLine) return;

      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${currentLocation.lat}&longitude=${currentLocation.lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m`
        ).catch(() => null);

        if (res && res.ok && isMounted) {
          const data = await res.json();
          const curr = data.current;
          setWeatherData({
            temp: Math.round(curr.temperature_2m),
            humidity: curr.relative_humidity_2m,
            wind: Math.round(curr.wind_speed_10m),
            condition: getWeatherDesc(curr.weather_code),
            isDay: curr.is_day,
            weatherCode: curr.weather_code
          });
        }
      } catch {
        // Safe fail
      }
    }

    executeFetch();

    return () => {
      isMounted = false;
    };
  }, [currentLocation.lat, currentLocation.lon]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);

    if (!navigator.onLine) {
      const localMatched = popularCities.filter((c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(
        localMatched.map((c) => ({
          id: c.name,
          name: c.name,
          country: c.country,
          latitude: c.lat,
          longitude: c.lon
        }))
      );
      setIsSearching(false);
      return;
    }

    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          searchQuery.trim()
        )}&count=5&language=en&format=json`
      ).catch(() => null);

      if (res && res.ok) {
        const data = await res.json();
        setSearchResults(data.results || []);
      } else {
        setSearchResults([]);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const selectLocation = (loc) => {
    const newLoc = {
      city: loc.name,
      country: loc.country || loc.admin1 || '',
      lat: loc.latitude || loc.lat,
      lon: loc.longitude || loc.lon
    };
    setCurrentLocation(newLoc);
    setSearchResults([]);
    setSearchQuery('');
  };

  const handleUseMyLocation = () => {
    setRefreshing(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          setCurrentLocation({
            city: 'My Location',
            country: 'GPS Detected',
            lat,
            lon
          });
          await loadWeather(lat, lon);
          setRefreshing(false);
        },
        () => setRefreshing(false),
        { timeout: 4000 }
      );
    } else {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-5 text-white animate-fade-in max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('Home')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-ui hover:bg-white/15 text-xs font-semibold transition cursor-pointer"
        >
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight">Worldwide Live Weather</h2>
        <button
          onClick={async () => {
            setRefreshing(true);
            await loadWeather(currentLocation.lat, currentLocation.lon);
            setRefreshing(false);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-ui hover:bg-white/15 text-xs transition cursor-pointer"
        >
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="relative">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any city or country (e.g., Tokyo, Berlin, Toronto)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl glass-ui text-xs text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-5 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 font-semibold text-xs transition cursor-pointer shrink-0 shadow-lg shadow-purple-600/30"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
          <button
            type="button"
            onClick={handleUseMyLocation}
            title="Use current GPS location"
            className="p-2.5 rounded-2xl glass-ui hover:bg-white/20 text-sky-400 transition cursor-pointer shrink-0"
          >
            <Navigation size={18} />
          </button>
        </form>

        {searchResults.length > 0 && (
          <div className="absolute top-12 left-0 right-0 z-30 rounded-2xl glass-ui border border-white/20 overflow-hidden shadow-2xl backdrop-blur-xl mt-1">
            {searchResults.map((loc) => (
              <button
                key={`${loc.name}-${loc.latitude}`}
                onClick={() => selectLocation(loc)}
                className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-white/15 transition border-b border-white/5 last:border-0 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-purple-400 shrink-0" />
                  <span className="text-xs font-semibold">{loc.name}</span>
                  <span className="text-[11px] text-gray-400">
                    ({[loc.admin1, loc.country].filter(Boolean).join(', ')})
                  </span>
                </div>
                <span className="text-[10px] font-mono text-gray-400">
                  {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-[11px] text-gray-400 uppercase tracking-wider font-bold shrink-0 flex items-center gap-1">
          <Compass size={13} className="text-purple-400" /> Quick Pick:
        </span>
        {popularCities.map((city) => (
          <button
            key={city.name}
            onClick={() => selectLocation(city)}
            className={`px-3 py-1 rounded-xl text-xs font-medium transition shrink-0 cursor-pointer border ${
              currentLocation.city === city.name
                ? 'bg-purple-600 border-purple-400 shadow-md'
                : 'glass-ui border-white/10 hover:bg-white/15'
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      <div className="p-6 md:p-8 rounded-3xl glass-ui shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="p-3.5 rounded-3xl bg-black/20 border border-white/10">
              {weatherData.weatherCode >= 51 ? (
                <CloudRain size={54} className="text-sky-400 animate-pulse" />
              ) : weatherData.weatherCode >= 1 ? (
                <Cloud size={54} className="text-gray-300" />
              ) : weatherData.isDay ? (
                <Sun size={54} className="text-amber-400" />
              ) : (
                <Moon size={54} className="text-indigo-400" />
              )}
            </div>
            <div>
              <div className="text-5xl md:text-6xl font-black tracking-tight font-mono">
                {weatherData.temp}°C
              </div>
              <div className="text-sm font-semibold text-purple-300 mt-1 flex items-center gap-1.5">
                ● {weatherData.condition}
              </div>
            </div>
          </div>

          <div className="text-left md:text-right">
            <div className="flex md:justify-end items-center gap-1.5 text-lg font-bold">
              <MapPin size={18} className="text-rose-400 shrink-0" />
              <span>{currentLocation.city}</span>
            </div>
            <div className="text-xs text-gray-300 mt-0.5">{currentLocation.country}</div>
            <div className="text-[10px] font-mono text-gray-400 mt-1">
              Lat: {Number(currentLocation.lat).toFixed(2)} | Lon: {Number(currentLocation.lon).toFixed(2)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10 text-xs">
          <div className="p-3.5 rounded-2xl bg-black/25 text-center border border-white/5">
            <span className="text-gray-400 block mb-1 text-[11px]">Temperature</span>
            <span className="text-base font-bold font-mono">{weatherData.temp}°C</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-black/25 text-center border border-white/5">
            <span className="text-gray-400 block mb-1 text-[11px]">Humidity</span>
            <span className="text-base font-bold font-mono flex items-center justify-center gap-1">
              <Droplets size={14} className="text-sky-400" /> {weatherData.humidity}%
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-black/25 text-center border border-white/5">
            <span className="text-gray-400 block mb-1 text-[11px]">Wind Speed</span>
            <span className="text-base font-bold font-mono flex items-center justify-center gap-1">
              <Wind size={14} className="text-teal-400" /> {weatherData.wind} km/h
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-black/25 text-center border border-white/5">
            <span className="text-gray-400 block mb-1 text-[11px]">Day Cycle</span>
            <span className="text-base font-bold flex items-center justify-center gap-1">
              {weatherData.isDay ? 'Day ☀️' : 'Night 🌙'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}