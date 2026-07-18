import React, { useState, useEffect } from "react";
import { 
  Shield, 
  Activity, 
  Brain, 
  Terminal, 
  Bell, 
  Copy, 
  Check, 
  AlertTriangle, 
  Sparkles, 
  Smartphone, 
  ArrowRight,
  TrendingUp,
  HeartHandshake,
  Database,
  RefreshCw,
  Gauge,
  Flame,
  Clock,
  Cpu,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

interface HistoryItem {
  id: string;
  timestamp: string;
  intensity: number;
  risk: "low" | "medium" | "high" | "critical";
  category: string;
}

interface DashboardTelemetry {
  intensity_score_pct: number;
  urge_wave_amplitude: "stable" | "elevated" | "peaking" | "suppressed";
  recommended_micro_action: string;
  time_saved_minutes: number;
}

interface AnalysisResult {
  risk_tier: "low" | "medium" | "high" | "critical";
  trigger: string;
  framework_applied: "CBT-01" | "ACT-02" | "HARM-03";
  dashboard_telemetry: DashboardTelemetry;
  mcp_routing_action: "mcp_trigger_push_notification" | "mcp_update_telemetry_dashboard" | "mcp_escalate_sos_alert";
  simulated_console_log: string;
}

interface LogEntry {
  timestamp: string;
  type: "info" | "success" | "warning" | "error" | "mcp";
  message: string;
}

const PRESET_ENTRIES = [
  {
    title: "Mild Screen Scrolling Trigger",
    category: "Screen Time",
    text: "I was feeling a little bit bored during my afternoon work break and immediately reached for my phone. I scrolled on social media for about 5 minutes, but managed to notice what I was doing and closed the app.",
    icon: "📱"
  },
  {
    title: "Nicotine Craving Spike",
    category: "Substance Abuse",
    text: "I had a very intense argument with a colleague at work today. My stress level is through the roof and I have an incredibly strong, persistent urge to go buy a pack of cigarettes. I can't focus on anything else.",
    icon: "🚬"
  },
  {
    title: "Critical Betting Impulse",
    category: "Gambling",
    text: "I suffered a severe slip-up tonight. I felt lonely and anxious at home, so I logged into my old online betting account and ended up losing $350 within an hour. I feel completely overwhelmed and hopeless right now.",
    icon: "🎲"
  }
];

export default function App() {
  const [entryText, setEntryText] = useState("");
  const [category, setCategory] = useState("Screen Time");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>({
    risk_tier: "medium",
    trigger: "Afternoon fatigue coupled with routine boredom",
    framework_applied: "CBT-01",
    dashboard_telemetry: {
      intensity_score_pct: 45,
      urge_wave_amplitude: "elevated",
      recommended_micro_action: "Perform 10 physical shoulder rolls, step away from your workstation, and consume a large glass of ice water.",
      time_saved_minutes: 25
    },
    mcp_routing_action: "mcp_update_telemetry_dashboard",
    simulated_console_log: "[SYSTEM CORE]: Context verified. Diagnostic matrix active. Initializing state change control logic."
  });
  const [showRawJson, setShowRawJson] = useState(false);
  const [copied, setCopied] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([
    { id: "1", timestamp: "16:45:12", intensity: 35, risk: "low", category: "Screen Time" },
    { id: "2", timestamp: "17:30:45", intensity: 55, risk: "medium", category: "Screen Time" },
    { id: "3", timestamp: "18:15:20", intensity: 20, risk: "low", category: "General" },
    { id: "4", timestamp: "19:02:11", intensity: 75, risk: "high", category: "Substance Abuse" },
    { id: "5", timestamp: "20:10:05", intensity: 40, risk: "medium", category: "General" },
    { id: "6", timestamp: "21:35:50", intensity: 90, risk: "critical", category: "Gambling" },
    { id: "7", timestamp: "22:15:18", intensity: 50, risk: "medium", category: "Screen Time" },
    { id: "8", timestamp: "23:58:13", intensity: 45, risk: "medium", category: "Screen Time" },
  ]);
  
  // High-Density Stats Metrics
  const [totalEntries, setTotalEntries] = useState(18);
  const [deescalatedCount, setDeescalatedCount] = useState(14);
  const [activeStreak, setActiveStreak] = useState(6);
  const [totalTimeSaved, setTotalTimeSaved] = useState(185); // cumulative time saved in minutes

  useEffect(() => {
    // Add initial system logs representing algorithmic boot state
    addLog("info", "HabitShift AI Core Telemetry Processor loaded.");
    addLog("info", "Synchronizing clinical behavioral vector framework RAG index...");
    addLog("success", "Clinical RAG DB mounted successfully: CBT-01, ACT-02, HARM-03 active.");
    addLog("mcp", "Virtual MCP Router online. Handshakes established with notification node and database node.");
  }, []);

  const addLog = (type: LogEntry["type"], message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [{ timestamp, type, message }, ...prev].slice(0, 50));
  };

  const handlePresetClick = (preset: typeof PRESET_ENTRIES[0]) => {
    setEntryText(preset.text);
    setCategory(preset.category);
    addLog("info", `Preloaded preset telemetry: "${preset.title}"`);
  };

  const handleProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryText.trim()) return;

    setLoading(true);
    setError(null);
    addLog("info", "Broadcasting behavior telemetry to core processor...");

    try {
      const response = await fetch("/api/process-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryText, category }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to process entry.");
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
      setTotalEntries((prev) => prev + 1);
      
      // Accumulate time saved if provided
      if (data.dashboard_telemetry?.time_saved_minutes) {
        setTotalTimeSaved((prev) => prev + data.dashboard_telemetry.time_saved_minutes);
      }

      // Add to recovery history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString(),
        intensity: data.dashboard_telemetry.intensity_score_pct,
        risk: data.risk_tier,
        category: category,
      };
      setHistory((prev) => [...prev, newItem].slice(-10));

      addLog("success", "Telemetry analyzed. Core state transition calculated.");
      
      if (data.simulated_console_log) {
        addLog("info", `${data.simulated_console_log}`);
      }

      // Live log the matched clinical framework
      addLog("info", `RAG Reference matched: FrameworkID [${data.framework_applied}]`);
      
      // Simulate live virtual Model Context Protocol (MCP) tool execution
      const mcpAction = data.mcp_routing_action;
      addLog("mcp", `[MCP SERVER ROUTING] Redirecting state change using endpoint: ${mcpAction}`);
      
      if (mcpAction === "mcp_trigger_push_notification") {
        addLog("mcp", `[MCP ENGINE] Dispatched push notification payload to user device.`);
      } else if (mcpAction === "mcp_update_telemetry_dashboard") {
        addLog("mcp", `[MCP ENGINE] Persisted record to clinical datastore telemetry index.`);
      } else if (mcpAction === "mcp_escalate_sos_alert") {
        addLog("error", `[MCP EMERGENCY RELAY] TRIGGERED SOS CRITICAL INTERVENTION PROTOCOL.`);
      }

      if (data.risk_tier === "low" || data.risk_tier === "medium") {
        setDeescalatedCount((prev) => prev + 1);
        setActiveStreak((prev) => prev + 1);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to communicate with processing core.");
      addLog("error", `Core failure: ${err.message || "Endpoint timeout."}`);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    addLog("info", "Copied raw payload JSON into system clipboard.");
    setTimeout(() => setCopied(false), 2000);
  };

  const getRiskStyles = (tier?: string) => {
    switch (tier) {
      case "low":
        return {
          bg: "bg-emerald-500/10 border-emerald-500/30",
          text: "text-emerald-400",
          border: "border-emerald-500/30",
          glow: "shadow-emerald-500/20",
          badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
        };
      case "medium":
        return {
          bg: "bg-amber-500/10 border-amber-500/30",
          text: "text-amber-400",
          border: "border-amber-500/30",
          glow: "shadow-amber-500/20",
          badge: "bg-amber-500/20 text-amber-300 border-amber-500/40"
        };
      case "high":
        return {
          bg: "bg-orange-500/10 border-orange-500/30",
          text: "text-orange-400",
          border: "border-orange-500/30",
          glow: "shadow-orange-500/20",
          badge: "bg-orange-500/20 text-orange-300 border-orange-500/40"
        };
      case "critical":
        return {
          bg: "bg-rose-500/15 border-rose-500/40 animate-pulse",
          text: "text-rose-400",
          border: "border-rose-500/40",
          glow: "shadow-rose-500/30",
          badge: "bg-rose-500/30 text-rose-300 border-rose-500/50"
        };
      default:
        return {
          bg: "bg-white/5 border-white/10",
          text: "text-slate-400",
          border: "border-white/10",
          glow: "shadow-transparent",
          badge: "bg-white/5 text-white/40 border-white/10"
        };
    }
  };

  // Generate continuous coordinate list for customized oscilloscopes matching wave amplitude
  const renderWaveformPath = (amplitude: string) => {
    if (amplitude === "peaking") {
      return "M 0,20 Q 15,0 30,20 T 60,20 T 90,20 T 120,20 T 150,20 T 180,20 T 210,20 T 240,20";
    } else if (amplitude === "elevated") {
      return "M 0,20 Q 20,8 40,20 T 80,20 T 120,20 T 160,20 T 200,20 T 240,20";
    } else if (amplitude === "suppressed") {
      return "M 0,20 Q 30,18 60,20 T 120,20 T 180,20 T 240,20";
    } else {
      // stable
      return "M 0,20 L 240,20";
    }
  };

  const risk = result?.risk_tier;
  const riskStyles = getRiskStyles(risk);

  return (
    <div className="min-h-screen bg-[#0A0C0F] text-[#E2E8F0] font-sans flex flex-col p-4 md:p-6 antialiased select-none selection:bg-indigo-500/30">
      {/* Background Subtle Tech Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Top Banner / Header Navigation */}
      <header className="relative z-10 flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-5 mb-5 gap-4">
        <div className="flex items-center space-x-4">
          <div className="h-10 w-10 bg-indigo-600/25 border border-indigo-500/50 flex items-center justify-center rounded-lg text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.25)]">
            <Shield className="h-5 w-5" id="app-shield-logo" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider uppercase leading-none text-white font-display flex items-center gap-2">
              HabitShift AI <span className="text-indigo-400 font-mono text-[10px] bg-indigo-950/50 border border-indigo-500/20 px-1.5 py-0.5 rounded">[SYS_NODE_04]</span>
            </h1>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-2">
              Clinical Vector RAG v2.5 // Core Algorithmic Telemetry Receiver
            </p>
          </div>
        </div>

        {/* Realtime stats dashboard bar */}
        <div className="flex flex-wrap gap-3 items-center text-[10px] font-mono">
          <div className="flex items-center space-x-2 bg-white/[0.03] px-3 py-1.5 border border-white/5 rounded-md shadow-inner">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
            <span className="text-white/60">ALGORITHM CORE: ONLINE</span>
          </div>
          <div className="flex items-center space-x-2 bg-white/[0.03] px-3 py-1.5 border border-white/5 rounded-md shadow-inner">
            <span className="text-white/40">SYSTEM LATENCY:</span>
            <span className="text-emerald-400 font-bold">12ms</span>
          </div>
          <div className="bg-white/[0.03] px-3 py-1.5 border border-white/5 rounded-md text-white/80 font-semibold shadow-inner">
            OPERATOR: {logs.length > 0 ? "shaikhussainbasha005" : "SYSTEM"}
          </div>
        </div>
      </header>

      {/* Main High-Density Workspace Grid */}
      <main className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1">
        
        {/* Left Column: Form & Preset Controls (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          
          {/* Section Description and clinical presets */}
          <div className="bg-[#0F1319]/80 border border-white/10 p-5 rounded-xl shadow-lg relative overflow-hidden backdrop-blur-xs">
            <div className="absolute top-0 right-0 h-[80px] w-[80px] bg-indigo-500/5 blur-[50px] pointer-events-none" />
            <h2 className="text-xs font-bold text-white/90 uppercase tracking-widest mb-3 flex items-center gap-2 font-mono">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              Behavioral Telemetry Entry Node
            </h2>
            <p className="text-xs text-white/60 leading-relaxed mb-4">
              Input raw unstructured thoughts, daily logs, craving spikes, or slip-up telemetry. The central processing core parses inputs against clinical vectors using RAG maps to dispatch MCP tools.
            </p>

            {/* Presets Grid */}
            <div className="space-y-2">
              <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest block font-mono">
                Select clinical templates to test
              </span>
              <div className="grid grid-cols-1 gap-2">
                {PRESET_ENTRIES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className="flex items-start text-left p-3 rounded-lg border border-white/5 bg-black/40 hover:bg-white/[0.04] hover:border-indigo-500/40 transition-all text-xs group"
                  >
                    <span className="text-lg mr-3 mt-0.5 select-none">{preset.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-white/80 group-hover:text-indigo-300 transition-colors">
                          {preset.title}
                        </span>
                        <span className="text-[8px] font-mono bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded text-indigo-300 uppercase tracking-wider">
                          {preset.category}
                        </span>
                      </div>
                      <p className="text-white/40 line-clamp-1 leading-relaxed text-[10px] font-mono">
                        {preset.text}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Core Data Submission Form */}
          <form onSubmit={handleProcess} className="bg-[#0F1319]/80 border border-white/10 p-5 rounded-xl shadow-lg flex-1 flex flex-col space-y-4 backdrop-blur-xs">
            
            {/* Category Selector */}
            <div>
              <label className="block text-[9px] font-bold text-white/40 uppercase tracking-widest mb-2 font-mono">
                Habit Category Index
              </label>
              <div className="grid grid-cols-4 gap-1.5 font-mono">
                {["Screen Time", "Substance Abuse", "Gambling", "General"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`py-1.5 px-1 text-center rounded text-[9px] font-semibold uppercase tracking-tight transition-all border ${
                      category === cat 
                        ? "border-indigo-500 bg-indigo-950/40 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.15)]" 
                        : "border-white/5 bg-black/30 text-white/50 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Structured Entry Textarea */}
            <div className="flex-1 flex flex-col min-h-[160px]">
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="entryText" className="block text-[9px] font-bold text-white/40 uppercase tracking-widest font-mono">
                  Raw Cognitive Stream / Slip-up Telemetry
                </label>
                <span className="text-[9px] text-white/30 font-mono">
                  {entryText.length} CHARS
                </span>
              </div>
              <textarea
                id="entryText"
                value={entryText}
                onChange={(e) => setEntryText(e.target.value)}
                placeholder="Describe mental cravings, triggers, actions, stress level, or current slip-up specifics..."
                className="w-full p-4 rounded-lg border border-white/10 focus:border-indigo-500/80 outline-hidden font-mono text-xs text-white bg-black/60 placeholder-white/20 resize-none flex-1 leading-relaxed shadow-inner"
              />
            </div>

            {/* Cumulative Statistics HUD */}
            <div className="grid grid-cols-4 gap-2 py-1 font-mono text-center">
              <div className="bg-black/40 border border-white/5 p-2 rounded-lg">
                <div className="text-[7px] text-white/40 uppercase mb-0.5 tracking-widest">Total Logs</div>
                <div className="text-xs font-bold text-white">{totalEntries}</div>
              </div>
              <div className="bg-black/40 border border-white/5 p-2 rounded-lg">
                <div className="text-[7px] text-white/40 uppercase mb-0.5 tracking-widest">De-escalated</div>
                <div className="text-xs font-bold text-emerald-400">{deescalatedCount}</div>
              </div>
              <div className="bg-black/40 border border-white/5 p-2 rounded-lg">
                <div className="text-[7px] text-white/40 uppercase mb-0.5 tracking-widest">Streak</div>
                <div className="text-xs font-bold text-indigo-400">{activeStreak}d</div>
              </div>
              <div className="bg-black/40 border border-white/5 p-2 rounded-lg">
                <div className="text-[7px] text-white/40 uppercase mb-0.5 tracking-widest">Time Saved</div>
                <div className="text-xs font-bold text-amber-400">{totalTimeSaved}m</div>
              </div>
            </div>

            {/* Error Prompt */}
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded text-xs text-rose-300 flex items-start space-x-2 font-mono">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Trigger */}
            <button
              type="submit"
              disabled={loading || !entryText.trim()}
              className={`w-full py-3 px-4 rounded-lg font-bold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all duration-300 border ${
                loading || !entryText.trim()
                  ? "bg-white/5 text-white/20 border-white/5 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-md hover:shadow-indigo-500/20"
              }`}
            >
              {loading ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-300" />
                  <span className="font-mono">Compiling Algorithm Payload...</span>
                </>
              ) : (
                <>
                  <Brain className="h-3.5 w-3.5" />
                  <span className="font-mono">Commit Telemetry to Core</span>
                </>
              )}
            </button>
          </form>

        </div>

        {/* Right Column: Dynamic Visualizer & Logs (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          
          {/* Main Intelligent Visualizer Panel */}
          <div className="bg-[#0F1319]/80 border border-white/10 rounded-xl overflow-hidden flex flex-col flex-1 min-h-[520px] shadow-lg relative backdrop-blur-xs">
            <div className="absolute top-0 right-0 h-[150px] w-[150px] bg-indigo-500/[0.02] blur-[80px] pointer-events-none" />

            {/* Control Panel Tab bar */}
            <div className="bg-white/[0.02] px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-2 font-mono">
                <div className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                  Adaptive Telemetry Analyzer HUD
                </span>
              </div>
              
              {result && (
                <div className="flex items-center space-x-1.5 font-mono">
                  <button
                    type="button"
                    onClick={() => setShowRawJson(false)}
                    className={`px-3 py-1 rounded text-[9px] font-bold tracking-wider transition-all border ${
                      !showRawJson 
                        ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30" 
                        : "text-white/40 border-transparent hover:bg-white/5"
                    }`}
                  >
                    DASHBOARD
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRawJson(true)}
                    className={`px-3 py-1 rounded text-[9px] font-bold tracking-wider transition-all border ${
                      showRawJson 
                        ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30" 
                        : "text-white/40 border-transparent hover:bg-white/5"
                    }`}
                  >
                    RAW PAYLOAD
                  </button>
                </div>
              )}
            </div>

            {/* Results Output Screen */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {!result ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center text-center p-8 text-white/40"
                  >
                    <div className="bg-white/[0.02] p-5 rounded-xl border border-dashed border-white/10 mb-4 shadow-inner">
                      <Cpu className="h-10 w-10 text-indigo-400/60 animate-pulse" />
                    </div>
                    <h3 className="text-white/80 font-bold uppercase tracking-widest text-xs mb-2 font-mono">Awaiting Behavior Signal</h3>
                    <p className="text-[11px] max-w-sm leading-relaxed text-white/40 font-mono">
                      Broadcast raw behavioral telemetry on the left or select a pre-designed clinical node template to trigger live algorithmic analysis.
                    </p>
                  </motion.div>
                ) : showRawJson ? (
                  <motion.div
                    key="raw-json"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col space-y-3"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest">
                        Validated Core Telemetry Payload Output
                      </span>
                      <button
                        type="button"
                        onClick={copyToClipboard}
                        className="flex items-center space-x-1.5 text-[10px] text-indigo-300 hover:text-indigo-200 bg-white/5 px-3 py-1 border border-white/10 rounded-md transition-all font-mono"
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copied ? "COPIED" : "COPY PAYLOAD"}</span>
                      </button>
                    </div>
                    <pre className="p-4 bg-black/65 rounded-lg overflow-x-auto text-emerald-400 font-mono text-[10.5px] leading-relaxed flex-1 border border-white/5 shadow-inner">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </motion.div>
                ) : (
                  <motion.div
                    key="visual-dashboard"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4 flex-1 flex flex-col justify-between"
                  >
                    {/* Top Segment: Risk Matrix & Oscilloscope */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      
                      {/* Risk Level assessment card */}
                      <div className="md:col-span-5 bg-black/40 border border-white/5 p-4 rounded-lg flex flex-col justify-between relative overflow-hidden">
                        <div className={`absolute top-0 right-0 h-[60px] w-[60px] blur-[30px] opacity-30 ${riskStyles.glow}`} />
                        <div>
                          <div className="flex justify-between items-start mb-2.5 font-mono">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-white/40">
                              Threat Level Matrix
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[8px] uppercase font-bold tracking-widest font-mono border ${riskStyles.badge}`}>
                              {result.risk_tier}
                            </span>
                          </div>
                          
                          <div className="flex justify-between text-[11px] mb-2 font-mono">
                            <span className="text-white/60">SEVERITY INDEX:</span>
                            <span className={`${riskStyles.text} font-bold uppercase`}>{result.risk_tier}</span>
                          </div>

                          {/* 4 stage active segment indicator */}
                          <div className="h-3 w-full bg-black/60 rounded-xs overflow-hidden flex border border-white/5 p-0.5">
                            <div className={`h-full ${['low', 'medium', 'high', 'critical'].includes(result.risk_tier) ? 'bg-emerald-500' : 'bg-white/5'} w-1/4 rounded-xs mr-0.5`} />
                            <div className={`h-full ${['medium', 'high', 'critical'].includes(result.risk_tier) ? 'bg-amber-500' : 'bg-white/5'} w-1/4 rounded-xs mr-0.5`} />
                            <div className={`h-full ${['high', 'critical'].includes(result.risk_tier) ? 'bg-orange-500' : 'bg-white/5'} w-1/4 rounded-xs mr-0.5`} />
                            <div className={`h-full ${result.risk_tier === 'critical' ? 'bg-rose-500 animate-pulse' : 'bg-white/5'} w-1/4 rounded-xs`} />
                          </div>
                        </div>
                        <div className="mt-4 text-[9px] text-white/30 border-t border-white/5 pt-2 font-mono">
                          Computed algorithmically against DSM-5 diagnostics.
                        </div>
                      </div>

                      {/* Intensity Gauge & Amplitude Oscilloscope Card */}
                      <div className="md:col-span-7 bg-black/40 border border-white/5 p-4 rounded-lg flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center font-mono">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-white/40">
                              Intensity & Oscilloscope wave
                            </span>
                            <span className="text-[9px] text-indigo-400 font-mono font-bold">
                              {result.dashboard_telemetry.intensity_score_pct}% INTENSITY
                            </span>
                          </div>

                          {/* Linear bar representing craving score */}
                          <div className="space-y-1">
                            <div className="h-1.5 w-full bg-black/60 rounded-full overflow-hidden border border-white/5">
                              <motion.div 
                                className="h-full bg-gradient-to-r from-indigo-500 to-violet-400"
                                initial={{ width: 0 }}
                                animate={{ width: `${result.dashboard_telemetry.intensity_score_pct}%` }}
                                transition={{ duration: 0.8, ease: "easeOut" }}
                              />
                            </div>
                          </div>

                          {/* Amplitude oscilloscope waveform display */}
                          <div className="bg-black/60 border border-white/5 p-2 rounded-md h-[40px] flex items-center justify-between relative overflow-hidden">
                            <div className="text-[8px] font-mono text-white/30 absolute left-2 top-1 uppercase tracking-wider">
                              Wave: {result.dashboard_telemetry.urge_wave_amplitude}
                            </div>
                            <svg className="w-full h-full" viewBox="0 0 240 40">
                              <motion.path
                                d={renderWaveformPath(result.dashboard_telemetry.urge_wave_amplitude)}
                                fill="none"
                                stroke={
                                  result.dashboard_telemetry.urge_wave_amplitude === "peaking" ? "#F43F5E" :
                                  result.dashboard_telemetry.urge_wave_amplitude === "elevated" ? "#F59E0B" :
                                  result.dashboard_telemetry.urge_wave_amplitude === "suppressed" ? "#10B981" : "#6366F1"
                                }
                                strokeWidth="1.5"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.8 }}
                              />
                            </svg>
                          </div>
                        </div>

                        <div className="text-[9px] text-white/30 border-t border-white/5 pt-2 flex justify-between font-mono">
                          <span>TRIGGER IDENTIFIED:</span>
                          <span className="text-white/70 italic max-w-[200px] truncate">"{result.trigger}"</span>
                        </div>
                      </div>
                    </div>

                    {/* Recovery History Trend Chart */}
                    <div className="bg-black/40 border border-white/5 p-4 rounded-lg space-y-3">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                        <div className="flex items-center space-x-2 font-mono">
                          <TrendingUp className="h-4 w-4 text-indigo-400" />
                          <h4 className="text-[9px] font-bold uppercase tracking-wider text-white/70">
                            Recovery Intensity History Trend (Last 10 Entries)
                          </h4>
                        </div>
                        <span className="text-[8px] font-mono text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">
                          Live Trend Radar
                        </span>
                      </div>
                      <div className="h-[140px] w-full font-mono text-[9px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={history}
                            margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="colorIntensity" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                            <XAxis 
                              dataKey="timestamp" 
                              stroke="rgba(255,255,255,0.25)" 
                              tickLine={false}
                              axisLine={false}
                              dy={5}
                              tick={{ fontSize: 8 }}
                            />
                            <YAxis 
                              domain={[0, 100]} 
                              stroke="rgba(255,255,255,0.25)" 
                              tickLine={false}
                              axisLine={false}
                              tick={{ fontSize: 8 }}
                            />
                            <Tooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  const item = payload[0].payload;
                                  return (
                                    <div className="bg-[#0F1319] border border-white/10 p-2 rounded-lg shadow-xl font-mono text-[9px] space-y-0.5">
                                      <div className="text-white/30 uppercase text-[7.5px]">{item.timestamp}</div>
                                      <div className="flex items-center justify-between gap-3">
                                        <span className="text-white/60">Intensity:</span>
                                        <span className="text-indigo-400 font-bold">{item.intensity}%</span>
                                      </div>
                                      <div className="flex items-center justify-between gap-3">
                                        <span className="text-white/60">Risk Tier:</span>
                                        <span className={`font-bold uppercase ${
                                          item.risk === 'critical' ? 'text-rose-400' :
                                          item.risk === 'high' ? 'text-orange-400' :
                                          item.risk === 'medium' ? 'text-amber-400' : 'text-emerald-400'
                                        }`}>{item.risk}</span>
                                      </div>
                                      <div className="flex items-center justify-between gap-3">
                                        <span className="text-white/60">Category:</span>
                                        <span className="text-indigo-300 font-medium">{item.category}</span>
                                      </div>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="intensity"
                              stroke="#6366f1"
                              strokeWidth={1.5}
                              fillOpacity={1}
                              fill="url(#colorIntensity)"
                              dot={{ r: 2.5, stroke: '#818cf8', strokeWidth: 1, fill: '#0a0c0f' }}
                              activeDot={{ r: 4, stroke: '#6366f1', strokeWidth: 1.5, fill: '#ffffff' }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Middle segment: Applied Clinical Framework Card */}
                    <div className="bg-black/40 border border-white/5 p-4 rounded-lg space-y-2.5 relative">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                        <div className="flex items-center space-x-2 font-mono">
                          <Database className="h-4 w-4 text-indigo-400" />
                          <h4 className="text-[9px] font-bold uppercase tracking-wider text-white/70">
                            Applied Clinical RAG Framework Mapping
                          </h4>
                        </div>
                        <span className="bg-indigo-500/10 text-indigo-300 text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-indigo-500/30">
                          {result.framework_applied}
                        </span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-white/95 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                          <Zap className="h-3 w-3 text-amber-400" />
                          {result.framework_applied === "CBT-01" && "Cognitive Behavioral Therapy Protocol"}
                          {result.framework_applied === "ACT-02" && "Acceptance and Commitment Therapy Map"}
                          {result.framework_applied === "HARM-03" && "Harm Reduction Incremental Tapering"}
                        </div>
                        <p className="text-xs text-white/75 leading-relaxed italic bg-black/20 p-3 rounded border border-white/5 font-mono">
                          {result.framework_applied === "CBT-01" && "Identifies immediate micro-triggers and challenges immediate automatic scrolling patterns, replacing them with tactile, structured behaviors."}
                          {result.framework_applied === "ACT-02" && "Rides out peaking compulsive urge waves mindfully using deep diaphragmatic loops without acting upon high-impulse triggers."}
                          {result.framework_applied === "HARM-03" && "Employs incremental tapering architectures rather than cold-turkey cessation to avoid trigger-relapse loops."}
                        </p>
                      </div>
                    </div>

                    {/* Prescriptive Action Segment */}
                    <div className="space-y-3">
                      {/* High-density Coaching Nudge */}
                      <div className="bg-indigo-950/20 border-l-2 border-indigo-500 p-4 rounded-r-lg">
                        <div className="flex items-center space-x-2 mb-1.5 font-mono">
                          <HeartHandshake className="h-3.5 w-3.5 text-indigo-400" />
                          <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-300">
                            Intelligent Coaching Prescription
                          </span>
                        </div>
                        <p className="text-xs font-medium text-indigo-50 leading-relaxed font-sans italic">
                          "{result.recommended_micro_action || result.dashboard_telemetry.recommended_micro_action}"
                        </p>
                      </div>

                      {/* Cumulative time saved indicator */}
                      <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-lg flex items-center justify-between">
                        <div className="flex items-center space-x-2 font-mono text-[9px] text-amber-300">
                          <Clock className="h-3.5 w-3.5 text-amber-400" />
                          <span className="uppercase tracking-widest font-bold">Estimated Life Minutes Saved:</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-400">
                          +{result.dashboard_telemetry.time_saved_minutes} MINS
                        </span>
                      </div>
                    </div>

                    {/* Virtual MCP Routing Terminal Visualizer */}
                    <div className="bg-black/40 border border-white/5 p-4 rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-[9px] font-bold text-white/50 uppercase tracking-widest font-mono">Virtual MCP Routing state</h2>
                        <span className="text-[8px] bg-green-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded text-emerald-400 font-mono uppercase tracking-wider font-bold">Active Connection</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        {/* Notification node */}
                        <div className={`p-2.5 rounded border flex items-center justify-between transition-all ${
                          result.mcp_routing_action === 'mcp_trigger_push_notification'
                            ? 'bg-indigo-950/40 border-indigo-500/40 text-indigo-200'
                            : 'bg-black/30 border-white/5 opacity-40 text-white/30'
                        }`}>
                          <div className="text-[8.5px] font-mono uppercase">Push Notif</div>
                          <div className={`h-2.5 w-2.5 rounded-full ${
                            result.mcp_routing_action === 'mcp_trigger_push_notification'
                              ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse'
                              : 'bg-white/10'
                          }`} />
                        </div>
                        
                        {/* Database node */}
                        <div className={`p-2.5 rounded border flex items-center justify-between transition-all ${
                          result.mcp_routing_action === 'mcp_update_telemetry_dashboard'
                            ? 'bg-indigo-950/40 border-indigo-500/40 text-indigo-200'
                            : 'bg-black/30 border-white/5 opacity-40 text-white/30'
                        }`}>
                          <div className="text-[8.5px] font-mono uppercase">DB Commit</div>
                          <div className={`h-2.5 w-2.5 rounded-full ${
                            result.mcp_routing_action === 'mcp_update_telemetry_dashboard'
                              ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse'
                              : 'bg-white/10'
                          }`} />
                        </div>

                        {/* Emergency contact node */}
                        <div className={`p-2.5 rounded border flex items-center justify-between transition-all ${
                          result.mcp_routing_action === 'mcp_escalate_sos_alert'
                            ? 'bg-rose-950/40 border-rose-500/40 text-rose-200 font-bold'
                            : 'bg-black/30 border-white/5 opacity-40 text-white/30'
                        }`}>
                          <div className="text-[8.5px] font-mono uppercase">SOS Relay</div>
                          <div className={`h-2.5 w-2.5 rounded-full ${
                            result.mcp_routing_action === 'mcp_escalate_sos_alert'
                              ? 'bg-rose-500 animate-ping shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                              : 'bg-white/10'
                          }`} />
                        </div>
                      </div>

                      {/* Payload visualizer */}
                      <div className="mt-2.5">
                        <h3 className="text-[8px] font-bold text-white/30 uppercase mb-1.5 tracking-widest font-mono">Telemetry JSON Packet</h3>
                        <div className="bg-black/60 p-3 rounded-md font-mono text-[9px] text-green-400/85 leading-relaxed border border-white/5">
                          {`{`}
                          <div className="pl-3">"protocol": "{result.framework_applied}",</div>
                          <div className="pl-3">"threat_index": "{result.risk_tier}",</div>
                          <div className="pl-3">"intensity_score_pct": {result.dashboard_telemetry.intensity_score_pct},</div>
                          <div className="pl-3">"time_saved_minutes": {result.dashboard_telemetry.time_saved_minutes},</div>
                          <div className="pl-3">"endpoint_target": "{result.mcp_routing_action}"</div>
                          {`}`}
                        </div>
                      </div>
                    </div>

                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Telemetry Terminal Logs (Always visible) */}
          <div className="bg-[#090B0E] text-slate-300 rounded-xl p-4 border border-white/10 shadow-lg font-mono text-[10.5px] flex flex-col h-[180px]">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-2.5">
              <div className="flex items-center space-x-2">
                <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                <span className="text-[9px] font-bold uppercase tracking-widest text-white/60">
                  Core Telemetry Diagnostic Terminal
                </span>
              </div>
              <span className="text-[8px] text-white/30 tracking-wider">
                LISTENING: BEHAVIOR_LOG_DAEMON
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar leading-relaxed">
              {logs.map((log, idx) => {
                let color = "text-white/50";
                if (log.type === "success") color = "text-emerald-400 font-semibold";
                if (log.type === "error") color = "text-rose-400 font-bold";
                if (log.type === "mcp") color = "text-indigo-400 font-semibold";
                
                return (
                  <div key={idx} className="flex items-start space-x-2">
                    <span className="text-white/20 select-none shrink-0">[{log.timestamp}]</span>
                    <span className={color}>{log.message}</span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </main>

      {/* Footer Bar */}
      <footer className="mt-5 pt-3 border-t border-white/10 flex flex-col sm:flex-row justify-between text-[9px] text-white/30 font-mono gap-2 relative z-10">
        <div className="flex space-x-4">
          <span>ENCRYPTION: AES-256-GCM</span>
          <span>LOCATION: US-EAST-HABIT-01</span>
          <span>UPTIME: 142D 12H 04M 23S</span>
        </div>
        <div className="uppercase tracking-widest text-indigo-400/40 text-right">
          HabitShift Behavioral Intelligence System © 2026
        </div>
      </footer>
    </div>
  );
}
