import { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  ChevronLeft, 
  RefreshCw, 
  Quote, 
  Copy, 
  Check, 
  Sparkles, 
  Bookmark, 
  Heart, 
  Share2, 
  Flame 
} from 'lucide-react';

const initialQuotes = [
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain", category: "Action" },
  { quote: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln", category: "Discipline" },
  { quote: "Focus is a muscle. The more you protect it, the stronger it grows.", author: "James Clear", category: "Focus" },
  { quote: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius", category: "Consistency" },
  { quote: "Simplicity is the prerequisite for reliability.", author: "Edsger W. Dijkstra", category: "Mindset" },
  { quote: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear", category: "Discipline" }
];

const categories = ['All', 'Focus', 'Discipline', 'Action', 'Consistency', 'Mindset'];

export default function MotivationView() {
  const { setActiveTab } = useDashboard();
  const [currentQuote, setCurrentQuote] = useState(initialQuotes[0]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);

  // Manual button click shuffle handler
  const handleManualShuffle = async () => {
    setLoading(true);
    setCopied(false);
    setLiked(false);

    if (!navigator.onLine) {
      const filtered = selectedCategory === 'All' 
        ? initialQuotes 
        : initialQuotes.filter(q => q.category === selectedCategory);
      const randomItem = filtered[Math.floor(Math.random() * filtered.length)] || initialQuotes[0];
      setCurrentQuote(randomItem);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('https://dummyjson.com/quotes/random').catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        setCurrentQuote({
          quote: data.quote,
          author: data.author,
          category: 'Wisdom'
        });
      } else {
        const filtered = selectedCategory === 'All' 
          ? initialQuotes 
          : initialQuotes.filter(q => q.category === selectedCategory);
        const randomItem = filtered[Math.floor(Math.random() * filtered.length)] || initialQuotes[0];
        setCurrentQuote(randomItem);
      }
    } catch {
      // Safe fallback
    } finally {
      setLoading(false);
    }
  };

  // Safe Mount & Category Effect (No synchronous setState in effect body)
  useEffect(() => {
    let isMounted = true;

    async function loadQuote() {
      if (!navigator.onLine) {
        const filtered = selectedCategory === 'All' 
          ? initialQuotes 
          : initialQuotes.filter(q => q.category === selectedCategory);
        const randomItem = filtered[Math.floor(Math.random() * filtered.length)] || initialQuotes[0];
        if (isMounted) setCurrentQuote(randomItem);
        return;
      }

      try {
        const res = await fetch('https://dummyjson.com/quotes/random').catch(() => null);
        if (res && res.ok && isMounted) {
          const data = await res.json();
          setCurrentQuote({
            quote: data.quote,
            author: data.author,
            category: 'Wisdom'
          });
        }
      } catch {
        // Safe fail
      }
    }

    loadQuote();

    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  const handleCopy = () => {
    navigator.clipboard.writeText(`"${currentQuote.quote}" — ${currentQuote.author}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 text-white animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('Home')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-ui hover:bg-white/15 text-xs font-semibold transition cursor-pointer"
        >
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles size={20} className="text-amber-400" /> Daily Mindset & Motivation
        </h2>
        <button
          onClick={handleManualShuffle}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-ui hover:bg-white/15 text-xs font-semibold transition cursor-pointer"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> New Quote
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 border ${
              selectedCategory === cat
                ? 'bg-purple-600 border-purple-400 shadow-lg shadow-purple-600/30'
                : 'glass-ui border-white/10 hover:bg-white/15'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Hero Quote Card */}
      <div className="p-8 md:p-12 rounded-3xl glass-ui shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[300px] border border-white/15">
        <Quote className="absolute right-6 -bottom-6 w-44 h-44 text-white/5 pointer-events-none select-none" />

        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-lg bg-purple-500/20 border border-purple-400/30 text-purple-300 text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5">
            <Flame size={13} className="text-amber-400" /> {currentQuote.category || 'Wisdom'}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLiked(!liked)}
              className={`p-2 rounded-xl glass-ui hover:bg-white/20 transition cursor-pointer ${liked ? 'text-rose-400 bg-rose-500/20' : 'text-gray-300'}`}
              title="Favorite"
            >
              <Heart size={16} className={liked ? 'fill-rose-400' : ''} />
            </button>
            <button
              onClick={handleCopy}
              className="p-2 rounded-xl glass-ui hover:bg-white/20 transition text-gray-300 cursor-pointer"
              title="Copy quote"
            >
              {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
            </button>
          </div>
        </div>

        <div className="my-6">
          <p className="text-xl md:text-2xl lg:text-3xl font-serif font-medium leading-relaxed tracking-wide text-gray-100">
            "{currentQuote.quote}"
          </p>
          <p className="text-sm md:text-base font-bold text-purple-300 mt-4 tracking-wider flex items-center gap-2">
            — {currentQuote.author}
          </p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs">
          <span className="text-gray-400 text-[11px]">
            {copied ? 'Copied to clipboard! 📋' : 'Press "New Quote" for instant inspiration'}
          </span>
          <button
            onClick={handleManualShuffle}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-purple-600/30 text-xs"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Shuffle
          </button>
        </div>
      </div>

      {/* Micro-Principles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-4 rounded-2xl bg-black/25 border border-white/10">
          <h4 className="font-bold text-purple-300 mb-1 flex items-center gap-1.5">
            <Bookmark size={13} /> The 2-Minute Rule
          </h4>
          <p className="text-gray-300 text-[11px] leading-relaxed">
            If an incoming task takes less than two minutes to complete, do it immediately rather than scheduling it.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-black/25 border border-white/10">
          <h4 className="font-bold text-sky-300 mb-1 flex items-center gap-1.5">
            <Sparkles size={13} /> Deep Work Blocks
          </h4>
          <p className="text-gray-300 text-[11px] leading-relaxed">
            Protect 90 minutes of zero-notification focus every morning for your highest-priority objective.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-black/25 border border-white/10">
          <h4 className="font-bold text-emerald-300 mb-1 flex items-center gap-1.5">
            <Share2 size={13} /> Consistency over Intensity
          </h4>
          <p className="text-gray-300 text-[11px] leading-relaxed">
            1% improvement every day results in 37x compounding progress by the end of a single year.
          </p>
        </div>
      </div>
    </div>
  );
}