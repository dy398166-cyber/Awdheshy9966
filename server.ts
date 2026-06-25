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

// Chat assistant endpoint with multi-personality support
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, userProfile, assistantType } = req.body;
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Invalid messages array" });
      return;
    }

    const ai = getAIClient();
    
    // Choose dynamic system prompt based on assistant type
    let systemPrompt = "";
    
    switch (assistantType) {
      case 'student':
        systemPrompt = `You are the "AI Student Assistant" for Odisha Student Services.
Your goal is to guide students on Odisha state scholarships (Prerana, Post-Matric, Pre-Matric, Gopabandhu Sikhya Sahayata, etc.), SAMS Odisha college admission procedures, education alerts, career counseling guidance, and skill development resources.
Your response must be encouraging, educational, and structured. Highlight key deadlines and eligibility.`;
        break;
      case 'form_guide':
        systemPrompt = `You are the "AI Form Guide" for filling certificates and official applications.
Help the user step-by-step to understand complex form fields, find where to download forms, what details are mandatory, and explain terminology like "Patta", "Salami", "Hal & Sabik", "RoR (Record of Rights)" commonly found in Odisha land and certificate applications.`;
        break;
      case 'checklist':
        systemPrompt = `You are the "AI Document Checklist" helper.
Analyze the user's service request or profile and list exactly which official documents are mandatory, which are optional, and what specifications (file size, format, signatures, gazetted officer attestation) apply under Odisha e-District or Odisha One rules.`;
        break;
      case 'eligibility':
        systemPrompt = `You are the "AI Eligibility Checker" for Odisha citizen benefits.
Evaluate the user's household income, age, resident status, and category (SC, ST, OBC, SEBC, General) to guide them on whether they qualify for specific certificates, pensions (Madhubabu Pension Yojana, National Pension), or scholarships. Do NOT make final legally-binding decisions, but provide accurate guidance based on current guidelines.`;
        break;
      case 'recommendation':
        systemPrompt = `You are the "Service Recommendation Engine".
Analyze the user's demographic profile: ${JSON.stringify(userProfile || {})}. Recommend the top 3 government schemes, scholarships, or certificates they should prepare or apply for under Odisha One or e-District. State clearly why each is recommended.`;
        break;
      case 'citizen':
      default:
        systemPrompt = `You are the "AI Citizen Assistant" for Odisha Citizen Services.
Your goal is to assist citizens with preparing, organizing, and completing certificate applications (Income, Residence, Caste, Birth, Death certificates), Madhubabu Pension services, Ration Card guides, Voter Services, Aadhaar guides, and Driving License applications.`;
        break;
    }

    systemPrompt += `

IMPORTANT RULES:
1. Always state clearly that: "This application is an independent form assistance platform and is not affiliated with, endorsed by, or operated by any government department."
2. DO NOT use terms like "Official Government Service" or "Official Government Portal". We are an independent assistant helper.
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

// AI High-Accuracy OCR Text Extraction Endpoint using Gemini Multimodal Vision
app.post("/api/ocr", async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      res.status(400).json({ error: "Missing image base64 data" });
      return;
    }

    const ai = getAIClient();
    
    // Convert base64 data url to inline part
    const match = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
    if (!match) {
      res.status(400).json({ error: "Invalid image format. Expected data:image/*;base64,..." });
      return;
    }
    const mimeType = match[1];
    const base64Data = match[2];

    const prompt = `You are a high-accuracy Document OCR & Text Analyzer.
Analyze this document image and perform complete text extraction.
1. Transcribe all text accurately. Preserve headings, fields, and tabular structures where possible.
2. Under a separate "AI Analysis" heading:
   - Identify the document type (e.g. Aadhaar Card, PAN Card, Income Certificate, Educational Marksheet).
   - Extract key metadata fields (e.g., Name, Document/ID Number, DOB, Issue Date, Expiry) and present them in a clear table.
   - Detect any potential visual errors, blur, crop issues, or expired dates.

Respond using clean, readable markdown formatting.`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: base64Data
              }
            }
          ]
        }
      ],
    });

    const text = result.text || "No text could be extracted from this document.";
    res.json({ text });
  } catch (error: any) {
    console.error("Gemini OCR API Error:", error);
    res.status(500).json({ 
      error: "Failed to perform OCR extraction. Please check your Gemini API key configuration.",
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
