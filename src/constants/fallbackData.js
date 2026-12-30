export const fallbackQuotes = [
  {
    id: "q-1",
    quote: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
    category: "Action",
    tag: "Momentum",
  },
  {
    id: "q-2",
    quote:
      "Discipline is choosing between what you want now and what you want most.",
    author: "Abraham Lincoln",
    category: "Discipline",
    tag: "Mindset",
  },
  {
    id: "q-3",
    quote:
      "Focus is a muscle. The more you protect it, the stronger it grows.",
    author: "James Clear",
    category: "Focus",
    tag: "Deep Work",
  },
  {
    id: "q-4",
    quote:
      "It does not matter how slowly you go as long as you do not stop.",
    author: "Confucius",
    category: "Consistency",
    tag: "Persistence",
  },
  {
    id: "q-5",
    quote: "Simplicity is the prerequisite for reliability.",
    author: "Edsger W. Dijkstra",
    category: "Engineering",
    tag: "Systems",
  },
  {
    id: "q-6",
    quote:
      "You do not rise to the level of your goals. You fall to the level of your systems.",
    author: "James Clear",
    category: "Habits",
    tag: "Systems",
  },
  {
    id: "q-7",
    quote: "First, solve the problem. Then, write the code.",
    author: "John Johnson",
    category: "Engineering",
    tag: "Problem Solving",
  },
  {
    id: "q-8",
    quote:
      "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.",
    author: "Stephen King",
    category: "Discipline",
    tag: "Execution",
  },
  {
    id: "q-9",
    quote:
      "What you do every day matters more than what you do once in a while.",
    author: "Gretchen Rubin",
    category: "Habits",
    tag: "Daily Routine",
  },
  {
    id: "q-10",
    quote: "Starve your distractions and feed your focus.",
    author: "Daniel Goleman",
    category: "Focus",
    tag: "Attention",
  },
  {
    id: "q-11",
    quote: "Make it work, make it right, make it fast.",
    author: "Kent Beck",
    category: "Engineering",
    tag: "Craft",
  },
  {
    id: "q-12",
    quote: "Action is the foundational key to all success.",
    author: "Pablo Picasso",
    category: "Action",
    tag: "Execution",
  },
];

export const fallbackWeatherData = {
  temp: 26,
  feelsLike: 27,
  humidity: 64,
  wind: 14,
  pressure: 1014,
  uvIndex: 5,
  visibility: 10,
  condition: "Partly Cloudy",
  code: 2,
  isDay: 1,
  city: "Bhopal",
  country: "India",
  source: "fallback",
  forecast: [
    { day: "Today", high: 27, low: 15, condition: "Partly Cloudy", code: 2 },
    { day: "Mon", high: 28, low: 16, condition: "Clear Sky", code: 0 },
    { day: "Tue", high: 26, low: 15, condition: "Mostly Sunny", code: 1 },
    { day: "Wed", high: 24, low: 14, condition: "Light Breeze", code: 3 },
    { day: "Thu", high: 25, low: 14, condition: "Clear Sky", code: 0 },
  ],
};

export function getFallbackQuoteById(id) {
  return fallbackQuotes.find((q) => q.id === id) || fallbackQuotes[0];
}