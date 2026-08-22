import { useState, useRef, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { askApexAIStream } from '../services/aiService';
import { 
  Bot, 
  Send, 
  User, 
  Sparkles, 
  Trash2, 
  Loader2,
  Copy,
  Check
} from 'lucide-react';

export default function AIChatView() {
  const { geminiApiKey, userName } = useDashboard();
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('dash_ai_chat');
      return saved ? JSON.parse(saved) : [
        { id: 1, role: 'model', text: `Hello ${userName || 'there'}! I am Apex AI. Ask me any question, coding problem, math concept, or task advice!` }
      ];
    } catch {
      return [{ id: 1, role: 'model', text: 'Hello! I am Apex AI. Ask me anything!' }];
    }
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('dash_ai_chat', JSON.stringify(messages));
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userPrompt = input.trim();
    const userMsg = { id: Date.now(), role: 'user', text: userPrompt };
    const botMsgId = Date.now() + 1;

    setMessages((prev) => [
      ...prev, 
      userMsg,
      { id: botMsgId, role: 'model', text: '' }
    ]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.slice(-4);

      await askApexAIStream(userPrompt, geminiApiKey, history, (streamedText) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMsgId ? { ...msg, text: streamedText } : msg
          )
        );
      });
    } catch (err) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botMsgId
            ? { ...msg, text: `⚠️ Error: ${err.message || 'Failed to get response.'}` }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleClearChat = () => {
    if (window.confirm('Clear conversation history?')) {
      setMessages([{ id: Date.now(), role: 'model', text: 'Chat cleared. Ask me a new question!' }]);
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] md:h-[calc(100vh-40px)] flex flex-col max-w-4xl mx-auto text-white animate-fade-in">
      {/* Clean Header */}
      <div className="p-4 rounded-3xl glass-ui border border-white/15 mb-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 border border-purple-400/30 text-white shadow-lg shadow-purple-600/30">
            <Bot size={22} />
          </div>
          <div>
            <h2 className="text-base md:text-lg font-bold flex items-center gap-2">
              Apex AI Assistant <Sparkles size={14} className="text-amber-400" />
            </h2>
            <p className="text-[11px] text-gray-400">Ask questions, explain code & solve problems</p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          className="p-2 rounded-xl glass-ui hover:bg-rose-500/20 text-gray-400 hover:text-rose-400 transition cursor-pointer"
          title="Clear Chat"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 p-4 md:p-6 rounded-3xl glass-ui border border-white/15 overflow-y-auto space-y-4">
        {messages.map((m) => {
          if (m.role === 'model' && !m.text && isLoading) return null;
          return (
            <div
              key={m.id}
              className={`flex gap-3 max-w-[85%] ${
                m.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs font-bold ${
                  m.role === 'user'
                    ? 'bg-purple-600 text-white'
                    : 'bg-indigo-600 text-white shadow-md'
                }`}
              >
                {m.role === 'user' ? <User size={14} /> : <Bot size={15} />}
              </div>

              <div className="space-y-1">
                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed border relative group ${
                    m.role === 'user'
                      ? 'bg-purple-600/30 border-purple-400/30 text-white rounded-tr-none'
                      : 'bg-black/40 border-white/10 text-gray-200 rounded-tl-none font-sans'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{m.text}</div>

                  {m.role === 'model' && m.text && (
                    <button
                      onClick={() => handleCopy(m.id, m.text)}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-black/40 opacity-0 group-hover:opacity-100 hover:text-white text-gray-400 transition"
                      title="Copy answer"
                    >
                      {copiedId === m.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && !messages[messages.length - 1]?.text && (
          <div className="flex gap-3 max-w-[85%] mr-auto items-center text-xs text-purple-300">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Loader2 size={16} className="animate-spin" />
            </div>
            <div className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center gap-2">
              <span>Apex AI is responding...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Box */}
      <form onSubmit={handleSend} className="mt-3 flex items-center gap-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything (e.g. 'Explain binary search', 'Fix this bug')..."
          className="flex-1 px-4 py-3 rounded-2xl glass-ui border border-white/15 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 text-xs"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs hover:opacity-90 transition flex items-center gap-1.5 shadow-lg shadow-purple-600/30 disabled:opacity-50 cursor-pointer"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}