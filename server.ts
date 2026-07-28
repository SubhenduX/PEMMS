import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper to initialize Gemini API
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// AI Diagnosis API Endpoint
app.post("/api/ai/diagnose", async (req, res) => {
  try {
    const { machineName, makeModel, failureMode, description } = req.body;
    
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({
        success: true,
        aiProvided: false,
        rootCause: "Standard mechanical/electrical fatigue or operational stress.",
        recommendedSteps: [
          "1. Inspect electrical power supply and safety interlocks.",
          "2. Check hydraulic/pneumatic pressure levels.",
          "3. Examine wear on drive belts, bearings, and seals.",
          "4. Verify alignment and clear debris from moving components."
        ],
        recommendedParts: ["Standard Seal Kit", "Replacement Drive Belt", "Relay / Fuse"],
        preventativeTips: "Perform weekly lubrication checks and tighten mounting bolts during PM."
      });
    }

    const prompt = `You are an expert Senior Plant Maintenance & Reliability Engineer.
Analyze this industrial equipment breakdown and provide structured diagnostic advice:
- Machine Name: ${machineName || "Industrial Machine"}
- Make / Model: ${makeModel || "Standard"}
- Reported Failure Mode: ${failureMode || "Unspecified"}
- Detailed Problem Description: ${description || "Machine stopped operating"}

Provide a JSON object response with exact structure:
{
  "rootCause": "Most likely 1-2 sentence technical root cause hypothesis",
  "recommendedSteps": ["Step 1...", "Step 2...", "Step 3...", "Step 4..."],
  "recommendedParts": ["Part Name 1", "Part Name 2"],
  "preventativeTips": "Specific maintenance recommendation to prevent recurrence"
}
Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);

    return res.json({
      success: true,
      aiProvided: true,
      ...data
    });
  } catch (err: any) {
    console.error("AI Diagnosis Error:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to generate AI diagnosis",
      details: err.message
    });
  }
});

// AI Chat Assistant API
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, context } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        reply: "Gemini API key is not configured. Here is standard maintenance guidance: Make sure to verify power supply, check hydraulic pressure, inspect safety interlocks, and log HMR readings regularly."
      });
    }

    const systemInstruction = `You are "PEMMS AI", an intelligent plant engineering and maintenance management AI assistant for manufacturing facility engg.subhendu.co.in.
Provide concise, actionable, engineering-grade advice on machine troubleshooting, PM planning, MTTR/MTBF optimization, root cause analysis (5-Why, Fishbone), and plant safety (LOTO, EHS).
Context: ${JSON.stringify(context || {})}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${systemInstruction}\n\nUser Question: ${message}`
    });

    return res.json({
      reply: response.text || "No response received."
    });
  } catch (err: any) {
    console.error("AI Chat Error:", err);
    return res.status(500).json({ error: "Failed to communicate with AI assistant." });
  }
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "PEMMS CMMS API", time: new Date().toISOString() });
});

// Vite Middleware Integration
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PEMMS Server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
