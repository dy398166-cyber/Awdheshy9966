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

// Advanced Structured OCR & Document Intelligence Endpoint
app.post("/api/ocr-structured", async (req, res) => {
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
      res.status(400).json({ error: "Invalid image format." });
      return;
    }
    const mimeType = match[1];
    const base64Data = match[2];

    const prompt = `You are an advanced Document Intelligence OCR parser.
Analyze this official document image and extract both the document type AND structured demographic data.

Document Type detection list:
- "Aadhaar" (Aadhaar Card)
- "PAN" (PAN Card)
- "Marksheet" (10th/12th/Degree Board Marksheet)
- "Income Certificate" (Odisha e-District Income Certificate)
- "Residence Certificate" (Odisha e-District Resident Certificate)
- "Caste Certificate" (Odisha e-District Caste Certificate)
- "Other" (Any other doc)

Extract the following variables if visible, otherwise return null. For each extracted variable, provide your confidence score between 0.0 and 1.0 based on clarity:
- fullName
- fathersName
- mothersName
- dob (format: YYYY-MM-DD)
- gender (Male/Female/Other)
- address (full structured address)
- mobileNumber
- aadhaarNumber (full 12-digit or last 4-digit if masked)
- panNumber

Also, return a general confidenceScore (0 to 100) for the overall extraction quality.

Return ONLY a valid JSON object matching this schema. No markdown, no backticks, no explanatory text:
{
  "documentType": "Aadhaar" | "PAN" | "Marksheet" | "Income Certificate" | "Residence Certificate" | "Caste Certificate" | "Other",
  "overallConfidence": 95,
  "extractedData": {
    "fullName": { "value": "Deepak Kumar", "confidence": 0.99 },
    "fathersName": { "value": "Ramesh Kumar", "confidence": 0.95 },
    "mothersName": { "value": "Sita Devi", "confidence": 0.92 },
    "dob": { "value": "2000-08-15", "confidence": 0.98 },
    "gender": { "value": "Male", "confidence": 0.99 },
    "address": { "value": "Plot 45, VSS Nagar, Bhubaneswar, Odisha, 751007", "confidence": 0.88 },
    "mobileNumber": { "value": "9876543210", "confidence": 0.95 },
    "aadhaarNumber": { "value": "XXXX XXXX 1234", "confidence": 0.99 },
    "panNumber": { "value": null, "confidence": 0.0 }
  }
}`;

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

    let rawText = result.text || "{}";
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();

    try {
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch {
      res.json({
        documentType: "Other",
        overallConfidence: 50,
        extractedData: {
          fullName: { value: null, confidence: 0.0 },
          fathersName: { value: null, confidence: 0.0 },
          mothersName: { value: null, confidence: 0.0 },
          dob: { value: null, confidence: 0.0 },
          gender: { value: null, confidence: 0.0 },
          address: { value: null, confidence: 0.0 },
          mobileNumber: { value: null, confidence: 0.0 },
          aadhaarNumber: { value: null, confidence: 0.0 },
          panNumber: { value: null, confidence: 0.0 }
        }
      });
    }
  } catch (error: any) {
    console.error("Structured OCR API Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// AI Form Screenshot Field Recognition Endpoint
app.post("/api/recognize-form", async (req, res) => {
  try {
    const { imageBase64, userProfile } = req.body;
    if (!imageBase64) {
      res.status(400).json({ error: "Missing image base64 data" });
      return;
    }

    const ai = getAIClient();
    const match = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
    if (!match) {
      res.status(400).json({ error: "Invalid image format." });
      return;
    }
    const mimeType = match[1];
    const base64Data = match[2];

    const prompt = `You are an AI Form Recognition Engine.
Analyze this screenshot of an official blank or partially filled application form.
1. Identify all visible input fields (text inputs, checkboxes, radio buttons, dates, select boxes, signatures).
2. Categorize each field type from this list: Name, DOB, Mobile, Address, Gender, Aadhaar, Education, FathersName, MothersName, Other.
3. Compare the detected fields with the provided user's master profile data:
   User Profile Data: ${JSON.stringify(userProfile || {})}
4. Generate auto-fill suggestions. For each detected field, supply:
   - "fieldName": the raw form field name found on the paper/screenshot
   - "fieldType": categorized field type
   - "suggestedValue": the matching value from the user's profile, or null if no match found
   - "status": "match_found" (if profile has the data) or "missing_data" (if profile is empty for this field)

Return ONLY a valid JSON object of this structure. No markdown:
{
  "detectedFormName": "SAMS Odisha +3 Admission Form",
  "fields": [
    { "fieldName": "Applicant Name", "fieldType": "Name", "suggestedValue": "Deepak Kumar", "status": "match_found" },
    { "fieldName": "Mobile Number", "fieldType": "Mobile", "suggestedValue": "9876543210", "status": "match_found" },
    { "fieldName": "Father's Name", "fieldType": "FathersName", "suggestedValue": null, "status": "missing_data" }
  ]
}`;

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

    let rawText = result.text || "{}";
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();

    try {
      res.json(JSON.parse(rawText));
    } catch {
      res.json({
        detectedFormName: "Detected Form Screenshot",
        fields: []
      });
    }
  } catch (error: any) {
    console.error("Form Recognition API Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// AI Conversational Voice Filling Step-by-Step State Machine
app.post("/api/voice-chat-step", async (req, res) => {
  try {
    const { messages, activeForm, currentFieldIdx, draftForm, userProfile, language } = req.body;
    
    // Default form configuration fields to guide
    const defaultFields = [
      { key: 'fullName', label: 'Full Name', question: 'What is your full name?' },
      { key: 'dob', label: 'Date of Birth', question: 'What is your date of birth?' },
      { key: 'gender', label: 'Gender', question: 'What is your gender? Male, Female, or Other?' },
      { key: 'mobile', label: 'Mobile Number', question: 'What is your 10-digit mobile number?' },
      { key: 'aadhaarLast4', label: 'Aadhaar Card Last 4 digits', question: 'Please share the last four digits of your Aadhaar card for verification.' },
      { key: 'address', label: 'Permanent Address', question: 'What is your detailed home address including village or street, block, and district?' }
    ];

    const fields = activeForm?.fields || defaultFields;
    const currentIdx = currentFieldIdx ?? 0;
    const currentField = fields[currentIdx];

    const ai = getAIClient();

    // Prepare prompt
    const prompt = `You are a friendly Voice Admission and Certificate Assistant.
We are helping the user fill out the form: "${activeForm?.name || 'Odisha Certificate Form'}".
We are currently on step ${currentIdx + 1} of ${fields.length}: Guiding the field "${currentField?.label || 'Information'}".
The current state of the draft form is: ${JSON.stringify(draftForm || {})}
The user's Master Profile is: ${JSON.stringify(userProfile || {})}
Language Requested: ${language || 'English'} (Reply in the requested language: English, Hindi, or Odia. Use localized scripts like Hindi/Odia for speech output).

The last few messages of the conversation:
${JSON.stringify(messages || [])}

User's Latest Statement: "${messages?.[messages.length - 1]?.content || ''}"

Perform these operations:
1. "extractedValue": Attempt to extract the value for the active field "${currentField?.key}" from the user's latest statement. If the statement doesn't contain the field's info, return null.
2. "nextAction": Choose "next_field" (if we successfully filled this field or it is already populated, and want to ask the next question), "repeat_question" (if the user gave unrelated or missing answer, and we need to ask again), or "confirm_all" (if all fields are filled and we want to list them for user confirmation).
3. "replyVoiceText": A conversational spoken response to say back to the user out loud. If we extracted the value, acknowledge it warmly and ask the question for the NEXT empty field. If we are at the end, summarize all fields and ask "Do you confirm this information is correct to save?"

Return ONLY a valid JSON object. No markdown:
{
  "extractedValue": "Value extracted or null",
  "nextFieldIdx": 0, // index of the next field to ask, or same index, or -1 if completed
  "replyVoiceText": "The conversational reply to speak out loud.",
  "status": "ask" | "confirm" | "completed"
}`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    let rawText = result.text || "{}";
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();

    try {
      res.json(JSON.parse(rawText));
    } catch {
      res.json({
        extractedValue: null,
        nextFieldIdx: currentIdx,
        replyVoiceText: currentField?.question || "Could you please tell me that again?",
        status: "ask"
      });
    }
  } catch (error: any) {
    console.error("Voice Filling API Error:", error);
    res.status(500).json({ error: error.message });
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
