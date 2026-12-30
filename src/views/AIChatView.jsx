import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import { getActiveSession, getAuthToken } from "../components/AuthGate";
import { askApexAIStream } from "../services/aiService";
import { playNotificationSound } from "../utils/audio";
import { executeLocalCommand } from "../utils/voiceCommandRouter";
import {
  Send,
  Plus,
  MessageSquare,
  Trash2,
  Pencil,
  Check,
  Search,
  Pin,
  Copy,
  Sparkles,
  Square,
  User,
  ChevronLeft,
  Mic,
  Volume2,
  VolumeX,
  X,
  AudioWaveform,
} from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  ""
);

function FlowLogo({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 9c2.5 0 2.5 4.2 5 4.2S10 9 12 9s2.5 4.2 5 4.2S19.5 9 21.5 9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M2.5 15c2.5 0 2.5 4.2 5 4.2S10 15 12 15s2.5 4.2 5 4.2S19.5 15 21.5 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

function getUserStorageKey() {
  const user = getActiveSession();
  return user?.id
    ? `apex_ai_chat_threads_${user.id}`
    : "apex_ai_chat_threads_v1";
}

function createNewThread() {
  return {
    id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: "New Conversation",
    pinned: false,
    updatedAt: new Date().toISOString(),
    messages: [],
  };
}

function loadCachedThreads() {
  try {
    const raw = localStorage.getItem(getUserStorageKey());
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback
  }
  return [createNewThread()];
}

const STARTER_PROMPTS = [
  "Plan my top 3 priorities for today",
  "Break down my pending tasks into 25m Pomodoro sprints",
  "Give me a clean React + Tailwind glass card pattern",
  "Review my current habit streak & suggest a boost",
];

// Ambient Background Neural Particles
function ChatParticleCanvas({ isStreaming, orbState }) {
  const canvasRef = useRef(null);
  const streamingRef = useRef(isStreaming);
  const orbStateRef = useRef(orbState);

  useEffect(() => {
    streamingRef.current = isStreaming;
  }, [isStreaming]);

  useEffect(() => {
    orbStateRef.current = orbState;
  }, [orbState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animId;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const COLORS = [
      [34, 211, 238], // Cyan
      [99, 102, 241], // Indigo
      [217, 70, 239], // Fuchsia
    ];

    const PARTICLE_COUNT = 42;
    const particles = Array.from({ length: PARTICLE_COUNT }, () => {
      const col = COLORS[Math.floor(Math.random() * COLORS.length)];
      return {
        x: Math.random() * (width || 800),
        y: Math.random() * (height || 600),
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.7 + 0.9,
        color: col,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const render = (time) => {
      const t = time * 0.001;
      const isActive =
        streamingRef.current ||
        (orbStateRef.current && orbStateRef.current !== "idle");
      const activeBoost = isActive ? 1.85 : 1;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx * activeBoost;
        p.y += p.vy * activeBoost;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.hypot(dx, dy);
          const maxDist = isActive ? 135 : 105;

          if (dist < maxDist) {
            const lineAlpha = (1 - dist / maxDist) * (isActive ? 0.2 : 0.1);
            ctx.strokeStyle = `rgba(34, 211, 238, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        const pulse = 0.45 + Math.sin(t * 2.5 + p.phase) * 0.25;
        const alpha = Math.min(0.85, pulse * (isActive ? 1.3 : 0.8));

        ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-0 opacity-75"
    />
  );
}

// 3D Interactive Particle Ball Orb for Voice Mode
function ParticleBallOrb({ voiceState, onClick }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(voiceState);

  useEffect(() => {
    stateRef.current = voiceState;
  }, [voiceState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const size = 270;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const baseRadius = 86;

    const TOTAL = 320;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const spherePoints = Array.from({ length: TOTAL }, (_, i) => {
      const y = 1 - (i / (TOTAL - 1)) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        ox: Math.cos(theta) * rSlice,
        oy: y,
        oz: Math.sin(theta) * rSlice,
        seed: i * 0.17,
      };
    });

    let animId;
    let rotY = 0;
    let rotX = 0.25;

    const render = (time) => {
      const t = time * 0.001;
      const mode = stateRef.current;

      let speed = 0.006;
      let waveAmp = 3.5;
      let waveFreq = 3.2;
      let primaryColor = [34, 211, 238];
      let secondaryColor = [217, 70, 239];
      let glowColor = "rgba(34, 211, 238, 0.24)";

      if (mode === "listening") {
        speed = 0.015;
        waveAmp = 11.5;
        waveFreq = 6.5;
        primaryColor = [34, 211, 238];
        secondaryColor = [56, 189, 248];
        glowColor = "rgba(34, 211, 238, 0.42)";
      } else if (mode === "thinking") {
        speed = 0.032;
        waveAmp = 8.5;
        waveFreq = 8.0;
        primaryColor = [168, 85, 247];
        secondaryColor = [236, 72, 153];
        glowColor = "rgba(192, 132, 252, 0.4)";
      } else if (mode === "speaking") {
        speed = 0.018;
        waveAmp = 14.0;
        waveFreq = 7.5;
        primaryColor = [52, 211, 153];
        secondaryColor = [34, 211, 238];
        glowColor = "rgba(52, 211, 153, 0.44)";
      }

      rotY += speed;
      rotX = Math.sin(t * 0.6) * 0.28;

      ctx.clearRect(0, 0, size, size);

      const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseRadius + 36);
      aura.addColorStop(0, glowColor);
      aura.addColorStop(0.65, "rgba(99, 102, 241, 0.10)");
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius + 36, 0, Math.PI * 2);
      ctx.fill();

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected = spherePoints.map((pt) => {
        const wave =
          Math.sin(t * waveFreq + pt.seed * 3.1 + pt.oy * 4) * waveAmp;
        const r = baseRadius + wave;

        const x0 = pt.ox * r;
        const y0 = pt.oy * r;
        const z0 = pt.oz * r;

        const x1 = x0 * cosY - z0 * sinY;
        const z1 = z0 * cosY + x0 * sinY;

        const y2 = y0 * cosX - z1 * sinX;
        const z2 = z1 * cosX + y0 * sinX;

        const fov = 310;
        const scale = fov / (fov + z2);
        return {
          x: cx + x1 * scale,
          y: cy + y2 * scale,
          z: z2,
          scale,
          mix: (pt.oy + 1) * 0.5,
        };
      });

      projected.sort((a, b) => b.z - a.z);

      for (let i = 0; i < projected.length; i += 3) {
        const p1 = projected[i];
        if (p1.z > 15) continue;
        for (let j = i + 1; j < Math.min(i + 10, projected.length); j++) {
          const p2 = projected[j];
          if (p2.z > 15) continue;
          const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
          if (d < 26) {
            ctx.strokeStyle = `rgba(${primaryColor[0]}, ${primaryColor[1]}, ${primaryColor[2]}, ${
              (1 - d / 26) * 0.22
            })`;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const depthNorm = Math.min(
          1,
          Math.max(0.15, (baseRadius - p.z) / (baseRadius * 2))
        );

        const rCol = Math.round(
          primaryColor[0] * (1 - p.mix) + secondaryColor[0] * p.mix
        );
        const gCol = Math.round(
          primaryColor[1] * (1 - p.mix) + secondaryColor[1] * p.mix
        );
        const bCol = Math.round(
          primaryColor[2] * (1 - p.mix) + secondaryColor[2] * p.mix
        );

        const dotRadius = Math.max(
          1.0,
          p.scale * 2.15 * (0.65 + depthNorm * 0.55)
        );
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${
          0.22 + depthNorm * 0.78
        })`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  const statusMeta = {
    idle: { label: "Tap Particle Ball to Resume", color: "text-[#b9becf]" },
    listening: { label: "Listening...", color: "text-cyan-200 animate-pulse" },
    thinking: { label: "Thinking...", color: "text-fuchsia-200 animate-pulse" },
    speaking: {
      label: "Speaking... (Tap to Interrupt)",
      color: "text-emerald-200 animate-pulse",
    },
  }[voiceState];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Interactive Particle Ball Voice Orb"
      className="group relative flex flex-col items-center justify-center cursor-pointer focus:outline-none transition-transform duration-300 active:scale-95"
    >
      <div className="relative w-[270px] h-[270px] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          className="w-[270px] h-[270px] pointer-events-none"
        />
      </div>

      <span
        className={`mt-1 text-xs font-medium uppercase tracking-[0.14em] ${statusMeta.color}`}
      >
        {statusMeta.label}
      </span>
    </button>
  );
}

function FormattedMessage({ content }) {
  const [copiedIdx, setCopiedIdx] = useState(null);

  if (!content) return null;

  const segments = content.split(/(```[\s\S]*?```)/g);

  const handleCopyCode = (codeText, idx) => {
    navigator.clipboard.writeText(codeText);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1600);
  };

  return (
    <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed break-words select-text">
      {segments.map((part, idx) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.slice(3, -3);
          const firstLineBreak = inner.indexOf("\n");
          const lang =
            firstLineBreak > -1 ? inner.slice(0, firstLineBreak).trim() : "code";
          const code =
            firstLineBreak > -1 ? inner.slice(firstLineBreak + 1) : inner;

          return (
            <div
              key={idx}
              className="rounded-2xl bg-[#04050c]/90 border border-white/[0.14] overflow-hidden my-2"
            >
              <div className="px-3.5 py-1.5 bg-white/[0.05] border-b border-white/[0.1] flex items-center justify-between text-[11px] font-medium text-[#b9becf]">
                <span className="uppercase tracking-wider text-cyan-200">
                  {lang || "code"}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(code, idx)}
                  className="inline-flex items-center gap-1 hover:text-white transition cursor-pointer"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check size={12} className="text-emerald-300" />
                      <span className="text-emerald-200">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 overflow-x-auto text-xs text-[#eef0f6] leading-relaxed">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        return (
          <div key={idx} className="space-y-1.5 whitespace-pre-wrap">
            {part
              .trim()
              .split("\n")
              .map((line, lineIdx) => {
                if (!line.trim()) return null;
                const boldParts = line.split(/(\*\*.*?\*\*)/g);
                return (
                  <p key={lineIdx} className="text-[#eef0f6]">
                    {boldParts.map((chunk, cIdx) =>
                      chunk.startsWith("**") && chunk.endsWith("**") ? (
                        <strong
                          key={cIdx}
                          className="font-medium text-white"
                        >
                          {chunk.slice(2, -2)}
                        </strong>
                      ) : (
                        <span key={cIdx}>{chunk}</span>
                      )
                    )}
                  </p>
                );
              })}
          </div>
        );
      })}
    </div>
  );
}

export default function AIChatView() {
  const dashboardCtx = useDashboard();
  const {
    setActiveTab,
    userName,
    userGender: ctxGender,
    todos = [],
    goals = [],
    habits = [],
    streak = 0,
    soundEnabled,
  } = dashboardCtx;

  const [threads, setThreads] = useState(loadCachedThreads);
  const [activeThreadId, setActiveThreadId] = useState(() => {
    const initial = loadCachedThreads();
    return initial[0]?.id;
  });

  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [searchHistory, setSearchHistory] = useState("");
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );

  const [editingId, setEditingId] = useState(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [copiedMsgId, setCopiedMsgId] = useState(null);

  const [isVoiceOrbOpen, setIsVoiceOrbOpen] = useState(false);
  const [voiceState, setVoiceState] = useState("idle");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [lastAiVoiceReply, setLastAiVoiceReply] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [isTtsMuted, setIsTtsMuted] = useState(false);

  const chatFeedRef = useRef(null);
  const abortControllerRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const voiceModeActiveRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const isTtsMutedRef = useRef(isTtsMuted);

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

  const syncThreadToCloud = useCallback(async (thread) => {
    const token = getAuthToken();
    if (!token || !thread?.id) return;
    if (!thread.messages || thread.messages.length === 0) return;

    try {
      await fetch(`${API_BASE}/chats/${encodeURIComponent(thread.id)}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: thread.title,
          pinned: Boolean(thread.pinned),
          messages: thread.messages,
        }),
      });
    } catch {
      // Offline fallback
    }
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/chats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;

        if (Array.isArray(data.threads) && data.threads.length > 0) {
          setThreads((prev) => {
            const blankTop = prev.find(
              (t) =>
                t.messages.length === 0 &&
                !data.threads.some((d) => d.id === t.id)
            );
            return blankTop ? [blankTop, ...data.threads] : data.threads;
          });
          setActiveThreadId((curr) =>
            data.threads.some((t) => t.id === curr) ? curr : data.threads[0].id
          );
        }
      } catch {
        // Offline fallback
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  useEffect(() => {
    voiceModeActiveRef.current = isVoiceOrbOpen;
  }, [isVoiceOrbOpen]);

  useEffect(() => {
    isTtsMutedRef.current = isTtsMuted;
  }, [isTtsMuted]);

  const swipeStartRef = useRef({ x: 0, y: 0, active: false });

  const handleSwipeStart = (clientX, clientY, target) => {
    if (isVoiceOrbOpen) return;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.closest("pre"))
    ) {
      swipeStartRef.current = { x: 0, y: 0, active: false };
      return;
    }
    swipeStartRef.current = { x: clientX, y: clientY, active: true };
  };

  const handleSwipeEnd = (clientX, clientY) => {
    const { x, y, active } = swipeStartRef.current;
    swipeStartRef.current.active = false;
    if (!active || isVoiceOrbOpen) return;

    const deltaX = clientX - x;
    const deltaY = clientY - y;

    if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      if (deltaX < 0) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    }
  };

  const safeThreads = useMemo(
    () =>
      Array.isArray(threads) && threads.length > 0
        ? threads
        : [createNewThread()],
    [threads]
  );

  const activeThread = useMemo(
    () => safeThreads.find((t) => t.id === activeThreadId) || safeThreads[0],
    [safeThreads, activeThreadId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(getUserStorageKey(), JSON.stringify(safeThreads));
    } catch {
      // Ignore quota errors
    }
  }, [safeThreads]);

  useEffect(() => {
    const container = chatFeedRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [activeThread?.messages, isStreaming]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const groupedThreads = useMemo(() => {
    const q = searchHistory.trim().toLowerCase();
    const filtered = safeThreads.filter((t) => {
      if (!q) return true;
      const titleMatch = t.title.toLowerCase().includes(q);
      const msgMatch = t.messages?.some((m) =>
        m.content.toLowerCase().includes(q)
      );
      return titleMatch || msgMatch;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    const todayStr = new Date().toDateString();
    const pinned = [];
    const today = [];
    const previous = [];

    sorted.forEach((t) => {
      if (t.pinned) {
        pinned.push(t);
      } else if (new Date(t.updatedAt).toDateString() === todayStr) {
        today.push(t);
      } else {
        previous.push(t);
      }
    });

    return { pinned, today, previous };
  }, [safeThreads, searchHistory]);

  const scheduleAutoListen = (delay = 250) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      if (voiceModeActiveRef.current) {
        startVoiceListening();
      }
    }, delay);
  };

  const stopAllVoiceActivity = () => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState("idle");
    setLiveTranscript("");
  };

  const getLoggedInGender = () => {
    if (ctxGender) {
      return String(ctxGender).toLowerCase() === "female" ? "female" : "male";
    }
    try {
      const raw = localStorage.getItem("dash_userGender");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (String(parsed).toLowerCase() === "female") return "female";
        if (String(parsed).toLowerCase() === "male") return "male";
      }
    } catch {
      // Fallback
    }
    return "male";
  };

  const pickGenderedHumanVoice = (text, gender) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const isHindiOrHinglish =
      /[\u0900-\u097F]/.test(text) ||
      /\b(hai|hain|karo|batao|aaj|kal|kya|nahi|acha|theek|mausam|kaam)\b/i.test(
        text
      );

    const femalePatterns = isHindiOrHinglish
      ? [
          /Microsoft Swara/i,
          /Google हिन्दी/i,
          /Microsoft Neerja/i,
          /hi-IN/i,
          /en-IN/i,
        ]
      : [
          /Microsoft Neerja/i,
          /Google UK English Female/i,
          /Microsoft Aria/i,
          /Microsoft Jenny/i,
          /Samantha/i,
          /Zira/i,
          /Female/i,
        ];

    const malePatterns = isHindiOrHinglish
      ? [
          /Microsoft Madhur/i,
          /Microsoft Prabhat/i,
          /Rishi/i,
          /Microsoft Ravi/i,
          /Google UK English Male/i,
          /Male/i,
        ]
      : [
          /Microsoft Prabhat/i,
          /Rishi/i,
          /Google UK English Male/i,
          /Microsoft Guy/i,
          /Microsoft David/i,
          /Daniel/i,
          /Alex/i,
          /Male/i,
        ];

    const patterns = gender === "female" ? femalePatterns : malePatterns;

    for (const pattern of patterns) {
      const match = voices.find((v) => pattern.test(v.name));
      if (match) return match;
    }

    return (
      voices.find((v) => /en-IN|hi-IN/i.test(v.lang)) ||
      voices.find((v) => v.default) ||
      voices[0]
    );
  };

  const speakResponse = (rawText) => {
    if (!voiceModeActiveRef.current) return;

    if (
      isTtsMutedRef.current ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      scheduleAutoListen(300);
      return;
    }

    const cleanSpeech = rawText
      .replace(/```[\s\S]*?```/g, " Code block is ready in chat. ")
      .replace(/[*#_`~>-]/g, "")
      .replace(/°C/g, " degrees Celsius")
      .replace(/km\/h/g, " kilometers per hour")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleanSpeech) {
      scheduleAutoListen(300);
      return;
    }

    window.speechSynthesis.cancel();

    const gender = getLoggedInGender();
    const selectedVoice = pickGenderedHumanVoice(cleanSpeech, gender);

    const sentences = cleanSpeech
      .match(/[^.!?]+[.!?]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) || [cleanSpeech];

    let currentIndex = 0;

    const speakNextSentence = () => {
      if (!voiceModeActiveRef.current || isTtsMutedRef.current) return;

      if (currentIndex >= sentences.length) {
        scheduleAutoListen(240);
        return;
      }

      const sentence = sentences[currentIndex];
      currentIndex += 1;

      const utterance = new SpeechSynthesisUtterance(sentence);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
      }

      utterance.rate = 0.99;
      utterance.pitch = gender === "female" ? 1.05 : 0.94;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        if (voiceModeActiveRef.current) setVoiceState("speaking");
      };

      utterance.onend = () => {
        if (!voiceModeActiveRef.current) return;
        setTimeout(speakNextSentence, 130);
      };

      utterance.onerror = () => {
        if (voiceModeActiveRef.current) {
          scheduleAutoListen(280);
        }
      };

      setVoiceState("speaking");
      window.speechSynthesis.speak(utterance);
    };

    speakNextSentence();
  };

  const startVoiceListening = () => {
    if (!voiceModeActiveRef.current) return;
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }

    setVoiceError("");
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setVoiceError(
        "Voice recognition is not supported in this browser. Try Chrome or Edge."
      );
      setVoiceState("idle");
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognitionRef.current = recognition;

    let finalSpoken = "";
    let hadFatalError = false;

    recognition.onstart = () => {
      if (voiceModeActiveRef.current) {
        setVoiceState("listening");
        setLiveTranscript("");
      }
    };

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalSpoken += piece;
        } else {
          interim += piece;
        }
      }
      setLiveTranscript((finalSpoken || interim).trim());
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted") {
        hadFatalError = true;
        return;
      }
      if (event.error === "no-speech") {
        return;
      }
      hadFatalError = true;
      setVoiceError(`Mic error: ${event.error}`);
      setVoiceState("idle");
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      if (!voiceModeActiveRef.current || hadFatalError) return;

      const spokenText = finalSpoken.trim();
      if (spokenText) {
        setLiveTranscript(spokenText);
        handleSendMessage(spokenText, { fromVoice: true });
      } else {
        scheduleAutoListen(200);
      }
    };

    try {
      recognition.start();
    } catch {
      setVoiceState("idle");
    }
  };

  const handleOrbTap = () => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }

    if (voiceState === "listening") {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
        recognitionRef.current = null;
      }
      setVoiceState("idle");
      return;
    }

    if (voiceState === "speaking") {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      startVoiceListening();
      return;
    }

    if (voiceState === "thinking" || isStreaming) {
      stopGeneration();
      startVoiceListening();
      return;
    }

    startVoiceListening();
  };

  const openVoiceOrbMode = () => {
    voiceModeActiveRef.current = true;
    setIsVoiceOrbOpen(true);
    setVoiceError("");
    setLiveTranscript("");
    setLastAiVoiceReply("");
    setTimeout(() => {
      startVoiceListening();
    }, 180);
  };

  const closeVoiceOrbMode = () => {
    voiceModeActiveRef.current = false;
    stopAllVoiceActivity();
    setIsVoiceOrbOpen(false);
  };

  const handleNewChat = () => {
    if (isStreaming && abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
    }
    const fresh = createNewThread();
    setThreads((prev) => [fresh, ...prev]);
    setActiveThreadId(fresh.id);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleSelectThread = (id) => {
    if (isStreaming && abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
    }
    setActiveThreadId(id);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleDeleteThread = (targetId, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (targetId === activeThread?.id && abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }

    if (editingId === targetId) {
      setEditingId(null);
    }

    const token = getAuthToken();
    if (token) {
      fetch(`${API_BASE}/chats/${encodeURIComponent(targetId)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }

    setThreads((prev) => {
      const currentList = Array.isArray(prev) ? prev : [];
      const remaining = currentList.filter((t) => t.id !== targetId);

      if (remaining.length === 0) {
        const fresh = createNewThread();
        setActiveThreadId(fresh.id);
        localStorage.setItem(getUserStorageKey(), JSON.stringify([fresh]));
        return [fresh];
      }

      if (targetId === activeThread?.id || targetId === activeThreadId) {
        setActiveThreadId(remaining[0].id);
      }

      localStorage.setItem(getUserStorageKey(), JSON.stringify(remaining));
      return remaining;
    });
  };

  const handleClearAllHistory = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      setTimeout(() => setConfirmClearAll(false), 3000);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }

    const token = getAuthToken();
    if (token) {
      fetch(`${API_BASE}/chats`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }

    const fresh = createNewThread();
    setThreads([fresh]);
    setActiveThreadId(fresh.id);
    setConfirmClearAll(false);
    localStorage.setItem(getUserStorageKey(), JSON.stringify([fresh]));
  };

  const handleTogglePin = (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, pinned: !t.pinned };
        syncThreadToCloud(updated);
        return updated;
      })
    );
  };

  const startRename = (thread, e) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingId(thread.id);
    setRenameDraft(thread.title);
  };

  const saveRename = (id) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const updated = { ...t, title: trimmed };
          syncThreadToCloud(updated);
          return updated;
        })
      );
    }
    setEditingId(null);
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    if (voiceModeActiveRef.current) setVoiceState("idle");

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== activeThread?.id) return t;
        const msgs = Array.isArray(t.messages) ? t.messages : [];
        if (msgs.length === 0) return t;

        const last = msgs[msgs.length - 1];
        if (last.role === "assistant") {
          const updatedLast = last.content?.trim()
            ? { ...last, stopped: true }
            : { ...last, content: "_Generation stopped._", stopped: true };
          const updatedThread = {
            ...t,
            messages: [...msgs.slice(0, -1), updatedLast],
          };
          syncThreadToCloud(updatedThread);
          return updatedThread;
        }
        return t;
      })
    );
  };

  const handleSendMessage = async (promptOverride, options = {}) => {
    const { fromVoice = false } = options;
    const text = (promptOverride ?? input).trim();
    if (!text || isStreaming || !activeThread) return;

    const targetThreadId = activeThread.id;
    const userMsg = {
      id: `msg_${Date.now()}_u`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    const aiMsgId = `msg_${Date.now()}_a`;
    const placeholderAiMsg = {
      id: aiMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
    };

    const existingMessages = activeThread.messages || [];
    const autoTitle =
      existingMessages.length === 0
        ? text.length > 34
          ? `${text.slice(0, 34)}...`
          : text
        : activeThread.title;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetThreadId
          ? {
              ...t,
              title: autoTitle,
              updatedAt: new Date().toISOString(),
              messages: [...existingMessages, userMsg, placeholderAiMsg],
            }
          : t
      )
    );

    if (!promptOverride) setInput("");
    setIsStreaming(true);
    if (fromVoice) {
      setVoiceState("thinking");
      setLastAiVoiceReply("");
    }
    if (soundEnabled && !fromVoice) playNotificationSound("start");

    const localResult = await executeLocalCommand(text, dashboardCtx);
    if (localResult.handled) {
      const replyText = localResult.reply || "Done.";
      const completedMessages = [
        ...existingMessages,
        userMsg,
        { ...placeholderAiMsg, content: replyText },
      ];
      const updatedThread = {
        ...activeThread,
        id: targetThreadId,
        title: autoTitle,
        updatedAt: new Date().toISOString(),
        messages: completedMessages,
      };

      setThreads((prev) =>
        prev.map((t) => (t.id === targetThreadId ? updatedThread : t))
      );
      syncThreadToCloud(updatedThread);
      setIsStreaming(false);

      if (fromVoice) {
        setLastAiVoiceReply(replyText);
        if (localResult.closeOrb) {
          speakResponse(replyText);
          setTimeout(() => closeVoiceOrbMode(), 1400);
        } else {
          speakResponse(replyText);
        }
      } else if (soundEnabled) {
        playNotificationSound("check");
      }
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const offlineMsg =
        "You're offline right now. I can still add tasks, check your streak, open sections, shuffle mindset, or read cached weather—connect to the internet for full AI answers.";
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                updatedAt: new Date().toISOString(),
                messages: t.messages.map((m) =>
                  m.id === aiMsgId ? { ...m, content: offlineMsg } : m
                ),
              }
            : t
        )
      );
      setIsStreaming(false);
      if (fromVoice) {
        setLastAiVoiceReply(offlineMsg);
        speakResponse(offlineMsg);
      }
      return;
    }

    const pendingTasks = todos
      .filter((t) => !t.completed)
      .slice(0, 5)
      .map((t) => t.text)
      .join("; ");
    const activeGoals = goals
      .filter((g) => !g.completed)
      .slice(0, 3)
      .map((g) => g.title)
      .join("; ");

    const workspaceContext = [
      `User: ${userName || "Sumit"}`,
      `Habit Streak: ${streak} days (${habits.length} tracked habits)`,
      pendingTasks ? `Pending Tasks: ${pendingTasks}` : "Pending Tasks: None",
      activeGoals ? `Active Goals: ${activeGoals}` : "Active Goals: None",
    ]
      .filter(Boolean)
      .join(" | ");

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const finalReply = await askApexAIStream(
        text,
        existingMessages.slice(-6),
        (partialText) => {
          if (controller.signal.aborted) return;
          if (fromVoice) setLastAiVoiceReply(partialText);
          setThreads((prev) =>
            prev.map((t) =>
              t.id === targetThreadId
                ? {
                    ...t,
                    messages: t.messages.map((m) =>
                      m.id === aiMsgId ? { ...m, content: partialText } : m
                    ),
                  }
                : t
            )
          );
        },
        { signal: controller.signal, workspaceContext, isVoice: fromVoice }
      );

      if (!controller.signal.aborted) {
        const resolvedReply = finalReply || "";
        if (fromVoice) {
          setLastAiVoiceReply(resolvedReply);
          speakResponse(resolvedReply);
        } else if (soundEnabled) {
          playNotificationSound("check");
        }

        const completedMessages = [
          ...existingMessages,
          userMsg,
          { ...placeholderAiMsg, content: resolvedReply },
        ];
        const updatedThread = {
          ...activeThread,
          id: targetThreadId,
          title: autoTitle,
          updatedAt: new Date().toISOString(),
          messages: completedMessages,
        };

        setThreads((prev) =>
          prev.map((t) => (t.id === targetThreadId ? updatedThread : t))
        );
        syncThreadToCloud(updatedThread);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        const errText =
          err.message || "Unable to reach Apex AI server right now.";
        if (fromVoice) {
          setVoiceError(errText);
          setVoiceState("idle");
        }
        setThreads((prev) =>
          prev.map((t) =>
            t.id === targetThreadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === aiMsgId
                      ? {
                          ...m,
                          content: `⚠️ ${errText}`,
                          isError: true,
                        }
                      : m
                  ),
                }
              : t
          )
        );
      }
    } finally {
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const renderThreadRow = (thread) => {
    const isActive = thread.id === activeThread?.id;
    const isEditing = editingId === thread.id;

    return (
      <div
        key={thread.id}
        className={`group px-3 py-2 rounded-2xl border flex items-center justify-between gap-1.5 transition-all ${
          isActive
            ? "bg-white text-[#2f2f33] border-white shadow-sm"
            : "bg-transparent border-transparent hover:bg-white/[0.08] text-[#b9becf] hover:text-[#eef0f6]"
        }`}
      >
        <button
          type="button"
          onClick={() => !isEditing && handleSelectThread(thread.id)}
          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer focus:outline-none"
        >
          <MessageSquare
            size={14}
            className={
              isActive ? "text-[#2f2f33] shrink-0" : "text-[#b9becf]/70 shrink-0"
            }
          />

          {isEditing ? (
            <input
              type="text"
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveRename(thread.id);
                if (e.key === "Escape") setEditingId(null);
              }}
              autoFocus
              className="w-full px-2 py-0.5 rounded-lg bg-[#04050c]/85 border border-white/25 text-xs text-white focus:outline-none"
            />
          ) : (
            <span className="text-xs font-medium truncate">{thread.title}</span>
          )}
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          {isEditing ? (
            <button
              type="button"
              onClick={() => saveRename(thread.id)}
              className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/20 cursor-pointer"
              title="Save name"
            >
              <Check size={13} />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={(e) => handleTogglePin(thread.id, e)}
                title={thread.pinned ? "Unpin chat" : "Pin chat"}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  isActive
                    ? "hover:bg-black/10 text-[#2f2f33]"
                    : thread.pinned
                    ? "text-amber-300 hover:bg-white/10"
                    : "text-[#b9becf]/70 hover:text-white hover:bg-white/10"
                }`}
              >
                <Pin size={12} />
              </button>
              <button
                type="button"
                onClick={(e) => startRename(thread, e)}
                title="Rename chat"
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  isActive
                    ? "hover:bg-black/10 text-[#2f2f33]"
                    : "text-[#b9becf]/70 hover:text-white hover:bg-white/10"
                }`}
              >
                <Pencil size={12} />
              </button>
              <button
                type="button"
                onClick={(e) => handleDeleteThread(thread.id, e)}
                title="Delete conversation"
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  isActive
                    ? "hover:bg-rose-500/20 text-rose-700"
                    : "text-[#b9becf]/70 hover:text-rose-300 hover:bg-rose-500/15"
                }`}
              >
                <Trash2 size={13} />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      onTouchStart={(e) => {
        const touch = e.touches[0];
        if (touch) handleSwipeStart(touch.clientX, touch.clientY, e.target);
      }}
      onTouchEnd={(e) => {
        const touch = e.changedTouches[0];
        if (touch) handleSwipeEnd(touch.clientX, touch.clientY);
      }}
      onMouseDown={(e) => {
        if (e.button === 0) handleSwipeStart(e.clientX, e.clientY, e.target);
      }}
      onMouseUp={(e) => {
        if (e.button === 0) handleSwipeEnd(e.clientX, e.clientY);
      }}
      style={{ fontFamily: '"Onest", sans-serif' }}
      className="h-full max-w-6xl mx-auto flex rounded-3xl bg-white/[0.06] backdrop-blur-2xl border border-white/[0.16] text-[#eef0f6] shadow-[0_28px_80px_rgba(0,0,0,0.65)] overflow-hidden relative animate-fade-in"
    >
      {!isSidebarOpen && !isVoiceOrbOpen && (
        <div
          title="Swipe right to open conversation history"
          className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-1 h-12 rounded-full bg-white/35"
        />
      )}

      {isSidebarOpen && (
        <aside className="fixed md:static inset-y-0 left-0 z-30 w-72 shrink-0 bg-[#04050c]/92 md:bg-[#04050c]/65 backdrop-blur-2xl border-r border-white/[0.12] flex flex-col p-3.5 transition-all">
          <div className="mb-3">
            <button
              type="button"
              onClick={handleNewChat}
              className="h-10 w-full px-4 rounded-full bg-white hover:bg-white/85 text-xs font-medium text-[#2f2f33] flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
            >
              <Plus size={15} />
              <span>New Chat</span>
            </button>
          </div>

          <div className="relative mb-3">
            <Search
              size={13}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b9becf]"
            />
            <input
              type="text"
              value={searchHistory}
              onChange={(e) => setSearchHistory(e.target.value)}
              placeholder="Search chat history..."
              className="w-full h-9 pl-9 pr-4 rounded-full bg-white/[0.06] border border-white/[0.14] focus:border-white/40 text-xs text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-0.5 scrollbar-none">
            {groupedThreads.pinned.length > 0 && (
              <div className="space-y-1">
                <div className="px-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-amber-300/85">
                  Pinned
                </div>
                {groupedThreads.pinned.map(renderThreadRow)}
              </div>
            )}

            {groupedThreads.today.length > 0 && (
              <div className="space-y-1">
                <div className="px-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#b9becf]/70">
                  Today
                </div>
                {groupedThreads.today.map(renderThreadRow)}
              </div>
            )}

            {groupedThreads.previous.length > 0 && (
              <div className="space-y-1">
                <div className="px-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#b9becf]/70">
                  Previous
                </div>
                {groupedThreads.previous.map(renderThreadRow)}
              </div>
            )}

            {groupedThreads.pinned.length === 0 &&
              groupedThreads.today.length === 0 &&
              groupedThreads.previous.length === 0 && (
                <div className="text-center text-xs text-[#b9becf]/70 py-8">
                  No matching conversations
                </div>
              )}
          </div>

          <div className="pt-3 mt-2 border-t border-white/[0.12] space-y-2">
            <button
              type="button"
              onClick={handleClearAllHistory}
              className={`h-9 w-full px-3 rounded-full border text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
                confirmClearAll
                  ? "bg-rose-500/25 border-rose-400/50 text-rose-200 animate-pulse"
                  : "bg-white/[0.06] hover:bg-rose-500/15 border-white/[0.14] hover:border-rose-400/35 text-[#b9becf] hover:text-rose-200"
              }`}
            >
              <Trash2 size={12} />
              <span>
                {confirmClearAll ? "Click again to confirm" : "Clear All History"}
              </span>
            </button>

            <p className="text-center text-[10px] text-[#b9becf]/65">
              Swipe left to hide • Swipe right to show
            </p>
          </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0 min-h-0 relative overflow-hidden">
        <ChatParticleCanvas isStreaming={isStreaming} orbState={voiceState} />

        <div className="relative z-10 px-4 py-3 border-b border-white/[0.12] flex items-center justify-between gap-2 bg-[#04050c]/65 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab("Home")}
              title="Back to Home"
              className="hidden sm:inline-flex h-8 px-3 rounded-full items-center gap-1 bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-xs font-medium text-[#eef0f6] transition cursor-pointer shrink-0"
            >
              <ChevronLeft size={14} />
              <span>Home</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-white/[0.08] border border-white/[0.16] flex items-center justify-center text-[#eef0f6] shrink-0">
                <FlowLogo size={16} />
              </div>
              <h2 className="text-xs sm:text-sm font-medium text-[#eef0f6] truncate">
                {activeThread?.title || "Apex AI"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={openVoiceOrbMode}
            title="Switch to 3D Particle Ball Voice Orb"
            className="h-8 px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.18] text-xs font-medium text-[#eef0f6] flex items-center gap-1.5 transition cursor-pointer shrink-0"
          >
            <AudioWaveform size={14} className="text-cyan-300" />
            <span>Voice Orb</span>
          </button>
        </div>

        {isVoiceOrbOpen ? (
          <div className="relative z-20 flex-1 min-h-0 flex flex-col items-center justify-between p-5 sm:p-8 bg-[#04050c]/88 backdrop-blur-2xl animate-fade-in">
            <div className="w-full flex items-center justify-between">
              <span className="h-8 px-3.5 rounded-full bg-white/[0.08] border border-white/[0.16] text-xs font-medium text-[#eef0f6] flex items-center gap-1.5">
                <Sparkles size={12} className="text-cyan-300" />
                <span>ApexFlow Particle Orb</span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextMuted = !isTtsMuted;
                    setIsTtsMuted(nextMuted);
                    if (
                      nextMuted &&
                      typeof window !== "undefined" &&
                      "speechSynthesis" in window
                    ) {
                      window.speechSynthesis.cancel();
                      if (voiceState === "speaking") {
                        scheduleAutoListen(200);
                      }
                    }
                  }}
                  title={isTtsMuted ? "Unmute AI Voice" : "Mute AI Voice"}
                  className="h-9 w-9 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-[#eef0f6] flex items-center justify-center transition cursor-pointer"
                >
                  {isTtsMuted ? (
                    <VolumeX size={16} className="text-rose-300" />
                  ) : (
                    <Volume2 size={16} className="text-cyan-300" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={closeVoiceOrbMode}
                  title="Back to Text Chat"
                  className="h-9 px-4 rounded-full bg-white hover:bg-white/85 text-xs font-medium text-[#2f2f33] flex items-center gap-1 transition cursor-pointer"
                >
                  <X size={14} />
                  <span>Chat</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center text-center max-w-lg mx-auto space-y-4 my-auto">
              <ParticleBallOrb
                voiceState={voiceState}
                onClick={handleOrbTap}
              />

              <div className="space-y-2 min-h-[68px] px-2">
                {liveTranscript && (
                  <p className="text-sm sm:text-base font-medium text-[#eef0f6]">
                    &ldquo;{liveTranscript}&rdquo;
                  </p>
                )}

                {lastAiVoiceReply && (
                  <p className="text-xs sm:text-sm text-[#b9becf] line-clamp-3 leading-relaxed">
                    {lastAiVoiceReply}
                  </p>
                )}

                {voiceError && (
                  <p className="text-xs text-rose-200 font-medium">
                    {voiceError}
                  </p>
                )}
              </div>
            </div>

            <div className="h-4" />
          </div>
        ) : (
          <>
            <div
              ref={chatFeedRef}
              className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 scrollbar-none"
            >
              {!activeThread?.messages || activeThread.messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-5">
                  <button
                    type="button"
                    onClick={openVoiceOrbMode}
                    title="Launch Particle Ball Voice Orb"
                    className="group p-4 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.18] hover:border-white/40 transition cursor-pointer"
                  >
                    <AudioWaveform
                      size={30}
                      className="text-cyan-300 group-hover:scale-110 transition-transform"
                    />
                  </button>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[#eef0f6]">
                      How can I help you build today, {userName || "Sumit"}?
                    </h3>
                    <p className="text-xs sm:text-sm text-[#b9becf] mt-1.5">
                      Type below or tap Voice Orb for hands-free conversation.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSendMessage(prompt)}
                        className="p-3.5 rounded-2xl bg-white/[0.06] backdrop-blur-md hover:bg-white/[0.12] border border-white/[0.14] text-left text-xs text-[#b9becf] hover:text-[#eef0f6] transition cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                activeThread.messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-3 ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isUser && (
                        <div className="w-8 h-8 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/[0.16] flex items-center justify-center text-[#eef0f6] shrink-0 mt-0.5">
                          <FlowLogo size={15} />
                        </div>
                      )}

                      <div
                        className={`group relative max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 backdrop-blur-md ${
                          isUser
                            ? "bg-white text-[#2f2f33] border border-white shadow-sm"
                            : msg.isError
                            ? "bg-rose-500/15 border border-rose-400/35 text-rose-200"
                            : "bg-white/[0.07] border border-white/[0.14] text-[#eef0f6]"
                        }`}
                      >
                        {isUser ? (
                          <p className="text-xs sm:text-sm font-medium whitespace-pre-wrap select-text">
                            {msg.content}
                          </p>
                        ) : msg.content ? (
                          <FormattedMessage content={msg.content} />
                        ) : (
                          <div className="flex items-center gap-1.5 py-1">
                            <span className="w-2 h-2 rounded-full bg-cyan-300 animate-bounce" />
                            <span className="w-2 h-2 rounded-full bg-indigo-300 animate-bounce [animation-delay:150ms]" />
                            <span className="w-2 h-2 rounded-full bg-fuchsia-300 animate-bounce [animation-delay:300ms]" />
                          </div>
                        )}

                        {!isUser && msg.content && !isStreaming && (
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(msg.content);
                              setCopiedMsgId(msg.id);
                              setTimeout(() => setCopiedMsgId(null), 1500);
                            }}
                            title="Copy response"
                            className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#b9becf] hover:text-white transition cursor-pointer"
                          >
                            {copiedMsgId === msg.id ? (
                              <>
                                <Check size={11} className="text-emerald-300" />
                                <span className="text-emerald-200">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={11} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {isUser && (
                        <div className="w-8 h-8 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/[0.16] flex items-center justify-center text-[#eef0f6] shrink-0 mt-0.5">
                          <User size={15} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="relative z-10 p-3 sm:p-4 border-t border-white/[0.12] bg-[#04050c]/70 backdrop-blur-md shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-end gap-2 max-w-4xl mx-auto"
              >
                <button
                  type="button"
                  onClick={openVoiceOrbMode}
                  title="Open Particle Ball Voice Orb"
                  className="h-11 w-11 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-cyan-300 flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <Mic size={17} />
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Message Apex AI... (Shift+Enter for new line)"
                  className="flex-1 min-h-[44px] px-5 py-3 rounded-full bg-[#04050c]/65 border border-white/[0.16] hover:border-white/30 focus:border-white/45 text-xs sm:text-sm text-[#eef0f6] placeholder-[#b9becf]/60 focus:outline-none resize-none max-h-32 select-text"
                />

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={stopGeneration}
                    title="Stop generating"
                    className="h-11 w-11 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/45 text-rose-200 flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <Square size={16} className="fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    title="Send message"
                    className="h-11 w-11 rounded-full bg-white hover:bg-white/85 disabled:opacity-40 disabled:pointer-events-none text-[#2f2f33] flex items-center justify-center shadow-sm transition cursor-pointer shrink-0"
                  >
                    <Send size={17} />
                  </button>
                )}
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}