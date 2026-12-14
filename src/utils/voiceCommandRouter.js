// src/utils/voiceCommandRouter.js
import { fallbackQuotes } from "../constants/fallbackData";

const WEATHER_CACHE_KEY = "apex_cached_weather_v1";
const CURRENT_QUOTE_KEY = "apex_current_quote_v1";

// Exact VIEW_MAP keys from App.jsx
const SECTION_ALIASES = [
  { tab: "Home", keywords: ["home", "dashboard", "main", "overview"] },
  {
    tab: "Todo List",
    keywords: [
      "todo",
      "to-do",
      "to do",
      "todo list",
      "task",
      "tasks",
      "checklist",
      "kaam",
    ],
  },
  {
    tab: "Daily Planner",
    keywords: ["planner", "daily planner", "schedule", "plan", "timetable"],
  },
  {
    tab: "Habits",
    keywords: ["habit", "habits", "streak", "routine", "aadat"],
  },
  {
    tab: "Pomodoro Timer",
    keywords: [
      "pomodoro",
      "pomodoro timer",
      "timer",
      "focus",
      "clock",
      "stopwatch",
    ],
  },
  {
    tab: "Daily Goals",
    keywords: [
      "goal",
      "goals",
      "daily goals",
      "target",
      "targets",
      "milestone",
      "lakshya",
    ],
  },
  {
    tab: "Motivation",
    keywords: [
      "motivation",
      "mindset",
      "quote",
      "quotes",
      "inspire",
      "inspiration",
    ],
  },
  {
    tab: "Weather",
    keywords: ["weather section", "weather page", "weather view", "forecast"],
  },
  {
    tab: "Apex AI",
    keywords: ["apex ai", "ai chat", "chat", "assistant"],
  },
];

function getWeatherDescription(code) {
  const map = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Rime fog",
    51: "Light drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Light snow",
    73: "Moderate snow",
    80: "Rain showers",
    95: "Thunderstorm",
  };
  return map[code] || "Moderate weather";
}

function readWeatherCacheStore() {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Support both legacy single object and new { cities: {}, last: {} } map
      if (parsed && parsed.cities) return parsed;
      if (parsed && parsed.temp !== undefined) {
        const key = (parsed.city || "default").toLowerCase();
        return { cities: { [key]: parsed }, last: parsed };
      }
    }
  } catch {
    // Ignore parse errors
  }
  return { cities: {}, last: null };
}

