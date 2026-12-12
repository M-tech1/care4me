"use client";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { useState, useEffect, useRef } from "react";
import {
  MessageCircle,
  Shield,
  Mic,
  Lightbulb,
  ArrowRight,
  Activity,
  Clock,
  Zap,
  Lock,
  ChevronDown,
  Send,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Menu,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";
import { FeatureShowcases } from "./LandingShowcases";

// ── Data ──────────────────────────────────────────────────────────────────────
const SYMPTOMS = [
  "I have fever and headache for 2 days...",
  "My chest feels tight when I breathe...",
  "I'm 6 months pregnant with back pain...",
  "My child has been vomiting since morning...",
  "I feel dizzy and my vision is blurry...",
];

const CHAT_DEMO = [
  {
    role: "user",
    text: "I have fever and bad headache for 2 days",
    delay: 0,
  },
  {
    role: "assistant",
    urgency: "CLINIC_VISIT",
    summary: "Possible malaria or typhoid — common in rainy season Nigeria",
    causes: ["Malaria (high risk)", "Typhoid fever", "Viral infection"],
    action: "Visit your nearest PHC for a malaria rapid test today",
    delay: 1800,
  },
  {
    role: "user",
    text: "I also have chills and body aches",
    delay: 4200,
  },
  {
    role: "assistant",
    urgency: "CLINIC_VISIT",
    summary: "Chills + body aches strongly suggest malaria",
    causes: ["Plasmodium malaria", "Typhoid"],
    action: "Get tested immediately. Do not self-medicate.",
    delay: 6000,
  },
];

const AGENTS = [
  { name: "Triage Agent", color: "bg-forest-500", desc: "Reads symptoms" },
  { name: "Safety Guard", color: "bg-blue-500", desc: "Validates output" },
  { name: "Care Routing", color: "bg-amber-500", desc: "Sets urgency" },
  { name: "Simplifier", color: "bg-purple-500", desc: "Plain language" },
];

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#tools", label: "Tools" },
  { href: "#safety", label: "Safety" },
];

const STATS = [
  { value: "30+", label: "Emergency red flags", icon: Shield },
  { value: "5", label: "AI agents per query", icon: Zap },
  { value: "<3s", label: "Triage response", icon: Clock },
  { value: "NDPA", label: "2023-aligned privacy", icon: Lock },
];

const FEATURES = [
  {
    icon: MessageCircle,
    title: "AI Medical Triage Chat",
    desc: "Multi-agent AI analyzes symptoms in the Nigerian health context — malaria, typhoid, hypertension and more.",
    tag: "Core Feature",
    color: "from-forest-500 to-forest-700",
  },
  {
    icon: Shield,
    title: "Emergency Detection",
    desc: "30+ hardcoded red flags trigger instant escalation before any AI runs. Chest pain, seizures, pregnancy bleeding.",
    tag: "Safety First",
    color: "from-red-700 to-red-900",
  },
  {
    icon: Lightbulb,
    title: "Personalized Health Tips",
    desc: "Weekly tips based on your profile and Nigeria's current season — malaria prevention, harmattan care and more.",
    tag: "Preventive Health",
    color: "from-amber-600 to-amber-800",
  },
  {
    icon: Mic,
    title: "Voice Input",
    desc: "Speak your symptoms in your natural voice. Speech-to-text and text-to-speech playback for full accessibility.",
    tag: "Coming soon",
    color: "from-blue-600 to-blue-800",
  },
  {
    icon: Activity,
    title: "Smart Care Routing",
    desc: "Every response carries an urgency level with specific Nigerian care facilities and emergency contacts (112).",
    tag: "Care Pathway",
    color: "from-purple-600 to-purple-800",
  },
  {
    icon: Lock,
    title: "Private by Design",
    desc: "Built around the Nigeria Data Protection Act 2023. Encrypted storage, explicit consent, and one-tap download or deletion. Your data, your rights.",
    tag: "Privacy",
    color: "from-teal-600 to-teal-800",
  },
];

