import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));

// Lazy initialize Gemini API client to prevent crashing if GEMINI_API_KEY is not defined at boot
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// -----------------------------------------------------------------------------
// API ENDPOINTS
// -----------------------------------------------------------------------------

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Chat assistant endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, userProfile } = req.body;
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Invalid messages array" });
      return;
    }

    const ai = getAIClient();
    
    // System instruction for citizen service form helper
    const systemPrompt = `You are the "Smart Form Assistant", a helpful AI Chat Assistant built for the "Self Fill Forms" application. 
Your goal is to assist citizens with filling forms, determining eligibility, identifying required documents, and answering FAQs about services like Income Certificate, Residence Certificate, Caste Certificate, State Scholarship, Birth Certificate, Death Certificate, Pension Services, and Student Services.

IMPORTANT RULES:
1. Always state clearly that: "This application is an independent form assistance platform and is not affiliated with, endorsed by, or operated by any government department."
2. DO NOT use terms like "Official Government Service" or "Government Portal". We are an independent assistant helper.
3. Keep your response in plain text or standard markdown formatting.
4. Respond in the requested or conversational language (English, Hindi, or Odia).
5. Only provide text responses. No audio or voice references.
6. The user profile is: ${JSON.stringify(userProfile || {})}. If relevant, suggest how their profile coordinates with the service requirements.

Formulate a concise, clear, and action-oriented response to assist the user.`;

    const chatContents = messages.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    // Generate content
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        ...chatContents
      ],
    });

    const reply = result.text || "I apologize, but I could not process that request. Let me know how I can help with your forms.";
    res.json({ reply });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    res.status(500).json({ 
      error: "Failed to generate response. Please ensure your Gemini API key is configured.",
      details: error.message 
    });
  }
});

// Profile / Form Completeness & Suggestions Endpoint
app.post("/api/analyze", async (req, res) => {
  try {
    const { userProfile, formFields, serviceId, serviceName } = req.body;
    
    const ai = getAIClient();

    const analysisPrompt = `Analyze the completeness and correctness of the user's data for the service "${serviceName || 'Profile Setup'}".
    
User Profile: ${JSON.stringify(userProfile || {})}
Form Fields: ${JSON.stringify(formFields || {})}
Service ID: ${serviceId || 'none'}

Please perform three tasks and return a JSON response containing:
1. "score": An integer from 0 to 100 representing how complete the profile/form is for this service.
2. "suggestions": An array of strings with helpful, specific suggestions on what information is missing or could be improved.
3. "documentChecklist": An array of objects with { "name": string, "status": "available" | "missing" | "needs_update", "reason": string } corresponding to documents they need for this service and whether their profile/vault seems to contain them based on the uploaded data.
4. "potentialErrors": An array of strings highlighting any obvious formatting errors (e.g., phone length, incorrect dates, mismatch between address and state, etc.).

Return ONLY valid JSON. No markdown backticks, no text wrapping. Just raw JSON starting with { and ending with }.`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: analysisPrompt }] }],
    });

    let rawText = result.text || "{}";
    // Clean markdown code blocks if the model outputs them
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();

    try {
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch {
      res.json({
        score: 65,
        suggestions: ["Ensure all mandatory fields like Full Name, DOB, and Address are filled.", "Check your document vault for Aadhaar Verification."],
        documentChecklist: [],
        potentialErrors: []
      });
    }
  } catch (error: any) {
    console.error("Gemini Analysis API Error:", error);
    res.status(500).json({ 
      error: "Failed to perform analysis. Please check your Gemini API configuration.",
      details: error.message 
    });
  }
});

// -----------------------------------------------------------------------------
// VITE / STATIC SERVING
// -----------------------------------------------------------------------------
async function startServer() {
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
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
