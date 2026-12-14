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
  const { isDarkMode } = useDashboard();

  const [currentQuote, setCurrentQuote] = useState(getInitialQuote);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [quoteKey, setQuoteKey] = useState(0);

  // Sync active quote to localStorage so Apex AI Voice Orb can always read/shuffle it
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
    ? "bg-[#0B0C12]/88 glass-ui border border-white/15 text-white shadow-[0_30px_90px_-15px_rgba(0,0,0,0.92)]"
    : "bg-white/85 glass-ui-light border border-black/10 text-zinc-900 shadow-2xl";

  return (
    <div className="min-h-[calc(100vh-115px)] max-w-3xl mx-auto flex flex-col items-center justify-center px-3 pt-10 md:pt-0 pb-6 animate-fade-in">
      <div
        className={`relative w-full p-7 sm:p-11 rounded-[2rem] ${cardClass} overflow-hidden space-y-8`}
      >
        {/* Top Luminous Cyber Accent Line */}
        <div className="pointer-events-none absolute inset-x-14 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-90" />

        {/* Subtle Inner Ambient Glow Orbs */}
        <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-cyan-500/15 blur-3xl" />

        {/* Top Category Filter Pills & Badge */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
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
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 border-cyan-400/55 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.2)]"
                      : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-fuchsia-500/20 border border-white/15 flex items-center justify-center text-cyan-300 shadow-inner">
            <Quote size={18} />
          </div>
        </div>

        {/* Center Spotlight Quote Typography */}
        <div
          key={quoteKey}
          className="relative z-10 py-4 sm:py-6 space-y-4 text-center sm:text-left animate-fade-in"
        >
          <p className="text-xl sm:text-3xl font-extrabold leading-snug tracking-tight bg-gradient-to-br from-white via-cyan-100 to-indigo-200 bg-clip-text text-transparent select-text">
            &ldquo;{currentQuote.quote}&rdquo;
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
            <span className="w-6 h-[1.5px] rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500" />
            <span className="text-xs sm:text-sm font-mono font-bold tracking-wide text-cyan-300">
              {currentQuote.author}
            </span>
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="relative z-10 flex items-center justify-between gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleNewQuote}
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 active:scale-95 text-xs sm:text-sm font-bold text-white flex items-center gap-2 transition-all cursor-pointer shadow-[0_10px_28px_rgba(99,102,241,0.35)]"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Shuffle Mindset</span>
          </button>

          <button
            type="button"
            onClick={handleCopyQuote}
            className="px-4 py-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.12] active:scale-95 border border-white/12 text-xs font-semibold text-zinc-200 flex items-center gap-2 transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={15} className="text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy size={15} className="text-cyan-300" />
                <span>Copy Quote</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Subtle Bottom Zen Hint */}
      <div className="mt-4 flex items-center gap-1.5 text-[11px] font-mono text-zinc-500">
        <Sparkles size={12} className="text-cyan-400/70" />
        <span>Focus your mind • One thought at a time</span>
      </div>
    </div>
  );
}