const URGENCY_DEMO = [
  {
    level: "SELF CARE",
    color: "bg-forest-500",
    border: "border-forest-500/30",
    bg: "bg-forest-950/60",
    text: "Mild headache — drink water and rest",
    Icon: CheckCircle,
  },
  {
    level: "CLINIC VISIT",
    color: "bg-amber-500",
    border: "border-amber-500/30",
    bg: "bg-amber-950/40",
    text: "Fever 3+ days — visit your PHC today",
    Icon: AlertCircle,
  },
  {
    level: "EMERGENCY",
    color: "bg-red-500",
    border: "border-red-500/30",
    bg: "bg-red-950/40",
    text: "Chest pain — go to hospital NOW",
    Icon: AlertTriangle,
  },
];

// ── Animated chat interface (right panel) ─────────────────────────────────────
function ChatInterface({
  symptomIdx,
  displayedText,
  isTyping,
}: {
  symptomIdx: number;
  displayedText: string;
  isTyping: boolean;
}) {
  const [visibleMessages, setVisibleMessages] = useState<typeof CHAT_DEMO>([]);
  const [activeAgent, setActiveAgent] = useState<number | null>(null);
  const [agentsDone, setAgentsDone] = useState<number[]>([]);
  const [cycleKey, setCycleKey] = useState(0);
  const timerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    // Clear previous timers
    timerRefs.current.forEach(clearTimeout);
    timerRefs.current = [];
    setVisibleMessages([]);
    setActiveAgent(null);
    setAgentsDone([]);

    // Schedule messages
    CHAT_DEMO.forEach((msg, idx) => {
      const t = setTimeout(() => {
        if (msg.role === "assistant") {
          // Animate agents before showing response
          AGENTS.forEach((_, ai) => {
            const at = setTimeout(() => setActiveAgent(ai), ai * 350);
            timerRefs.current.push(at);
          });
          const done = setTimeout(
            () => {
              setActiveAgent(null);
              setAgentsDone(AGENTS.map((_, i) => i));
              setVisibleMessages((prev) => [...prev, msg]);
            },
            AGENTS.length * 350 + 300,
          );
          timerRefs.current.push(done);
        } else {
          setAgentsDone([]);
          setVisibleMessages((prev) => [...prev, msg]);
        }
      }, msg.delay);
      timerRefs.current.push(t);
    });

    // Restart cycle
    const restart = setTimeout(() => {
      setCycleKey((k) => k + 1);
    }, 10000);
    timerRefs.current.push(restart);

    return () => {
      timerRefs.current.forEach(clearTimeout);
    };
  }, [cycleKey]);

  return (
    <div className="relative w-full max-w-md mx-auto lg:mx-0">
      {/* Floating ambient glows */}
      <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-forest-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-gold/8 blur-3xl pointer-events-none" />

      {/* Floating stat cards around the interface */}
      {/* <div
        className="absolute -left-14 top-12 hidden xl:flex flex-col gap-1.5 bg-forest-900/80 border border-forest-700/30 backdrop-blur-md rounded-2xl px-3.5 py-3 shadow-xl animate-float"
        style={{ animationDelay: "0s" }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-forest-400 animate-pulse" />
          <span className="text-xs font-mono text-forest-300">AI Active</span>
        </div>
        <span className="text-lg font-display font-bold text-clay">
          5 Agents
        </span>
      </div> */}

      {/* <div
        className="absolute -right-14 bottom-24 hidden xl:flex flex-col gap-1.5 bg-amber-950/80 border border-amber-700/30 backdrop-blur-md rounded-2xl px-3.5 py-3 shadow-xl animate-float"
        style={{ animationDelay: "2s" }}
      >
        <div className="flex items-center gap-2">
          <Shield size={11} className="text-amber-400" />
          <span className="text-xs font-mono text-amber-300">NDPA 2023</span>
        </div>
        <span className="text-lg font-display font-bold text-clay">
          Encrypted
        </span>
      </div> */}

      {/* <div
        className="absolute -right-10 top-6 hidden xl:flex flex-col gap-1.5 bg-red-950/80 border border-red-700/30 backdrop-blur-md rounded-2xl px-3.5 py-3 shadow-xl animate-float"
        style={{ animationDelay: "4s" }}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle size={11} className="text-red-400" />
          <span className="text-xs font-mono text-red-300">Emergency</span>
        </div>
        <span className="text-lg font-display font-bold text-clay">
          112 → Now
        </span>
      </div> */}

      {/* Main chat window */}
      <div className="glass border border-veil/10 rounded-3xl overflow-hidden shadow-2xl shadow-black/40">
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-veil/6 bg-veil/3">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-amber-500/70" />
              <div className="w-3 h-3 rounded-full bg-forest-500/70" />
            </div>
            <div className="flex items-center gap-2">
              <Logo variant="mark" className="h-5" />
              <span className="text-xs font-mono text-clay/50">
                care4me · ai triage
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-forest-400 animate-pulse" />
            <span className="text-xs font-mono text-forest-400">live</span>
          </div>
        </div>

        {/* Agent pipeline strip */}
        <div className="px-4 py-2.5 border-b border-veil/5 bg-black/10">
          <div className="flex items-center gap-2">
            {AGENTS.map((agent, i) => (
              <div key={agent.name} className="flex items-center gap-1.5">
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono transition-all duration-300 ${
                    activeAgent === i
                      ? `${agent.color} bg-opacity-30 text-white border border-veil/20 scale-105`
                      : agentsDone.includes(i)
                        ? "bg-forest-900/40 text-forest-400 border border-forest-700/20"
                        : "bg-veil/3 text-clay/25 border border-veil/5"
                  }`}
                >
                  {agentsDone.includes(i) && activeAgent !== i && (
                    <span className="text-forest-400">✓</span>
                  )}
                  {activeAgent === i && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  )}
                  <span className="hidden sm:inline">
                    {agent.name.split(" ")[0]}
                  </span>
                </div>
                {i < AGENTS.length - 1 && (
                  <div
                    className={`w-3 h-px transition-colors duration-300 ${agentsDone.includes(i) ? "bg-forest-600" : "bg-veil/10"}`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="p-4 space-y-3 min-h-[320px] max-h-[380px] overflow-y-auto">
          {/* Welcome */}
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              C4
            </div>
            <div className="glass border border-veil/8 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs font-body text-clay/70 leading-relaxed max-w-[85%]">
              Hello! Describe your symptoms and I'll help guide you to the right
              care. 🇳🇬
            </div>
          </div>

          {visibleMessages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-2.5 chat-in ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              {msg.role === "user" ? (
                <>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gold/30 to-amber-700/30 border border-gold/20 flex items-center justify-center text-xs font-bold text-gold flex-shrink-0">
                    U
                  </div>
                  <div className="bg-forest-600/35 border border-forest-500/25 rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-xs font-body text-clay/85 max-w-[80%]">
                    {msg.text}
                  </div>
                </>
              ) : (
                <>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    C4
                  </div>
                  <div className="glass border border-veil/8 rounded-2xl rounded-tl-sm p-3 max-w-[85%] space-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-mono px-2 py-0.5 rounded-full font-bold ${
                          msg.urgency === "EMERGENCY"
                            ? "bg-red-500/20 text-red-300"
                            : msg.urgency === "CLINIC_VISIT"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-forest-500/20 text-forest-300"
                        }`}
                      >
                        {msg.urgency?.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs font-body text-clay/75 leading-relaxed">
                      {msg.summary}
                    </p>
                    <div className="space-y-1">
                      {msg.causes?.map((c, ci) => (
                        <div
                          key={ci}
                          className="flex gap-1.5 text-xs font-body text-clay/50"
                        >
                          <span className="text-forest-500">→</span>
                          {c}
                        </div>
                      ))}
                    </div>
                    <div className="bg-forest-900/40 border border-forest-700/20 rounded-xl px-3 py-2 text-xs font-body text-forest-300">
                      {msg.action}
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}

          {/* Typing indicator while agent is running */}
          {activeAgent !== null && (
            <div className="flex gap-2.5 chat-in">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                C4
              </div>
              <div className="glass border border-veil/8 rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-forest-400 typing-dot" />
                  <div className="w-1.5 h-1.5 rounded-full bg-forest-400 typing-dot" />
                  <div className="w-1.5 h-1.5 rounded-full bg-forest-400 typing-dot" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input bar */}
        <div className="px-4 pb-4 pt-2 border-t border-veil/5">
          <div className="flex gap-2 items-center glass border border-veil/8 rounded-2xl px-3.5 py-2.5">
            <Mic size={14} className="text-clay/30 flex-shrink-0" />
            <div className="flex-1 text-xs font-body text-clay/30 overflow-hidden">
              <span>{displayedText}</span>
              {isTyping && (
                <span className="inline-block w-0.5 h-3.5 bg-forest-400 ml-0.5 animate-pulse align-middle" />
              )}
            </div>
            <div className="w-6 h-6 rounded-lg bg-forest-600/50 flex items-center justify-center flex-shrink-0">
              <Send size={11} className="text-forest-300" />
            </div>
          </div>
          <p className="text-center text-xs font-mono text-clay/20 mt-2">
            Emergency: <span className="text-red-400/50">112</span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Background DNA / circuit graphic ─────────────────────────────────────────
function HeroBg() {
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 1440 900"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Grid lines */}
      {[...Array(12)].map((_, i) => (
        <line
          key={`v${i}`}
          x1={120 * i}
          y1="0"
          x2={120 * i}
          y2="900"
          stroke="white"
          strokeOpacity="0.025"
          strokeWidth="1"
        />
      ))}
      {[...Array(8)].map((_, i) => (
        <line
          key={`h${i}`}
          x1="0"
          y1={120 * i}
          x2="1440"
          y2={120 * i}
          stroke="white"
          strokeOpacity="0.025"
          strokeWidth="1"
        />
      ))}

      {/* DNA helix left */}
      <g opacity="0.12">
        {[...Array(10)].map((_, i) => {
          const y = 80 + i * 80;
          const x1 = 60 + Math.sin(i * 0.8) * 40;
          const x2 = 60 - Math.sin(i * 0.8) * 40;
          return (
            <g key={i}>
              <circle cx={x1} cy={y} r="5" fill="#4eb283" />
              <circle cx={x2} cy={y} r="5" fill="#d4a843" />
              <line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke="white"
                strokeWidth="1"
                strokeOpacity="0.3"
              />
              {i > 0 && (
                <>
                  <line
                    x1={60 + Math.sin((i - 1) * 0.8) * 40}
                    y1={y - 80}
                    x2={x1}
                    y2={y}
                    stroke="#4eb283"
                    strokeWidth="1.5"
                    strokeOpacity="0.5"
                  />
                  <line
                    x1={60 - Math.sin((i - 1) * 0.8) * 40}
                    y1={y - 80}
                    x2={x2}
                    y2={y}
                    stroke="#d4a843"
                    strokeWidth="1.5"
                    strokeOpacity="0.5"
                  />
                </>
              )}
            </g>
          );
        })}
      </g>

      {/* Circuit nodes — scattered */}
      {[
        [300, 150],
        [500, 80],
        [820, 200],
        [1100, 120],
        [1300, 260],
        [200, 400],
        [400, 600],
        [700, 750],
        [1050, 650],
        [1250, 500],
      ].map(([cx, cy], i) => (
        <g key={i} opacity="0.15">
          <circle cx={cx} cy={cy} r="4" fill="#4eb283" />
          <circle
            cx={cx}
            cy={cy}
            r="10"
            stroke="#4eb283"
            strokeWidth="0.5"
            fill="none"
          />
          <circle
            cx={cx}
            cy={cy}
            r="18"
            stroke="#4eb283"
            strokeWidth="0.3"
            fill="none"
            opacity="0.4"
          />
        </g>
      ))}

      {/* Pulse rings — large ambient circles */}
      <circle
        cx="200"
        cy="700"
        r="180"
        stroke="#2d9467"
        strokeWidth="0.5"
        fill="none"
        opacity="0.08"
      />
      <circle
        cx="200"
        cy="700"
        r="280"
        stroke="#2d9467"
        strokeWidth="0.5"
        fill="none"
        opacity="0.05"
      />
      <circle
        cx="1250"
        cy="200"
        r="150"
        stroke="#d4a843"
        strokeWidth="0.5"
        fill="none"
        opacity="0.08"
      />
      <circle
        cx="1250"
        cy="200"
        r="240"
        stroke="#d4a843"
        strokeWidth="0.5"
        fill="none"
        opacity="0.05"
      />

      {/* Nigerian cross-hatch accent bottom right */}
      <g opacity="0.06" transform="translate(1200, 600)">
        {[...Array(6)].map((_, i) => (
          <line
            key={i}
            x1={i * 30}
            y1="0"
            x2={i * 30}
            y2="200"
            stroke="#4eb283"
            strokeWidth="1"
          />
        ))}
        {[...Array(8)].map((_, i) => (
          <line
            key={i}
            x1="0"
            y1={i * 28}
            x2="180"
            y2={i * 28}
            stroke="#4eb283"
            strokeWidth="1"
          />
        ))}
      </g>

      {/* Heartbeat line */}
      <polyline
        points="0,450 200,450 260,450 290,340 330,560 370,420 410,460 600,460 660,460 700,380 740,540 780,430 820,460 1440,460"
        stroke="#4eb283"
        strokeWidth="1.5"
        fill="none"
        opacity="0.12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [symptomIdx, setSymptomIdx] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    const current = SYMPTOMS[symptomIdx];
    let i = 0;
    setDisplayedText("");
    setIsTyping(true);
    const type = setInterval(() => {
      if (i <= current.length) {
        setDisplayedText(current.slice(0, i));
        i++;
      } else {
        clearInterval(type);
        setIsTyping(false);
        setTimeout(() => setSymptomIdx((s) => (s + 1) % SYMPTOMS.length), 2200);
      }
    }, 40);
    return () => clearInterval(type);
  }, [symptomIdx]);

  return (
    <div className="min-h-screen bg-forest-950 text-clay overflow-x-hidden">
      {/* ── NAV ─────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-veil/5">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 md:px-12 py-3 md:py-4">
          <Link href="/" aria-label="Care4Me home" className="flex flex-shrink-0" onClick={() => setMenuOpen(false)}>
            <Logo variant="compact" className="h-7 sm:hidden" priority />
            <Logo variant="primary" className="hidden sm:inline-flex h-11" priority />
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-clay/60 font-body">
            {NAV_LINKS.map(({ href, label }) => (
              <a key={href} href={href} className="hover:text-clay transition-colors">
                {label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <ThemeToggle className="hidden md:inline-flex" />
            <Link
              href="/auth"
              className="hidden md:inline-block text-sm text-clay/70 hover:text-clay transition-colors px-4 py-2 font-body"
            >
              Sign in
            </Link>
            <Link
              href="/auth"
              className="whitespace-nowrap text-sm bg-forest-500 hover:bg-forest-400 text-white px-4 md:px-5 py-2 md:py-2.5 rounded-full font-body font-medium transition-all shadow-lg shadow-forest-900/50"
            >
              Get started
            </Link>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="md:hidden p-2 -mr-2 text-clay/70 hover:text-clay transition-colors"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-forest-950/95 border-t border-veil/5 px-4 pb-4 pt-2 animate-fade-in">
            {NAV_LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="block py-3 text-sm font-body text-clay/70 hover:text-clay border-b border-veil/5 transition-colors"
              >
                {label}
              </a>
            ))}
            <div className="flex items-center justify-between pt-4">
              <Link
                href="/auth"
                className="text-sm font-body font-medium text-forest-400 hover:text-forest-300 transition-colors"
              >
                Sign in
              </Link>
              <ThemeToggle />
            </div>
          </div>
        )}
      </nav>

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Animated background */}
        <HeroBg />

        {/* Deep radial gradient center */}
        <div
          className="absolute inset-0 bg-radial-hero pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 70% at 30% 50%, rgba(30,122,82,0.12) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 40% 50% at 75% 50%, rgba(212,168,67,0.06) 0%, transparent 65%)",
          }}
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 pt-24 pb-16">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            {/* ── LEFT: Copy ─────────────────────────────────────────── */}
            <div className="flex-1 text-center lg:text-left">
              {/* Live badge */}
              <div className="inline-flex items-center gap-2.5 glass border border-forest-500/25 px-4 py-2 rounded-full text-xs font-body font-medium text-forest-300 mb-8">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-forest-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-forest-500" />
                </span>
                Built for Nigeria's healthcare reality
              </div>

              {/* Headline */}
              <h1 className="font-display font-bold leading-[0.92] tracking-tight mb-6">
                <span className="block text-5xl md:text-6xl lg:text-7xl text-clay">
                  Your AI Health
                </span>
                <span className="block text-5xl md:text-6xl lg:text-7xl text-gradient mt-1">
                  Companion
                </span>
                <span className="block text-5xl md:text-6xl lg:text-7xl text-clay mt-1">
                  for Nigeria
                </span>
              </h1>

              <p className="font-body text-base md:text-lg text-clay/55 max-w-lg mx-auto lg:mx-0 mb-10 leading-relaxed">
                Describe your symptoms and our 5-agent AI pipeline triages them
                in seconds — with urgency levels, smart care routing, and
                personalized health tips built for the Nigerian context.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center lg:items-start gap-3 mb-12">
                <Link
                  href="/auth"
                  className="group w-full sm:w-auto flex items-center justify-center gap-2 bg-forest-500 hover:bg-forest-400 text-white px-8 py-4 rounded-full font-body font-semibold text-sm transition-all shadow-2xl shadow-forest-900/40 hover:shadow-forest-500/20"
                >
                  Start for free
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </Link>
                <Link
                  href="/chat"
                  className="group w-full sm:w-auto flex items-center justify-center gap-2 glass border border-veil/10 hover:border-veil/20 text-clay/80 hover:text-clay px-8 py-4 rounded-full font-body font-semibold text-sm transition-all"
                >
                  <MessageCircle size={16} className="text-forest-400" />
                  Try the chat demo
                </Link>
              </div>

              {/* Mini trust bar */}
              <div className="flex flex-col sm:flex-row items-center lg:items-start gap-4 sm:gap-6">
                {[
                  { icon: Shield, text: "NDPA 2023 aligned" },
                  { icon: Lock, text: "Encrypted storage" },
                  { icon: Zap, text: "< 3s response" },
                ].map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className="flex items-center gap-2 text-clay/35"
                  >
                    <Icon size={13} className="text-forest-500" />
                    <span className="text-xs font-body">{text}</span>
                  </div>
                ))}
              </div>

              {/* Urgency level pills */}
              <div className="mt-10 flex flex-col sm:flex-row items-center lg:items-start gap-2.5">
                {URGENCY_DEMO.map(
                  ({ level, color, border, bg, text, Icon }) => (
                    <div
                      key={level}
                      className={`flex items-start gap-2.5 text-left ${bg} border ${border} rounded-2xl px-3.5 py-2.5 w-full sm:w-auto`}
                    >
                      <Icon
                        size={14}
                        className={`flex-shrink-0 mt-0.5 ${
                          level === "EMERGENCY"
                            ? "text-red-400"
                            : level === "CLINIC VISIT"
                              ? "text-amber-400"
                              : "text-forest-400"
                        }`}
                      />
                      <div>
                        <div
                          className={`text-xs font-mono font-bold uppercase tracking-wider mb-0.5 ${
                            level === "EMERGENCY"
                              ? "text-red-400"
                              : level === "CLINIC VISIT"
                                ? "text-amber-400"
                                : "text-forest-400"
                          }`}
                        >
                          {level}
                        </div>
                        <div className="text-xs font-body text-clay/50 leading-snug">
                          {text}
                        </div>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* ── RIGHT: Animated chat interface ─────────────────────── */}
            <div className="flex-1 w-full max-w-md lg:max-w-none">
              <ChatInterface
                symptomIdx={symptomIdx}
                displayedText={displayedText}
                isTyping={isTyping}
              />
            </div>
          </div>

          {/* Scroll cue */}
          <div className="flex justify-center mt-16">
            <a
              href="#stats"
              className="flex flex-col items-center gap-2 text-clay/25 hover:text-clay/50 transition-colors animate-bounce"
            >
              <span className="text-xs font-mono">scroll</span>
              <ChevronDown size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* ── STATS ───────────────────────────────────────────────────────── */}
      <section id="stats" className="py-16 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map(({ value, label, icon: Icon }) => (
            <div
              key={value}
              className="glass rounded-2xl p-5 border border-veil/5 text-center group hover:border-forest-500/30 transition-all"
            >
              <Icon
                size={20}
                className="text-forest-400 mx-auto mb-3 group-hover:scale-110 transition-transform"
              />
              <div className="font-display text-3xl font-bold text-clay mb-1">
                {value}
              </div>
              <div className="text-xs font-body text-clay/50 leading-snug">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── URGENCY DEMO ─────────────────────────────────────────────────── */}
      <section id="how" className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-clay mb-4">
              Every response tells you
              <br />
              exactly what to do
            </h2>
            <p className="font-body text-clay/50 text-lg">
              Three urgency levels. Zero ambiguity.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {URGENCY_DEMO.map(({ level, color, border, bg, text, Icon }) => (
              <div
                key={level}
                className={`rounded-2xl p-6 border ${border} ${bg} hover:border-opacity-60 transition-all group`}
              >
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-bold text-white mb-4 ${color}`}
                >
                  <Icon size={12} />
                  {level}
                </div>
                <p className="font-body text-clay/70 text-sm leading-relaxed">
                  {text}
                </p>
                <div
                  className={`mt-4 h-1 rounded-full ${color} opacity-40 group-hover:opacity-70 transition-opacity`}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeatureShowcases />

      {/* ── FEATURES ─────────────────────────────────────────────────────── */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="font-mono text-xs text-forest-400 uppercase tracking-widest mb-3">
              Everything included
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-clay">
              Built for the Nigerian
              <br />
              health context
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, tag, color }) => (
              <div
                key={title}
                className="glass rounded-2xl p-6 border border-veil/5 hover:border-veil/10 transition-all group cursor-default"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-105 transition-transform`}
                >
                  <Icon size={22} className="text-white" />
                </div>
                <div className="text-xs font-mono text-clay/30 uppercase tracking-widest mb-2">
                  {tag}
                </div>
                <h3 className="font-display text-lg font-semibold text-clay mb-2">
                  {title}
                </h3>
                <p className="font-body text-sm text-clay/50 leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SAFETY ───────────────────────────────────────────────────────── */}
      <section id="safety" className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="glass rounded-3xl p-8 md:p-12 border border-red-500/20 bg-red-950/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                <Shield size={20} className="text-red-400" />
              </div>
              <div>
                <p className="font-mono text-xs text-red-400/60 uppercase tracking-widest">
                  Non-negotiable
                </p>
                <h2 className="font-display text-2xl font-bold text-clay">
                  Emergency Safety System
                </h2>
              </div>
            </div>
            <p className="font-body text-clay/60 mb-8 leading-relaxed">
              Before any AI agent runs, Care4Me scans every message for 30+
              hardcoded emergency red flags. If detected, it bypasses all AI
              processing and returns an immediate emergency response.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                "Chest pain",
                "Difficulty breathing",
                "Seizures",
                "Stroke symptoms",
                "Heavy bleeding",
                "Pregnancy bleeding",
                "Unconsciousness",
                "Suicidal ideation",
                "Overdose",
              ].map((flag) => (
                <div
                  key={flag}
                  className="flex items-center gap-2 bg-red-950/30 border border-red-500/10 rounded-xl px-3 py-2"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                  <span className="text-xs font-body text-clay/60">{flag}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-sm font-body text-clay/70">
                <span className="text-red-400 font-semibold">
                  Emergency response always says:{" "}
                </span>
                "Go to the nearest hospital immediately or call{" "}
                <span className="font-mono text-red-300">112</span>"
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <Logo variant="mark" className="h-16 mx-auto mb-8 animate-float" />
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-clay mb-6 leading-tight">
            Start taking control
            <br />
            of your health today
          </h2>
          <p className="font-body text-clay/50 text-lg mb-10">
            Free to use. No credit card required. Your data protected by
            Nigerian law.
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-forest-500 to-forest-600 hover:from-forest-400 hover:to-forest-500 text-white px-10 py-5 rounded-full font-body font-semibold text-lg transition-all shadow-2xl shadow-forest-900/50 hover:shadow-forest-500/20"
          >
            Create free account
            <ArrowRight size={20} />
          </Link>
          <p className="mt-6 text-xs font-body text-clay/30">
            Care4Me is not a substitute for professional medical advice. Always
            consult a qualified healthcare professional.
          </p>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-veil/5 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo variant="compact" className="h-7" />
          <p className="text-xs font-body text-clay/30 text-center">
            NDPA 2023 Aligned · Encrypted at Rest · Built for Nigeria
          </p>
          <div className="flex gap-6 text-xs font-body text-clay/30">
            <Link href="/privacy" className="hover:text-clay/60 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-clay/60 transition-colors">
              Terms
            </Link>
            <a href="tel:112" className="hover:text-clay/60 transition-colors">
              Emergency: 112
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
