import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

const app = express();

app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.json({ reply: "Please enter a message" });
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.OPENROUTER_API_KEY,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Syno AI"
      },
      body: JSON.stringify({
        model: "openrouter/auto", // ✅ FIXED (with quotes)
        messages: [
          { role: "user", content: message }
        ],
        max_tokens: 200
      })
    });

    const data = await response.json();

    console.log("OPENROUTER DATA:", data);

    if (!response.ok) {
      return res.status(500).json({
        reply: data.error?.message || "API Error"
      });
    }

    const reply =
      data.choices?.[0]?.message?.content || "No response from AI";

    res.json({ reply });

  } catch (err) {
    console.error("SERVER ERROR:", err);
    res.status(500).json({ reply: "Server error" });
  }
});

app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});