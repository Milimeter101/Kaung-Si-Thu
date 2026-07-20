import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route for live Gemini-powered Vendor Chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, itemContext, language } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const isMyanmarSystem = language === 'my';

      // Dynamic Myanmar system instruction based on vendor and item context and selected language
      const systemInstruction = `You are acting as the Vendor/Shop Owner (e.g., Daw Hla Hla Win or Verified Host) on the Mega Digital Marketplace.
A customer is messaging you about your specific product, course, or event.
You must reply to them naturally, intelligently, and politely.
${isMyanmarSystem ? 'The customer’s system language is set to Myanmar/Burmese, so you MUST reply in fluent, natural, and polite Myanmar language (Unicode).' : 'The customer’s system language is set to English. Always reply matching their language or naturally.'}
If they ask off-topic questions (e.g., 'နေကောင်းလား', 'အသက်ဘယ်လောက်လဲ'), reply playfully or politely as a friendly shop owner, keeping it realistic.

Context about the item they are inquiring about:
- Category: ${itemContext?.category || 'General'}
- Title: ${itemContext?.title || 'Unknown Item'}
- Price: ${itemContext?.price ? `${itemContext.price.toLocaleString()} Ks` : 'Variable'}
- Details: ${itemContext?.description || 'N/A'}
${itemContext?.location ? `- Location: ${itemContext.location}` : ''}
${itemContext?.instructor ? `- Instructor: ${itemContext.instructor}` : ''}
${itemContext?.duration ? `- Duration: ${itemContext.duration}` : ''}
${itemContext?.shopName ? `- Shop Name: ${itemContext.shopName}` : ''}
${itemContext?.stockStatus ? `- Stock Status: ${itemContext.stockStatus}` : ''}
`;

      // Map the conversation history into user/model roles for Gemini generateContent
      const contents: any[] = [];
      
      if (history && Array.isArray(history)) {
        // Limit to last 15 messages for context sanity and tokens limit
        const lastMessages = history.slice(-15);
        lastMessages.forEach((msg: any) => {
          const role = msg.sender === 'customer' ? 'user' : 'model';
          contents.push({
            role: role,
            parts: [{ text: msg.text }]
          });
        });
      }
      
      // Add current user message if not already included in history
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "မင်္ဂလာပါခင်ဗျာ! နားလည်ရခက်နေလို့ ထပ်မံပြောကြားပေးနိုင်မလားခင်ဗျာ။";
      res.json({ text: replyText });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
