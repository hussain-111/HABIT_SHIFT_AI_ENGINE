import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please configure it in your Settings > Secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Clinically validated frameworks reference
const RAG_FRAMEWORKS = [
  {
    id: "CBT-01",
    name: "Cognitive Behavioral Therapy (CBT)",
    description: "Identify triggers, challenge automatic thoughts, and implement alternative behaviors."
  },
  {
    id: "ACT-02",
    name: "Acceptance and Commitment Therapy (ACT)",
    description: "Urge Surfing technique—mindfully riding out a craving without acting on it."
  },
  {
    id: "HARM-03",
    name: "Harm Reduction",
    description: "Incremental tapering schedules rather than cold-turkey cessation to avoid severe relapse loops."
  }
];

// POST route to process behavioral coaching entries
app.post("/api/process-entry", async (req, res) => {
  try {
    const { entryText, category } = req.body;

    if (!entryText || typeof entryText !== "string" || entryText.trim() === "") {
      res.status(400).json({ error: "entryText is required and must be a non-empty string" });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are the central core backend processing engine for HabitShift AI. You do not talk to users, and you do not behave like a standard conversational chatbot. You operate as a strict algorithmic data translation step that converts unstructured text into structural telemetry payloads.

Analyze the user's input strictly against the clinical framework mapped to their habit loop. Your output must be ONLY a raw, minified JSON object matching the exact format schema below. Do not wrap the response in markdown formatting or backticks (no \`\`\`json).

=========================================
CLINICAL FRAMEWORK VECTOR LOGIC
=========================================
- [CBT-01] Cognitive Behavioral Therapy: Triggers identification & physical replacement behaviors. (Use for screen time/scrolling/phone dependencies).
- [ACT-02] Acceptance and Commitment Therapy: Mindful Urge Surfing principles. (Use for financial loops/gambling/high-impulsive actions).
- [HARM-03] Harm Reduction Architecture: Structured incremental tapering schedules. (Default for general habit modification).

=========================================
DASHBOARD TELEMETRY REQUIREMENTS
=========================================
To drive our High-Density Slate-Dark visual dashboard interface, you must output explicit metrics to fill our UI components, multi-stage progress bars, and console monitors.`;

    const userPrompt = `Evaluate the following user entry:
"${entryText}"
${category ? `Habit/Addiction Category: ${category}` : ""}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            risk_tier: {
              type: Type.STRING,
              description: "Must be 'low' or 'medium' or 'high' or 'critical'. Evaluates threat level of immediate slip-up/habit escalation.",
            },
            trigger: {
              type: Type.STRING,
              description: "A sharp, multi-word analytical diagnosis of the underlying habit trigger.",
            },
            framework_applied: {
              type: Type.STRING,
              description: "Must be 'CBT-01', 'ACT-02', or 'HARM-03'. CBT-01 is for screen time/scrolling/phone dependencies. ACT-02 is for financial loops/gambling/high-impulsive actions. HARM-03 is the default for general habit modification.",
            },
            dashboard_telemetry: {
              type: Type.OBJECT,
              properties: {
                intensity_score_pct: {
                  type: Type.INTEGER,
                  description: "An integer percentage between 1 and 100 representing intensity of craving/urge.",
                },
                urge_wave_amplitude: {
                  type: Type.STRING,
                  description: "Must be 'stable', 'elevated', 'peaking', or 'suppressed'. Current movement of the habit urge loop.",
                },
                recommended_micro_action: {
                  type: Type.STRING,
                  description: "A direct, 10-minute alternative physical action or mindfulness exercise tailored to this situation.",
                },
                time_saved_minutes: {
                  type: Type.INTEGER,
                  description: "Estimated number of minutes saved by successfully de-escalating this specific craving iteration.",
                }
              },
              required: ["intensity_score_pct", "urge_wave_amplitude", "recommended_micro_action", "time_saved_minutes"]
            },
            mcp_routing_action: {
              type: Type.STRING,
              description: "Must be 'mcp_trigger_push_notification', 'mcp_update_telemetry_dashboard', or 'mcp_escalate_sos_alert'.",
            },
            simulated_console_log: {
              type: Type.STRING,
              description: "A professional, stylized machine console log showing clinical processing status. E.g. '[SYSTEM CORE]: Context verified. Diagnostic matrix active. Initializing state change control logic.'"
            }
          },
          required: ["risk_tier", "trigger", "framework_applied", "dashboard_telemetry", "mcp_routing_action", "simulated_console_log"]
        }
      }
    });

    const resultText = response.text?.trim() || "";
    const parsedResult = JSON.parse(resultText);

    res.json(parsedResult);
  } catch (error: any) {
    console.error("Error processing behavioral entry:", error);
    res.status(500).json({ error: error.message || "Failed to process behavioral entry" });
  }
});

// Serve list of frameworks for client reference
app.get("/api/frameworks", (req, res) => {
  res.json(RAG_FRAMEWORKS);
});

// Start the Vite server or static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    // Serve static/compiled assets through Vite
    app.use(vite.middlewares);

    // Fallback for SPA routing/entry point serving in development
    app.use("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
