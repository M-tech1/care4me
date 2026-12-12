"use client";
import AppLayout from "@/components/layout/AppLayout";
import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Send, Mic, MicOff, Volume2, AlertTriangle,
  AlertCircle, CheckCircle, ChevronDown, ChevronUp,
  Loader2, Plus, Clock, Zap, FileDown
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { triageSymptoms, checkEmergencyFlags } from "@/lib/ai/triage";
import {
  createConversation, addMessage, updateConversation, getUserProfile,
  upsertFollowUp, cancelFollowUp, getFollowUp,
} from "@/lib/firebase/db";
import { followUpActionFor, buildFollowUpMessage } from "@/lib/followUps";
import { getSeasonalRisks } from "@/lib/health/seasonal";
import Link from "next/link";
import NearbyFacilities from "@/components/NearbyFacilities";
import { downloadClinicSummary } from "@/lib/pdf/clinicSummary";
import type { TriageResponse, Message, UserProfile } from "@/types";

// ── Urgency config ─────────────────────────────────────────────────────────
const URGENCY = {
  EMERGENCY:    { label: "Emergency",          color: "bg-red-500",     border: "border-red-500/30",     bg: "bg-red-950/30",     icon: AlertTriangle,  text: "text-red-400"    },
  CLINIC_VISIT: { label: "Clinic Visit",       color: "bg-amber-500",   border: "border-amber-500/30",   bg: "bg-amber-950/30",   icon: AlertCircle,    text: "text-amber-400"  },
  SELF_CARE:    { label: "Self Care",          color: "bg-forest-500",  border: "border-forest-500/30",  bg: "bg-forest-900/30",  icon: CheckCircle,    text: "text-forest-400" },
};

const AGENTS = ["Triage Agent", "Safety Guard", "Care Routing", "Simplifier"];

