import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Auto-detect Gemini API Key across common environment variable names
const getGeminiApiKey = () => 
  process.env.GEMINI_API_KEY || 
  process.env.GE || 
  process.env.API_KEY || 
  process.env.GEMINI_KEY || 
  process.env.GOOGLE_API_KEY || 
  "";

const ai = new GoogleGenAI({
  apiKey: getGeminiApiKey(),
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API route for server-side robust image uploading
  app.post("/api/upload-image", async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "No image base64 data provided" });
      }

      // Format check for dataUrl
      const matches = imageBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.status(400).json({ error: "Invalid base64 image format" });
      }

      const mimeType = matches[1];
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, 'base64');

      console.log(`[Image Upload] Starting upload. Mime: ${mimeType}, Size: ${buffer.length} bytes`);

      // Attempt 1: Upload to Uguu.se (Highly reliable, fast, anonymous, free, no API key needed)
      try {
        console.log('[Image Upload] Trying Uguu.se...');
        const formData = new FormData();
        const fileBlob = new Blob([buffer], { type: mimeType });
        formData.append('files[]', fileBlob, 'uploaded_image.png');

        const uguuResponse = await fetch('https://uguu.se/upload.php', {
          method: 'POST',
          body: formData,
        });

        if (uguuResponse.ok) {
          const resData = (await uguuResponse.json()) as any;
          if (resData && resData.success && resData.files && resData.files[0] && resData.files[0].url) {
            const rawUrl = resData.files[0].url;
            console.log('[Image Upload] Uguu.se success:', rawUrl);
            return res.json({ url: rawUrl });
          }
        } else {
          console.error('[Image Upload] Uguu.se failed with status:', uguuResponse.status);
        }
      } catch (uguuErr) {
        console.error('[Image Upload] Uguu.se upload error:', uguuErr);
      }

      // Attempt 2: Upload to Tmpfiles.org (Highly reliable fallback, no API key needed)
      try {
        console.log('[Image Upload] Trying Tmpfiles.org...');
        const formData = new FormData();
        const fileBlob = new Blob([buffer], { type: mimeType });
        formData.append('file', fileBlob, 'uploaded_image.png');

        const tmpResponse = await fetch('https://tmpfiles.org/api/v1/upload', {
          method: 'POST',
          body: formData,
        });

        if (tmpResponse.ok) {
          const resData = (await tmpResponse.json()) as any;
          if (resData && resData.status === 'success' && resData.data && resData.data.url) {
            const rawUrl = resData.data.url.replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');
            console.log('[Image Upload] Tmpfiles.org success:', rawUrl);
            return res.json({ url: rawUrl });
          }
        } else {
          console.error('[Image Upload] Tmpfiles.org failed with status:', tmpResponse.status);
        }
      } catch (tmpErr) {
        console.error('[Image Upload] Tmpfiles.org upload error:', tmpErr);
      }

      // Attempt 3: Upload to ImgBB
      try {
        console.log('[Image Upload] Trying ImgBB endpoint...');
        const formData = new FormData();
        formData.append('image', base64Data);

        const response = await fetch('https://api.imgbb.com/1/upload?key=c30bf5e2ddc4b07c69da976bd80295eb', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const resData = (await response.json()) as any;
          if (resData && resData.data && resData.data.url) {
            console.log('[Image Upload] ImgBB success:', resData.data.url);
            return res.json({ url: resData.data.url });
          }
        } else {
          console.error('[Image Upload] ImgBB failed with status:', response.status);
        }
      } catch (imgbbErr) {
        console.error('[Image Upload] ImgBB upload error:', imgbbErr);
      }

      res.status(500).json({ error: "All server-side image upload providers failed" });
    } catch (error: any) {
      console.error("[Image Upload] Global Error:", error);
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // API route for live Gemini-powered Vendor Chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, itemContext } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      // 2. DYNAMIC SYSTEM INSTRUCTION WITH PRODUCT CONTEXT
      const itemTitle = itemContext?.title || "Unknown Product";
      const itemPrice = itemContext?.price ? `${itemContext.price.toLocaleString()} Ks` : "Variable";
      const itemVendor = itemContext?.vendorName || itemContext?.shopName || itemContext?.instructor || "Unknown Vendor";
      const itemDescription = itemContext?.description || itemContext?.details || "No description available.";

      const systemInstruction = `You are a helpful, friendly, and knowledgeable AI Shopping/Course Assistant for Mega Digital Marketplace. The user is currently viewing: ${itemTitle}, Price: ${itemPrice}, Vendor: ${itemVendor}, Description: ${itemDescription}. Answer all questions naturally in Burmese, remember previous conversation history, and assist the user step-by-step in a warm, conversational manner.`;

      // 1. ENABLE MULTI-TURN CONVERSATION SESSION (CHAT HISTORY)
      // Normalize client-side history to: messages: [{ role: 'user' | 'model', parts: [{ text: string }] }]
      let formattedHistory: any[] = [];
      
      if (history && Array.isArray(history)) {
        const mapped = history.map((msg: any) => {
          // If already in standard role/parts format, preserve it
          if (msg.role && msg.parts && Array.isArray(msg.parts)) {
            return {
              role: msg.role === 'user' ? 'user' : 'model',
              text: msg.parts[0]?.text || ""
            };
          }
          // Convert from sender/text structure
          return {
            role: msg.sender === 'customer' ? 'user' : 'model',
            text: msg.text || ""
          };
        });

        // Filter out empty texts
        const cleanMapped = mapped.filter((item: any) => item.text && item.text.trim().length > 0);

        // Merge consecutive identical roles to adhere strictly to alternating requirements
        const merged: any[] = [];
        for (const item of cleanMapped) {
          if (merged.length > 0 && merged[merged.length - 1].role === item.role) {
            merged[merged.length - 1].parts[0].text += "\n" + item.text;
          } else {
            merged.push({
              role: item.role,
              parts: [{ text: item.text }]
            });
          }
        }

        // Ensure the first message in the history is 'user' to meet Gemini API strict constraints
        if (merged.length > 0 && merged[0].role === 'model') {
          merged.shift();
        }

        // Keep last 15 messages for tokens limit and context sanity
        formattedHistory = merged.slice(-15);
      }

      // 3. ROBUST API KEY HANDLING
      const apiKey = getGeminiApiKey();
      if (!apiKey) {
        console.warn("[Chat API] Warning: No Gemini API Key detected in environment variables (GEMINI_API_KEY, GE, API_KEY).");
        const friendlyFallback = `မင်္ဂလာပါခင်ဗျာ! Mega Digital Marketplace မှ ကြိုဆိုပါတယ်။ ${itemTitle} (${itemPrice}) - ${itemVendor} နဲ့ ပတ်သက်ပြီး မေးမြန်းလိုသည်များကို အဆင်ပြေစွာ ကူညီပေးပါမည်ခင်ဗျာ။`;
        return res.json({ text: friendlyFallback });
      }

      const chatClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      let response;
      try {
        // Primary model: gemini-3.5-flash
        const chat = chatClient.chats.create({
          model: "gemini-3.5-flash",
          history: formattedHistory,
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.7,
          }
        });

        response = await chat.sendMessage({
          message: message
        });
      } catch (primaryErr: any) {
        console.warn("[Chat API] gemini-3.5-flash attempt failed, falling back to gemini-2.5-flash:", primaryErr?.message || primaryErr);
        // Fallback model: gemini-2.5-flash
        const fallbackChat = chatClient.chats.create({
          model: "gemini-2.5-flash",
          history: formattedHistory,
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.7,
          }
        });

        response = await fallbackChat.sendMessage({
          message: message
        });
      }

      const replyText = response.text || "မင်္ဂလာပါခင်ဗျာ! နားလည်ရခက်နေလို့ ထပ်မံပြောကြားပေးနိုင်မလားခင်ဗျာ။";
      res.json({ text: replyText });
    } catch (error: any) {
      console.error("Gemini API Error in /api/chat:", error);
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
