import React, { useEffect, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import { fallbackQuotes } from "../constants/fallbackData";
import { Quote, RefreshCw, Copy, Check, Sparkles } from "lucide-react";

const CATEGORIES = ["All", "Focus", "Discipline", "Mindset", "Success"];
const CURRENT_QUOTE_KEY = "apex_current_quote_v1";

function getInitialQuote() {
  try {
    const raw = localStorage.getItem(CURRENT_QUOTE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.quote) return parsed;
    }
  } catch {
    // Ignore storage error
  }
  return (
    fallbackQuotes?.[0] || {
      quote:
        "Discipline is choosing between what you want now and what you want most.",
      author: "Abraham Lincoln",
      category: "Focus",
    }
  );
}

export default function MotivationView() {
  const { isDarkMode = true } = useDashboard();

  const [currentQuote, setCurrentQuote] = useState(getInitialQuote);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [quoteKey, setQuoteKey] = useState(0);

  useEffect(() => {
    const fontId = "apex-onest-font";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Onest:wght@400;500&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  // Sync active quote to localStorage so Apex AI Voice Orb can read/shuffle it
  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_QUOTE_KEY, JSON.stringify(currentQuote));
    } catch {
      // Ignore
    }
  }, [currentQuote]);

  // Listen for voice-triggered shuffle updates from Apex AI
  useEffect(() => {
    const onVoiceShuffle = (e) => {
      if (e?.detail?.quote) {
        setCurrentQuote(e.detail);
        setQuoteKey((k) => k + 1);
      }
    };
    window.addEventListener("apex:shuffle-mindset", onVoiceShuffle);
    return () =>
      window.removeEventListener("apex:shuffle-mindset", onVoiceShuffle);
  }, []);

  const pickFallbackQuote = (categoryFilter = activeCategory) => {
    const safePool = Array.isArray(fallbackQuotes) ? fallbackQuotes : [];
    const pool =
      categoryFilter === "All"
        ? safePool
        : safePool.filter(
            (q) =>
              (q.category || "Focus").toLowerCase() ===
              categoryFilter.toLowerCase()
          );
    const list = pool.length > 0 ? pool : safePool;
    if (list.length === 0) return currentQuote;

    const withoutCurrent = list.filter((q) => q.quote !== currentQuote.quote);
    const finalPool = withoutCurrent.length > 0 ? withoutCurrent : list;
    return finalPool[Math.floor(Math.random() * finalPool.length)];
  };

  const updateQuoteSmoothly = (nextQuote) => {
    setCurrentQuote(nextQuote);
    setQuoteKey((k) => k + 1);
  };

  const handleNewQuote = async () => {
    setLoading(true);

    // Instant shuffle from curated fallback pool when offline or category-filtered
    if (
      (typeof navigator !== "undefined" && !navigator.onLine) ||
      activeCategory !== "All"
    ) {
      updateQuoteSmoothly(pickFallbackQuote(activeCategory));
      setLoading(false);
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);

      const res = await fetch("https://dummyjson.com/quotes/random", {
        signal: controller.signal,
      }).catch(() => null);

      clearTimeout(timeoutId);

      if (res && res.ok) {
        const data = await res.json();
        updateQuoteSmoothly({
          quote: data.quote,
          author: data.author,
          category: "Focus",
        });
      } else {
        updateQuoteSmoothly(pickFallbackQuote("All"));
      }
    } catch {
      updateQuoteSmoothly(pickFallbackQuote("All"));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyQuote = () => {
    navigator.clipboard.writeText(
      `"${currentQuote.quote}" — ${currentQuote.author}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const cardClass = isDarkMode
    ? "bg-white/[0.06] backdrop-blur-2xl border border-white/[0.16] text-[#eef0f6] shadow-[0_28px_80px_rgba(0,0,0,0.6)]"
    : "bg-white/85 backdrop-blur-xl border border-black/10 text-zinc-900 shadow-2xl";

  return (
    <div
      className="min-h-[calc(100vh-115px)] max-w-3xl mx-auto flex flex-col items-center justify-center px-3 pt-10 md:pt-0 pb-6 animate-fade-in"
      style={{ fontFamily: '"Onest", sans-serif' }}
    >
      <div
        className={`relative w-full p-7 sm:p-11 rounded-[2rem] ${cardClass} overflow-hidden space-y-8`}
      >
        {/* Subtle Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-fuchsia-500/[0.12] blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/[0.12] blur-[100px]" />

        {/* Top Category Filter Pills & Quote Icon */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    updateQuoteSmoothly(pickFallbackQuote(cat));
                  }}
                  className={`h-8 px-3.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-white text-[#2f2f33] border-white shadow-sm"
                      : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.14] text-[#b9becf] hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/[0.16] flex items-center justify-center text-[#eef0f6]">
            <Quote size={17} />
          </div>
        </div>

        {/* Center Spotlight Quote Typography */}
        <div
          key={quoteKey}
          className="relative z-10 py-4 sm:py-6 space-y-5 text-center sm:text-left animate-fade-in"
        >
          <p className="text-xl sm:text-3xl font-medium leading-snug tracking-[-0.02em] text-[#eef0f6] select-text">
            &ldquo;{currentQuote.quote}&rdquo;
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-2.5 pt-1">
            <span className="w-6 h-[1px] bg-white/35" />
            <span className="text-xs sm:text-sm font-medium tracking-wide text-[#b9becf]">
              {currentQuote.author}
            </span>
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-white/[0.12]">
          <button
            type="button"
            onClick={handleNewQuote}
            disabled={loading}
            className="h-11 px-6 rounded-full bg-white hover:bg-white/85 disabled:opacity-50 active:scale-95 text-xs sm:text-sm font-medium text-[#2f2f33] flex items-center gap-2 transition-all cursor-pointer shadow-sm"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Shuffle Mindset</span>
          </button>

          <button
            type="button"
            onClick={handleCopyQuote}
            className="h-11 px-5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] active:scale-95 border border-white/[0.16] text-xs sm:text-sm font-medium text-[#eef0f6] flex items-center gap-2 transition-all cursor-pointer backdrop-blur-md"
          >
            {copied ? (
              <>
                <Check size={15} className="text-emerald-300" />
                <span className="text-emerald-200">Copied</span>
              </>
            ) : (
              <>
                <Copy size={15} className="text-[#b9becf]" />
                <span>Copy Quote</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Subtle Bottom Zen Hint */}
      <div className="mt-5 flex items-center gap-1.5 text-xs text-[#b9becf]/75">
        <span>Focus your mind • One thought at a time</span>
      </div>
    </div>
  );
}