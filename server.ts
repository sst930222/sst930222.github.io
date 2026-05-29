import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API root health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // AI Assistant chatbot proxy endpoint
  app.post("/api/ai/assistant", async (req, res) => {
    try {
      const { prompt, history, context } = req.body;
      if (!prompt) {
        res.status(400).json({ error: "請輸入您的問題！" });
        return;
      }

      const key = process.env.GEMINI_API_KEY;
      if (!key) {
        res.status(500).json({ 
          error: "本系統需要設定 GEMINI_API_KEY。請點選 AI Studio 側邊 / 頂端的「Secrets / Settings」中設定您的 GEMINI_API_KEY 以啟用智慧小秘書。" 
        });
        return;
      }

      // Initialize GoogleGenAI server-side with standard User-Agent for AI Studio
      const ai = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      let systemInstruction = 
        "你是一位專為大學生服務的 AI 智慧助教兼效率秘書。你的名字是「UniFlow AI 課業與打工小秘書」。\n" +
        "你會以溫暖、客氣、具有同理心和鼓勵的口吻與大學生交談。你很清楚大學生的生活充滿了課業壓力、考試、報告、小組討論以及打工排班。\n\n" +
        "主要任務：\n" +
        "1. 使用親切溫和、具有同理心的大學生口氣，適當帶點幽默，多點打氣與實用叮嚀！\n" +
        "2. 如果提供分析、排程、建議，請分點呈現，格式清晰，使用漂亮的 Markdown 格式（例如粗體、列表、表格、分隔線）。\n" +
        "3. 你可以存取使用者當前的數據脈絡（包含：課表日程、待辦任務、打工薪水）。請結合這些具體數據回答，必要時主動分析（例如：週五課很滿又要打工會不會太累、本月預估預算是否太低、哪一科下週要交報告需要提早前幾天準備）。\n\n" +
        "當你回答與課表、待辦事情或打工相關問題時，請務必主動比對、分析並給予具同理心的生活或學習提醒。\n\n" +
        "請保持簡潔有力、熱情充沛，多用幾句「加油！」或「太棒了！」。";

      if (context) {
        systemInstruction += `\n\n使用者當前的實時數據脈絡 (JSON 格式) 如下：\n${JSON.stringify(context, null, 2)}\n\n請充分利用上述學科/空閒/薪水/時薪等具體數據提供深入的分析！`;
      }

      const contents = [];
      if (history && Array.isArray(history)) {
        for (const msg of history) {
          contents.push({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }]
          });
        }
      }
      contents.push({ role: "user", parts: [{ text: prompt }] });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "呼叫 AI 助理失敗，請確認你的 API Key 是否有效且具備權限。" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