// ── Response Card ────────────────────────────────────────────────────────────
function ResponseCard({ response, agents, onDownloadSummary }: {
  response: TriageResponse;
  agents?: string[];
  onDownloadSummary: () => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(true);
  const [pdfBusy, setPdfBusy] = useState(false);

  const downloadSummary = async () => {
    setPdfBusy(true);
    try {
      await onDownloadSummary();
    } catch (e) {
      console.error(e);
    } finally {
      setPdfBusy(false);
    }
  };
  const cfg = URGENCY[response.urgency_level];
  const Icon = cfg.icon;

  return (
    <div className={`rounded-2xl border ${cfg.border} ${cfg.bg} overflow-hidden`}>
      {response.urgency_level === "EMERGENCY" && (
        <div className="bg-red-600 px-4 py-3 flex items-center gap-2 emergency-pulse">
          <AlertTriangle size={15} className="text-white flex-shrink-0" />
          <span className="text-white font-body font-semibold text-sm">Go to the nearest hospital IMMEDIATELY — call 112</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-veil/5">
        <div className="flex items-center gap-2.5">
          <Icon size={15} className={cfg.text} />
          <span className={`text-xs font-mono font-bold uppercase tracking-widest ${cfg.text}`}>{cfg.label}</span>
          {agents && (
            <div className="flex gap-1 ml-2">
              {agents.map(a => (
                <span key={a} className="text-xs font-mono text-clay/20 bg-veil/3 px-1.5 py-0.5 rounded-md">{a.split(" ")[0]}</span>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1.5 rounded-lg hover:bg-veil/5 transition-colors text-clay/30 hover:text-clay/60">
            <Volume2 size={14} />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded-lg hover:bg-veil/5 transition-colors text-clay/30 hover:text-clay/60">
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="px-4 py-3">
        <p className="text-sm font-body text-clay/80 leading-relaxed">{response.summary}</p>
      </div>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* Possible Causes */}
          {response.possible_causes.length > 0 && (
            <div>
              <p className="text-xs font-mono text-clay/30 uppercase tracking-widest mb-2">Possible Causes</p>
              <div className="space-y-1">
                {response.possible_causes.map((c, i) => (
                  <div key={i} className="flex gap-2 text-sm font-body text-clay/60">
                    <span className={`${cfg.text} font-bold mt-0.5 flex-shrink-0`}>→</span>
                    {c}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Actions */}
          <div>
            <p className="text-xs font-mono text-clay/30 uppercase tracking-widest mb-2">What To Do</p>
            <div className="space-y-2">
              {response.recommended_action.map((a, i) => (
                <div key={i} className="flex gap-3 text-sm font-body text-clay/70">
                  <span className={`w-5 h-5 rounded-full ${cfg.color} bg-opacity-20 ${cfg.text} text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    {i + 1}
                  </span>
                  {a}
                </div>
              ))}
            </div>
          </div>

          {/* Questions for doctor */}
          {response.questions_to_ask.length > 0 && (
            <div>
              <p className="text-xs font-mono text-clay/30 uppercase tracking-widest mb-2">Follow-up Questions</p>
              <div className="space-y-1">
                {response.questions_to_ask.map((q, i) => (
                  <div key={i} className="flex gap-2 text-sm font-body text-clay/50">
                    <span className="text-forest-400/60">?</span>
                    {q}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warnings */}
          {response.warnings.length > 0 && (
            <div className="bg-amber-950/20 border border-amber-500/20 rounded-xl p-3">
              {response.warnings.map((w, i) => (
                <p key={i} className="text-xs font-body text-amber-300/70 leading-relaxed">{w}</p>
              ))}
            </div>
          )}

          {/* Clinic summary */}
          <button onClick={downloadSummary} disabled={pdfBusy}
            className="w-full flex items-center justify-center gap-2 glass border border-veil/10 hover:border-forest-500/40 text-clay/70 hover:text-clay rounded-xl py-2.5 text-xs font-body font-semibold transition-all disabled:opacity-50">
            {pdfBusy ? <Loader2 size={13} className="animate-spin" /> : <FileDown size={13} />}
            Clinic summary (PDF): show this to the doctor or nurse
          </button>

          {response.urgency_level !== "EMERGENCY" && (
            <Link href="/medicines" className="block text-xs font-body text-forest-400 hover:underline">
              Buying medicine? Check it&apos;s genuine →
            </Link>
          )}

          {/* Disclaimer */}
          <div className="border-t border-veil/5 pt-3">
            <p className="text-xs font-body text-clay/25 italic leading-relaxed">{response.disclaimer}</p>
          </div>

          {/* Nearby facilities */}
          <NearbyFacilities urgencyLevel={response.urgency_level} />
        </div>
      )}
    </div>
  );
}

// ── Agent Pipeline Status ─────────────────────────────────────────────────────
function AgentStatus({ active }: { active: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) { setStep(0); return; }
    const t = setInterval(() => setStep(s => Math.min(s + 1, AGENTS.length)), 700);
    return () => clearInterval(t);
  }, [active]);
  if (!active && step === 0) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-veil/5 bg-forest-950/50 overflow-x-auto">
      <Loader2 size={12} className="text-forest-400 animate-spin flex-shrink-0" />
      {AGENTS.map((a, i) => (
        <span key={a} className={`text-xs font-mono px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0 transition-all ${
          i < step ? "bg-forest-900/60 text-forest-400 border border-forest-600/30"
          : i === step ? "bg-forest-800/40 text-clay/50 border border-veil/10 animate-pulse"
          : "text-clay/20"
        }`}>
          {i < step ? `${a} ✓` : a}
        </span>
      ))}
    </div>
  );
}

const SUGGESTIONS = [
  "I have fever and headache for 2 days",
  "I feel dizzy and nauseous this morning",
  "My chest feels tight when I breathe",
  "I'm 7 months pregnant with back pain",
  "My child has had diarrhoea since yesterday",
];

const WELCOME_MESSAGE = "Hello! I'm Care4Me, your AI health companion. Tell me how you're feeling and I'll help guide you to the right care. What symptoms are you experiencing today?";

function makeWelcome(content = WELCOME_MESSAGE): Message {
  return { id: "welcome-" + Date.now(), role: "assistant", content, ts: new Date() };
}

// ── Main Chat Page ─────────────────────────────────────────────────────────
function ChatView() {
  const { user } = useAuth();
  const router = useRouter();
  const followUpParam = useSearchParams().get("followUp");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([makeWelcome()]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const isFirstUserMessage = useRef(true);
  const firstSymptom = useRef<string | null>(null);
  const handledFollowUp = useRef<string | null>(null);
  const [pendingSend, setPendingSend] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const userInitial = (user?.displayName ?? user?.email ?? "U").charAt(0).toUpperCase();

  // Load profile and create conversation in parallel on mount
  useEffect(() => {
    if (!user) return;
    createConversation(user.uid, "New conversation")
      .then(setConversationId)
      .catch(console.error);
    getUserProfile(user.uid)
      .then(setUserProfile)
      .catch(console.error);
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const startNewChat = async () => {
    isFirstUserMessage.current = true;
    firstSymptom.current = null;
    setMessages([makeWelcome("New conversation started. How can I help you today?")]);
    if (!user) return;
    createConversation(user.uid, "New conversation")
      .then(setConversationId)
      .catch(console.error);
  };

  const send = async (text: string, isVoice = false) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text.trim(), isVoice, ts: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    if (firstSymptom.current === null) firstSymptom.current = text.trim();

    if (conversationId) {
      // Set conversation title from first user message
      if (isFirstUserMessage.current) {
        isFirstUserMessage.current = false;
        updateConversation(conversationId, text.trim().slice(0, 60)).catch(console.error);
      }
      // Persist user message (fire-and-forget — UI already updated)
      addMessage(conversationId, { role: "user", content: text.trim(), isVoice }).catch(console.error);
    }

    const history = messages.map(m => ({ role: m.role, content: m.content }));

    let response: TriageResponse;
    try {
      if (checkEmergencyFlags(text)) {
        response = {
          summary: "EMERGENCY: Your symptoms require immediate medical attention. Do not wait.",
          possible_causes: ["Cardiac emergency", "Severe respiratory distress", "Other life-threatening condition"],
          questions_to_ask: [],
          urgency_level: "EMERGENCY",
          recommended_action: [
            "Go to the nearest hospital emergency room IMMEDIATELY",
            "Call emergency services: 112 (national) or 767 (Lagos)",
            "Do NOT drive yourself — get someone to take you or call an ambulance",
            "Sit upright and stay calm while waiting for help",
          ],
          warnings: ["⚠️ This is a medical emergency. Do not delay seeking care.", "Every minute matters — call 112 now."],
          disclaimer: "Care4Me has detected emergency symptoms. Seek immediate professional medical care. Emergency: 112",
        };
      } else {
        response = await triageSymptoms(text, history, userProfile ?? undefined);
      }
    } catch {
      setLoading(false);
      return;
    }

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: response.summary,
      response,
      ts: new Date(),
      agentsUsed: AGENTS,
    };

    // Persist assistant message
    if (conversationId) {
      addMessage(conversationId, { role: "assistant", content: response.summary, response, agentsUsed: AGENTS }).catch(console.error);
      if (user) {
        const schedule = followUpActionFor(response.urgency_level) === "upsert"
          ? upsertFollowUp(user.uid, {
              conversationId,
              urgency: response.urgency_level,
              summary: response.summary,
              firstSymptom: firstSymptom.current ?? text.trim(),
            })
          : cancelFollowUp(user.uid, conversationId);
        schedule.catch(console.error);
      }
    }

    setMessages(prev => [...prev, assistantMsg]);
    setLoading(false);
  };

  // Arriving from a "Same / Worse" check-in (possibly while already on /chat, so this keys on the query param):
  // start a fresh conversation, show the earlier assessment, then re-triage automatically.
  useEffect(() => {
    if (!user || !followUpParam || handledFollowUp.current === followUpParam) return;
    const id = followUpParam;
    handledFollowUp.current = id;
    router.replace("/chat");
    getFollowUp(user.uid, id)
      .then(async fu => {
        if (!fu || (fu.status !== "same" && fu.status !== "worse")) return;
        const cid = await createConversation(user.uid, "Follow-up");
        isFirstUserMessage.current = true;
        firstSymptom.current = fu.firstSymptom;
        setConversationId(cid);
        setMessages([
          makeWelcome("Let's check how you're doing since last time."),
          {
            id: `followup-${fu.id}`,
            role: "assistant",
            content: `Earlier assessment (${fu.createdAt.toLocaleDateString("en-NG")}): ${fu.summary}`,
            ts: new Date(),
          },
        ]);
        setPendingSend(buildFollowUpMessage(fu, fu.status));
      })
      .catch(console.error);
  }, [user, followUpParam, router]);

  // Sent from an effect so it runs with the render that already has the follow-up conversation and messages.
  useEffect(() => {
    if (!pendingSend || !conversationId || loading) return;
    const text = pendingSend;
    setPendingSend(null);
    send(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSend, conversationId, loading]);

  const downloadSummaryFor = (messageId: string) => {
    const idx = messages.findIndex(m => m.id === messageId);
    const target = messages[idx];
    if (!target?.response) return Promise.resolve();
    const symptoms = messages.slice(0, idx).filter(m => m.role === "user").map(m => m.content);
    return downloadClinicSummary({ profile: userProfile, response: target.response, symptoms, generatedAt: new Date() });
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-veil/5 flex-shrink-0">
          <div>
            <h1 className="font-display font-semibold text-clay text-lg">AI Health Chat</h1>
            <p className="text-xs font-body text-clay/30 flex items-center gap-1.5 mt-0.5">
              <Zap size={11} className="text-forest-400" />
              5-agent pipeline · Emergency detection active
            </p>
          </div>
          <button onClick={startNewChat} aria-label="New chat"
            className="flex items-center gap-2 flex-shrink-0 whitespace-nowrap glass border border-veil/8 hover:border-veil/15 text-clay/60 hover:text-clay px-4 py-2 rounded-xl text-xs font-body transition-all">
            <Plus size={13} />
            <span className="hidden sm:inline">New chat</span>
          </button>
        </div>

        {/* Seasonal risk banner on a fresh chat */}
        {messages.length <= 1 && (() => {
          const top = getSeasonalRisks(new Date(), userProfile?.state || undefined)[0];
          return top ? (
            <Link href="/tips"
              className="flex items-center gap-2 px-6 py-2 border-b border-veil/5 text-xs font-body text-clay/50 hover:text-clay/80 transition-colors flex-shrink-0">
              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${top.level === "high" ? "bg-red-500" : "bg-amber-500"}`} />
              Seasonal risk: <span className="font-semibold text-clay/70">{top.risk.title}</span>
              <span className="text-forest-400 ml-auto">Tap for tips →</span>
            </Link>
          ) : null;
        })()}

        {/* Agent status */}
        <AgentStatus active={loading} />

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 chat-in ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold flex-shrink-0 mt-0.5 ${
                msg.role === "assistant"
                  ? "bg-gradient-to-br from-forest-500 to-forest-700 text-white shadow-lg shadow-forest-900/50"
                  : "bg-gradient-to-br from-gold/30 to-amber-700/30 border border-gold/20 text-gold"
              }`}>
                {msg.role === "assistant" ? "C4" : userInitial}
              </div>

              <div className={`max-w-[82%] space-y-2 ${msg.role === "user" ? "items-end" : ""}`}>
                {msg.role === "user" ? (
                  <div className="bg-forest-600/40 border border-forest-500/30 rounded-2xl rounded-tr-sm px-4 py-3 text-sm font-body text-clay/90 leading-relaxed">
                    {msg.isVoice && <Mic size={11} className="inline mr-1 text-forest-400" />}
                    {msg.content}
                  </div>
                ) : (
                  msg.response
                    ? <ResponseCard response={msg.response} agents={msg.agentsUsed}
                        onDownloadSummary={() => downloadSummaryFor(msg.id)} />
                    : (
                      <div className="glass border border-veil/8 rounded-2xl rounded-tl-sm px-4 py-3 text-sm font-body text-clay/70 leading-relaxed">
                        {msg.content}
                      </div>
                    )
                )}
                <p className="text-xs font-mono text-clay/20 px-1 flex items-center gap-1">
                  <Clock size={10} />
                  {msg.ts.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center text-xs font-display font-bold text-white flex-shrink-0">C4</div>
              <div className="glass border border-veil/8 rounded-2xl rounded-tl-sm px-5 py-4">
                <div className="flex gap-1.5">
                  {[0,1,2].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full bg-forest-400 typing-dot" />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-hide">
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => send(s)}
                className="flex-shrink-0 text-xs font-body text-clay/50 hover:text-clay/80 glass border border-veil/8 hover:border-veil/15 px-3 py-2 rounded-xl transition-all">
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="px-4 pb-3 lg:pb-4 border-t border-veil/5 pt-3 flex-shrink-0">
          <div className="flex gap-2 items-end">
            <button onClick={() => setListening(!listening)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                listening ? "bg-red-500/20 border border-red-500/40 text-red-400 animate-pulse" : "glass border border-veil/8 text-clay/40 hover:text-clay/70"
              }`}>
              {listening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>

            <div className="flex-1 glass border border-veil/8 rounded-2xl overflow-hidden focus-within:border-forest-500/40 transition-all">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                }}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }}}
                placeholder={listening ? "Listening..." : "Describe your symptoms..."}
                rows={1}
                disabled={loading}
                className="w-full bg-transparent px-4 py-3 text-base lg:text-sm font-body text-clay placeholder-clay/25 resize-none outline-none max-h-32 leading-relaxed"
              />
            </div>

            <button onClick={() => send(input)} disabled={!input.trim() || loading}
              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                input.trim() && !loading ? "bg-forest-500 hover:bg-forest-400 text-white shadow-lg shadow-forest-900/50" : "glass border border-veil/5 text-clay/20 cursor-not-allowed"
              }`}>
              <Send size={15} />
            </button>
          </div>
          <p className="text-center text-xs font-body text-clay/20 mt-2">
            Care4Me is not a doctor · Emergency: <span className="font-mono text-red-400/60">112</span>
          </p>
        </div>
      </div>
    </AppLayout>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatView />
    </Suspense>
  );
}