function writeWeatherCacheStore(cityKey, payload) {
  try {
    const store = readWeatherCacheStore();
    store.cities[cityKey.toLowerCase()] = payload;
    store.last = payload;
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

// Extract city name from English & Hinglish weather queries
function extractCityFromWeatherQuery(rawText) {
  const clean = rawText
    .replace(/[?!.,]+$/g, "")
    .replace(/\b(please|tell me|what is|what's|whats|how is|hows|check|show|give me|aaj|abhi|ka|ki|ke|mein|me|batao|bata|bataye|hai|kya|today|current|now|the)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Pattern A: "weather in Mumbai" / "weather of New Delhi" / "temperature at London"
  const inMatch = rawText.match(
    /\b(?:weather|mausam|temperature|temp|forecast)\s+(?:in|of|at|for)\s+([a-zA-Z\s]{2,32}?)(?:\s+(?:today|now|right now|please|ka|ki|mein|hai|kya))?[?!.,]*$/i
  );
  if (inMatch?.[1]?.trim()) {
    return inMatch[1].trim();
  }

  // Pattern B: "Mumbai ka weather" / "Delhi weather" / "Ranchi mausam"
  const prefixMatch = rawText.match(
    /^(?:what is|what's|tell me|check|aaj)?\s*([a-zA-Z\s]{2,32}?)\s+(?:ka|ki|ke|mein|me)?\s*(?:weather|mausam|temperature|temp|forecast)\b/i
  );
  if (prefixMatch?.[1]?.trim()) {
    const candidate = prefixMatch[1]
      .replace(/\b(what|is|the|aaj|abhi|current|today|my|your)\b/gi, "")
      .trim();
    if (candidate.length >= 2) return candidate;
  }

  // Fallback residual check after stripping filler & weather words
  const residual = clean
    .replace(/\b(weather|mausam|temperature|temp|forecast|barish|garmi|sardi|in|of|at|for)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  if (residual.length >= 2 && residual.length <= 32) {
    return residual;
  }

  return null;
}

async function fetchWeatherForCityOrCurrent(cityQuery) {
  const store = readWeatherCacheStore();
  const normalizedCityKey = cityQuery ? cityQuery.toLowerCase() : null;

  // Offline handling (per-city cache or last known weather)
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    if (normalizedCityKey && store.cities[normalizedCityKey]) {
      const c = store.cities[normalizedCityKey];
      return `You are offline. Last saved weather for ${c.city} (${c.time}): ${c.temp}°C, ${c.condition}.`;
    }
    if (!normalizedCityKey && store.last) {
      const c = store.last;
      return `You are offline. Last saved weather for ${c.city} (${c.time}): ${c.temp}°C, ${c.condition}.`;
    }
    return cityQuery
      ? `You are offline and no weather data is cached for ${cityQuery} yet.`
      : "You are offline and no weather data is cached yet. Connect once to sync weather.";
  }

  try {
    let lat = 23.2599;
    let lon = 77.4126;
    let displayCity = "Bhopal";

    if (cityQuery) {
      // Geocode the requested city via Open-Meteo Geocoding API (free, no key)
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityQuery
        )}&count=1&language=en&format=json`
      );
      if (!geoRes.ok) throw new Error("Geocoding failed");
      const geoData = await geoRes.json();
      const place = geoData?.results?.[0];

      if (!place) {
        return `I couldn't find a city named "${cityQuery}". Please try another city name.`;
      }

      lat = place.latitude;
      lon = place.longitude;
      displayCity = place.country
        ? `${place.name}, ${place.country}`
        : place.name;
    } else if (typeof navigator !== "undefined" && "geolocation" in navigator) {
      try {
        const pos = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 2000,
          })
        );
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
        displayCity = "your current location";
      } catch {
        // Fallback to default city (Bhopal)
      }
    }

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
    );
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();
    const cw = data.current_weather;
    const temp = Math.round(cw.temperature);
    const wind = Math.round(cw.windspeed);
    const condition = getWeatherDescription(cw.weathercode);
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const payload = { temp, wind, condition, city: displayCity, time };
    writeWeatherCacheStore(cityQuery || displayCity, payload);

    return `Current weather in ${displayCity} is ${temp}°C with ${condition.toLowerCase()} and wind speed around ${wind} km/h.`;
  } catch {
    const fallbackCached = normalizedCityKey
      ? store.cities[normalizedCityKey] || store.last
      : store.last;
    if (fallbackCached) {
      return `Live weather is unreachable right now. Last saved weather for ${fallbackCached.city} (${fallbackCached.time}): ${fallbackCached.temp}°C, ${fallbackCached.condition}.`;
    }
    return "Unable to fetch weather right now and no offline cache is available.";
  }
}

function getAndShuffleMindsetQuote(shouldShuffle = true) {
  const pool =
    Array.isArray(fallbackQuotes) && fallbackQuotes.length > 0
      ? fallbackQuotes
      : [
          {
            quote:
              "Discipline is choosing between what you want now and what you want most.",
            author: "Abraham Lincoln",
            category: "Focus",
          },
        ];

  let current = null;
  try {
    const raw = localStorage.getItem(CURRENT_QUOTE_KEY);
    if (raw) current = JSON.parse(raw);
  } catch {
    // Ignore
  }

  if (!shouldShuffle && current?.quote) {
    return current;
  }

  const candidates = current?.quote
    ? pool.filter((q) => q.quote !== current.quote)
    : pool;
  const finalList = candidates.length > 0 ? candidates : pool;
  const picked = finalList[Math.floor(Math.random() * finalList.length)];

  try {
    localStorage.setItem(CURRENT_QUOTE_KEY, JSON.stringify(picked));
    window.dispatchEvent(
      new CustomEvent("apex:shuffle-mindset", { detail: picked })
    );
  } catch {
    // Ignore
  }

  return picked;
}

function detectCategory(lower) {
  if (
    /\b(code|coding|react|js|javascript|python|c\+\+|bug|deploy|github|api|project)\b/i.test(
      lower
    )
  ) {
    return "Coding";
  }
  if (/\b(study|exam|notes|dsa|college|read|book|learn|revision)\b/i.test(lower)) {
    return "Study";
  }
  if (/\b(work|meeting|client|office|email|resume|interview)\b/i.test(lower)) {
    return "Work";
  }
  return "Personal";
}

