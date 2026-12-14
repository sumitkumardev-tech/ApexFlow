import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import { fallbackWeatherData } from "../constants/fallbackData";
import { playNotificationSound } from "../utils/audio";
import {
  CloudSun,
  Sun,
  CloudRain,
  Cloud,
  Search,
  MapPin,
  RefreshCw,
  Droplets,
  Wind,
  Thermometer,
  Gauge,
  Eye,
  Compass,
} from "lucide-react";

function getWeatherMeta(code) {
  if (code === 0) {
    return { label: "Clear Sky", icon: Sun, accent: "text-amber-300" };
  }
  if (code <= 3) {
    return { label: "Partly Cloudy", icon: CloudSun, accent: "text-cyan-300" };
  }
  if (code >= 51) {
    return { label: "Rain / Showers", icon: CloudRain, accent: "text-sky-400" };
  }
  return { label: "Overcast", icon: Cloud, accent: "text-zinc-300" };
}

export default function WeatherView() {
  const { isDarkMode, soundEnabled } = useDashboard();

  const [cityInput, setCityInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [weather, setWeather] = useState({
    city: fallbackWeatherData.city || "Bhopal",
    temp: fallbackWeatherData.temp ?? 24,
    feelsLike: fallbackWeatherData.feelsLike ?? 23,
    humidity: fallbackWeatherData.humidity ?? 48,
    windSpeed: fallbackWeatherData.windSpeed ?? 11,
    windDir: "NE",
    pressure: 1014,
    visibility: 10,
    condition: fallbackWeatherData.condition || "Clear Sky",
    code: 0,
    todayMax: 27,
    todayMin: 14,
    forecast: fallbackWeatherData.forecast || [
      { day: "Mon", max: 26, min: 14, code: 0, rainChance: 0 },
      { day: "Tue", max: 25, min: 13, code: 1, rainChance: 10 },
      { day: "Wed", max: 24, min: 13, code: 2, rainChance: 20 },
      { day: "Thu", max: 27, min: 15, code: 0, rainChance: 5 },
      { day: "Fri", max: 26, min: 14, code: 1, rainChance: 10 },
    ],
  });

  const getWindDirection = (deg) => {
    if (typeof deg !== "number") return "NE";
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
  };

  const fetchWeatherByCoords = async (lat, lon, cityName) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`
      );
      if (!res.ok) throw new Error("Weather service unavailable");
      const data = await res.json();

      const curr = data.current || {};
      const daily = data.daily || {};
      const meta = getWeatherMeta(curr.weather_code ?? 0);

      // Extract current hour visibility in km
      const visMeters = data.hourly?.visibility?.[0];
      const visKm =
        typeof visMeters === "number" ? Math.round(visMeters / 1000) : 10;

      const forecastDays = (daily.time || []).map((dateStr, idx) => {
        const d = new Date(dateStr);
        return {
          day: d.toLocaleDateString("en-US", { weekday: "short" }),
          max: Math.round(daily.temperature_2m_max?.[idx] ?? 25),
          min: Math.round(daily.temperature_2m_min?.[idx] ?? 15),
          code: daily.weather_code?.[idx] ?? 0,
          rainChance: daily.precipitation_probability_max?.[idx] ?? 0,
        };
      });

      setWeather({
        city: cityName,
        temp: Math.round(curr.temperature_2m ?? 24),
        feelsLike: Math.round(
          curr.apparent_temperature ?? curr.temperature_2m ?? 23
        ),
        humidity: Math.round(curr.relative_humidity_2m ?? 48),
        windSpeed: Math.round(curr.wind_speed_10m ?? 11),
        windDir: getWindDirection(curr.wind_direction_10m),
        pressure: Math.round(curr.surface_pressure ?? 1014),
        visibility: visKm,
        condition: meta.label,
        code: curr.weather_code ?? 0,
        todayMax: forecastDays[0]?.max ?? 27,
        todayMin: forecastDays[0]?.min ?? 14,
        forecast: forecastDays.length > 0 ? forecastDays : weather.forecast,
      });
    } catch {
      setErrorMsg("Unable to fetch live weather. Showing cached forecast.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchWeatherByCoords(
            pos.coords.latitude,
            pos.coords.longitude,
            "Current Location"
          );
        },
        () => {
          fetchWeatherByCoords(23.2599, 77.4126, "Bhopal");
        },
        { timeout: 4000 }
      );
    } else {
      fetchWeatherByCoords(23.2599, 77.4126, "Bhopal");
    }
  }, []);

  const handleCitySearch = async (e) => {
    e.preventDefault();
    const query = cityInput.trim();
    if (!query) return;

    setLoading(true);
    setErrorMsg("");
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          query
        )}&count=1&language=en&format=json`
      );
      const geoData = await geoRes.json();
      const place = geoData.results?.[0];

      if (!place) {
        setErrorMsg(`City "${query}" not found.`);
        setLoading(false);
        return;
      }

      if (soundEnabled) playNotificationSound("check");
      await fetchWeatherByCoords(
        place.latitude,
        place.longitude,
        `${place.name}${place.country ? `, ${place.country}` : ""}`
      );
      setCityInput("");
    } catch {
      setErrorMsg("Search failed. Check your connection.");
      setLoading(false);
    }
  };

  const currentMeta = getWeatherMeta(weather.code);
  const CurrentIcon = currentMeta.icon;

  const cardClass = isDarkMode
    ? "bg-[#0B0C12]/88 glass-ui border border-white/15 text-white shadow-2xl"
    : "bg-white/85 glass-ui-light border border-black/10 text-zinc-900 shadow-lg";

  const detailItems = [
    {
      label: "Feels Like",
      value: `${weather.feelsLike}°C`,
      icon: Thermometer,
      accent: "text-amber-300",
    },
    {
      label: "Humidity",
      value: `${weather.humidity}%`,
      icon: Droplets,
      accent: "text-cyan-300",
    },
    {
      label: "Wind",
      value: `${weather.windSpeed} km/h ${weather.windDir}`,
      icon: Wind,
      accent: "text-emerald-300",
    },
    {
      label: "Pressure",
      value: `${weather.pressure} hPa`,
      icon: Gauge,
      accent: "text-indigo-300",
    },
    {
      label: "Visibility",
      value: `${weather.visibility} km`,
      icon: Eye,
      accent: "text-fuchsia-300",
    },
    {
      label: "High / Low",
      value: `${weather.todayMax}° / ${weather.todayMin}°`,
      icon: Compass,
      accent: "text-rose-300",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5 pt-11 md:pt-0 pb-8 animate-fade-in">
      {/* Header & City Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400 bg-clip-text text-transparent">
            Weather
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
            <MapPin size={12} className="text-cyan-400" />
            <span>{weather.city}</span>
          </p>
        </div>

        <form onSubmit={handleCitySearch} className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Search city..."
              className="w-full pl-9 pr-3 py-2 rounded-2xl bg-[#0B0C12]/85 border border-white/15 focus:border-cyan-400 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 disabled:opacity-50 text-xs font-bold text-white transition cursor-pointer shrink-0"
          >
            {loading ? <RefreshCw size={14} className="animate-spin" /> : "Search"}
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="px-4 py-2.5 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Main Current Temperature Hero Card */}
      <div
        className={`relative p-6 sm:p-8 rounded-3xl ${cardClass} overflow-hidden flex items-center justify-between gap-6`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-85" />

        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-mono font-bold text-cyan-300">
            <MapPin size={11} />
            <span>{weather.city}</span>
          </span>

          <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight bg-gradient-to-r from-cyan-300 via-white to-indigo-300 bg-clip-text text-transparent pt-1">
            {weather.temp}°C
          </div>

          <p className="text-sm font-semibold text-zinc-300">
            {weather.condition} • Feels like {weather.feelsLike}°C
          </p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white/[0.04] border border-white/12 shadow-[0_0_40px_rgba(34,211,238,0.18)]">
          <CurrentIcon size={54} className={currentMeta.accent} />
        </div>
      </div>

      {/* Weather Conditions Grid (Humidity, Wind, Pressure, Visibility, High/Low) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {detailItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`p-3.5 rounded-2xl ${cardClass} flex flex-col justify-between gap-2`}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-400">
                <span>{item.label}</span>
                <Icon size={14} className={item.accent} />
              </div>
              <div className="text-sm font-extrabold font-mono text-white">
                {item.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* 5-Day Forecast Strip */}
      <div className={`p-5 rounded-3xl ${cardClass}`}>
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 mb-3.5">
          5-Day Forecast
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {weather.forecast.map((item, idx) => {
            const dayMeta = getWeatherMeta(item.code);
            const DayIcon = dayMeta.icon;
            return (
              <div
                key={`${item.day}-${idx}`}
                className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col items-center text-center gap-2"
              >
                <span className="text-xs font-bold text-zinc-300">
                  {item.day}
                </span>
                <DayIcon size={22} className={dayMeta.accent} />
                <div className="text-xs font-mono font-bold">
                  <span className="text-cyan-300">{item.max}°</span>
                  <span className="text-zinc-500 mx-1">/</span>
                  <span className="text-zinc-400">{item.min}°</span>
                </div>
                <span className="text-[10px] font-mono text-sky-300/80">
                  {item.rainChance}% rain
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}