function detectPriority(lower) {
  if (/\b(high|urgent|important|asap|jaruri|zaroori)\b/i.test(lower)) {
    return "High";
  }
  if (/\b(low|later|baad)\b/i.test(lower)) {
    return "Low";
  }
  return "Medium";
}

function extractTaskTitle(text) {
  const p1 = text.match(
    /^(?:please\s+)?(?:add|create|new|make|put|save)\s+(?:a\s+)?(?:new\s+)?(?:urgent\s+|important\s+|coding\s+|study\s+|work\s+|personal\s+)?(?:task|todo|to-do|to do|reminder)\s*(?:to|for|called|named|about|:)?\s*(.+)$/i
  );
  if (p1?.[1]?.trim()) return p1[1].trim();

  const p2 = text.match(
    /^(?:task|todo|to-do)\s+(?:mein\s+|me\s+)?(?:add|create|daal|dal|likh)\s*(?:karo|kar\s+do|kardo|do|de)?\s*(.+)$/i
  );
  if (p2?.[1]?.trim()) return p2[1].trim();

  const p3 = text.match(
    /^(.+?)\s+(?:ka\s+|ki\s+|ke\s+)?(?:task|todo|to-do)\s+(?:mein\s+|me\s+)?(?:add|create|daal|dal|likh)\s*(?:karo|kar\s+do|kardo|do|de)?$/i
  );
  if (p3?.[1]?.trim()) return p3[1].trim();

  const p4 = text.match(/^remind\s+me\s+to\s+(.+)$/i);
  if (p4?.[1]?.trim()) return p4[1].trim();

  return null;
}

export async function executeLocalCommand(rawText, dashboardCtx) {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  const {
    setActiveTab,
    todos = [],
    setTodos,
    goals = [],
    setGoals,
    habits = [],
    setHabits,
    pomoSeconds = 1500,
    setPomoSeconds,
    isPomoRunning,
    setIsPomoRunning,
    pomoSessions = 0,
    streak = 0,
    totalPoints = 0,
    isDarkMode,
    setIsDarkMode,
  } = dashboardCtx;

  // 1. WEATHER REPORT FOR ANY CITY OR CURRENT LOCATION
  if (
    /\b(weather|mausam|temperature|temp|barish|garmi|sardi)\b/i.test(lower) &&
    !/\b(open|go to|switch to|kholo)\b/i.test(lower)
  ) {
    const requestedCity = extractCityFromWeatherQuery(text);
    const reply = await fetchWeatherForCityOrCurrent(requestedCity);
    return { handled: true, reply };
  }

  // 2. MINDSET / MOTIVATION QUOTE (Read, Shuffle, or Inspire — 100% Offline)
  if (
    /\b(mindset|motivation|motivational|quote|quotes|inspire|inspiration|suvichar)\b/i.test(
      lower
    ) &&
    !/\b(open|go to|switch to|kholo)\b/i.test(lower)
  ) {
    const isCurrentOnly =
      /\b(current|abhi|read|padho)\b/i.test(lower) &&
      !/\b(shuffle|new|next|change|another|badlo)\b/i.test(lower);
    const q = getAndShuffleMindsetQuote(!isCurrentOnly);
    return {
      handled: true,
      reply: `"${q.quote}" — ${q.author}.`,
    };
  }

  // 3. DATE & TIME (Offline)
  if (
    /\b(time|samay|kitne baje|date|tarikh|aaj kaun sa din|today's date)\b/i.test(
      lower
    ) &&
    !/plan|schedule|priorit|timer|pomodoro/i.test(lower)
  ) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const dateStr = now.toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    return {
      handled: true,
      reply: `It is ${timeStr} on ${dateStr}.`,
    };
  }

  // 4. ADD TASK / TODO (Exact TodoView.jsx schema)
  const extractedTitle = extractTaskTitle(text);
  if (extractedTitle && typeof setTodos === "function") {
    const cleanTitle = extractedTitle.replace(/[.!?]+$/, "").trim();
    const newTask = {
      id: Date.now(),
      text: cleanTitle,
      priority: detectPriority(lower),
      category: detectCategory(lower),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTodos((prev) => [newTask, ...(Array.isArray(prev) ? prev : [])]);
    return {
      handled: true,
      reply: `Added "${cleanTitle}" (${newTask.category}, ${newTask.priority}) to your Todo List.`,
    };
  }

  // 5. COMPLETE / CHECK OFF TASK (Offline)
  const completeTaskMatch = text.match(
    /^(?:complete|finish|done|check off|mark)\s+(?:the\s+)?(?:task|todo)?\s*(.+?)(?:\s+as\s+done|\s+completed)?$/i
  );
  if (
    completeTaskMatch &&
    completeTaskMatch[1]?.trim() &&
    typeof setTodos === "function" &&
    !/pomodoro|timer|goal|habit/i.test(lower)
  ) {
    const query = completeTaskMatch[1].trim().toLowerCase();
    const target = todos.find(
      (t) => !t.completed && (t.text || "").toLowerCase().includes(query)
    );
    if (target) {
      setTodos((prev) =>
        (Array.isArray(prev) ? prev : []).map((t) =>
          t.id === target.id ? { ...t, completed: true } : t
        )
      );
      return {
        handled: true,
        reply: `Marked "${target.text}" as completed. Plus 5 points!`,
      };
    }
  }

  // 6. LIST PENDING TASKS (Offline)
  if (
    /\b(my tasks|pending tasks|what are my tasks|show tasks|list tasks|my todos|pending todos|kya task hai|kitne task)\b/i.test(
      lower
    )
  ) {
    const pending = todos.filter((t) => !t.completed);
    if (pending.length === 0) {
      return {
        handled: true,
        reply: "You have no pending tasks right now. Everything is clear!",
      };
    }
    const topItems = pending
      .slice(0, 4)
      .map((t, i) => `${i + 1}. ${t.text}`)
      .join(", ");
    return {
      handled: true,
      reply: `You have ${pending.length} pending task${
        pending.length > 1 ? "s" : ""
      }: ${topItems}.`,
    };
  }

  // 7. ADD DAILY GOAL (Offline)
  const addGoalMatch = text.match(
    /^(?:please\s+)?(?:add|create|new|set)\s+(?:a\s+)?(?:new\s+)?(?:daily\s+)?(?:goal|target)\s*(?:to|for|called|:)?\s*(.+)$/i
  );
  if (addGoalMatch && addGoalMatch[1]?.trim() && typeof setGoals === "function") {
    const goalTitle = addGoalMatch[1].trim().replace(/[.!?]+$/, "");
    setGoals((prev) => [
      { id: Date.now(), title: goalTitle, completed: false },
      ...(Array.isArray(prev) ? prev : []),
    ]);
    return {
      handled: true,
      reply: `Added "${goalTitle}" to Daily Goals.`,
    };
  }

  // 8. LIST GOALS (Offline)
  if (
    /\b(my goals|daily goals|active goals|what are my goals)\b/i.test(lower) &&
    !/\b(open|go to|switch|kholo)\b/i.test(lower)
  ) {
    const active = goals.filter((g) => !g.completed);
    if (active.length === 0) {
      return { handled: true, reply: "All your daily goals are completed!" };
    }
    return {
      handled: true,
      reply: `You have ${active.length} active goals: ${active
        .slice(0, 3)
        .map((g) => g.title)
        .join(", ")}.`,
    };
  }

  // 9. ADD HABIT (Offline)
  const addHabitMatch = text.match(
    /^(?:please\s+)?(?:add|create|new|track)\s+(?:a\s+)?(?:new\s+)?habit\s*(?:to|for|called|:)?\s*(.+)$/i
  );
  if (addHabitMatch && addHabitMatch[1]?.trim() && typeof setHabits === "function") {
    const habitName = addHabitMatch[1].trim().replace(/[.!?]+$/, "");
    setHabits((prev) => [
      {
        id: Date.now(),
        name: habitName,
        category: "General",
        streak: 0,
        history: {},
      },
      ...(Array.isArray(prev) ? prev : []),
    ]);
    return {
      handled: true,
      reply: `Added "${habitName}" to your Habits.`,
    };
  }

  // 10. COMPLETE / LOG HABIT TODAY (Offline)
  const checkHabitMatch = text.match(
    /^(?:complete|check|log|done)\s+(?:my\s+)?habit\s+(.+)$/i
  );
  if (checkHabitMatch && checkHabitMatch[1]?.trim() && typeof setHabits === "function") {
    const q = checkHabitMatch[1].trim().toLowerCase();
    const todayKey = new Date().toISOString().slice(0, 10);
    const target = habits.find((h) => h.name.toLowerCase().includes(q));
    if (target) {
      setHabits((prev) =>
        (Array.isArray(prev) ? prev : []).map((h) =>
          h.id === target.id
            ? {
                ...h,
                streak: h.history?.[todayKey] ? h.streak : (h.streak || 0) + 1,
                history: { ...(h.history || {}), [todayKey]: true },
              }
            : h
        )
      );
      return {
        handled: true,
        reply: `Checked in "${target.name}" for today!`,
      };
    }
  }

  // 11. STREAK & POINTS SUMMARY (Offline)
  if (/\b(streak|my points|score|progress summary|status)\b/i.test(lower)) {
    const pendingCount = todos.filter((t) => !t.completed).length;
    return {
      handled: true,
      reply: `You have ${totalPoints} points, a ${streak}-day habit streak, ${pomoSessions} Pomodoro sessions completed, and ${pendingCount} pending tasks.`,
    };
  }

  // 12. GLOBAL POMODORO TIMER CONTROL (Offline)
  if (
    /\b(start|resume|pause|stop|reset)\s+(?:the\s+)?(pomodoro|timer|focus)\b/i.test(
      lower
    ) ||
    /^(start|pause|stop|reset)\s+timer$/i.test(lower)
  ) {
    if (lower.includes("start") || lower.includes("resume")) {
      if (pomoSeconds <= 0 && typeof setPomoSeconds === "function") {
        setPomoSeconds(25 * 60);
      }
      if (typeof setIsPomoRunning === "function") setIsPomoRunning(true);
      return {
        handled: true,
        reply: "Pomodoro timer started for 25 minutes.",
      };
    }
    if (lower.includes("pause") || lower.includes("stop")) {
      if (typeof setIsPomoRunning === "function") setIsPomoRunning(false);
      const minsLeft = Math.ceil(pomoSeconds / 60);
      return {
        handled: true,
        reply: `Pomodoro timer paused with ${minsLeft} minutes remaining.`,
      };
    }
    if (lower.includes("reset")) {
      if (typeof setIsPomoRunning === "function") setIsPomoRunning(false);
      if (typeof setPomoSeconds === "function") setPomoSeconds(25 * 60);
      return {
        handled: true,
        reply: "Pomodoro timer reset to 25 minutes.",
      };
    }
  }

  if (/\b(timer status|how much time left|pomodoro time)\b/i.test(lower)) {
    const mins = Math.floor(pomoSeconds / 60);
    const secs = pomoSeconds % 60;
    return {
      handled: true,
      reply: `Timer is ${
        isPomoRunning ? "running" : "paused"
      } with ${mins} minutes and ${secs} seconds remaining.`,
    };
  }

  // 13. DARK / LIGHT THEME TOGGLE (Offline)
  if (/\b(dark mode|light mode|switch theme|toggle theme)\b/i.test(lower)) {
    if (typeof setIsDarkMode === "function") {
      const nextDark = lower.includes("dark")
        ? true
        : lower.includes("light")
        ? false
        : !isDarkMode;
      setIsDarkMode(nextDark);
      return {
        handled: true,
        reply: `Switched to ${nextDark ? "dark" : "light"} mode.`,
      };
    }
  }

  // 14. ALL APP SECTIONS NAVIGATION (Exact VIEW_MAP keys + Mindset alias)
  const isNavIntent =
    /\b(open|go to|switch to|show|navigate|kholo|dikhao|chalo)\b/i.test(
      lower
    ) || SECTION_ALIASES.some((s) => s.keywords.includes(lower));

  if (isNavIntent && typeof setActiveTab === "function") {
    for (const section of SECTION_ALIASES) {
      if (
        section.keywords.some((kw) => new RegExp(`\\b${kw}\\b`, "i").test(lower))
      ) {
        setActiveTab(section.tab);
        return {
          handled: true,
          reply: `Opening ${
            section.tab === "Motivation" ? "Mindset" : section.tab
          }.`,
          closeOrb: section.tab !== "Apex AI",
        };
      }
    }
  }

  // Forward all other questions to Gemini API
  return { handled: false };
}