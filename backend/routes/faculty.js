// routes/faculty.js
// Faculty-only endpoint: takes syllabus text + difficulty + question count,
// sends a prompt to an AI provider (Gemini by default, OpenAI as an
// alternative), and returns a generated question paper as plain text.

const express = require("express");
const fetch = require("node-fetch");
const { verifyToken, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(verifyToken, requireRole("faculty"));

function buildPrompt({ syllabus, difficulty, numQuestions }) {
  return `You are an experienced university exam paper setter.

Based ONLY on the following syllabus content, generate a formal exam question paper.

SYLLABUS:
"""
${syllabus}
"""

Requirements:
- Difficulty level: ${difficulty}
- Number of questions: ${numQuestions}
- Number each question clearly (Q1, Q2, ...)
- Add a marks allocation in brackets at the end of each question, e.g. [5 Marks]
- Vary question types appropriately for the difficulty level (short answer for Easy,
  a mix of short/long/numerical for Medium, and analytical/application/design
  questions for Hard)
- Do not include an answer key
- Output ONLY the numbered question list, formatted cleanly with plain text
  (no markdown tables), ready to be printed as an exam paper.`;
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";

  if (!apiKey || apiKey.startsWith("your_")) {
    throw new Error("GEMINI_API_KEY is not set. Add a real key to backend/.env (see .env.example).");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  const rawBody = await response.text();
  let data;
  try {
    data = JSON.parse(rawBody);
  } catch {
    throw new Error(
      `Gemini API did not return valid JSON (HTTP ${response.status}). Check network access to generativelanguage.googleapis.com and your API key.`
    );
  }

  if (!response.ok) {
    throw new Error(data?.error?.message || "Gemini API request failed.");
  }

  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n");
  if (!text) throw new Error("Gemini API returned an empty response.");
  return text;
}

async function callOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey || apiKey.startsWith("your_")) {
    throw new Error("OPENAI_API_KEY is not set. Add a real key to backend/.env (see .env.example).");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  const rawBody = await response.text();
  let data;
  try {
    data = JSON.parse(rawBody);
  } catch {
    throw new Error(
      `OpenAI API did not return valid JSON (HTTP ${response.status}). Check network access to api.openai.com and your API key.`
    );
  }

  if (!response.ok) {
    throw new Error(data?.error?.message || "OpenAI API request failed.");
  }

  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenAI API returned an empty response.");
  return text;
}

// POST /api/faculty/generate-questions
router.post("/generate-questions", async (req, res) => {
  try {
    const { syllabus, difficulty, numQuestions } = req.body;

    if (!syllabus || !syllabus.trim()) {
      return res.status(400).json({ error: "Syllabus text is required." });
    }
    if (!["Easy", "Medium", "Hard"].includes(difficulty)) {
      return res.status(400).json({ error: "difficulty must be Easy, Medium, or Hard." });
    }
    const n = parseInt(numQuestions, 10);
    if (!n || n < 1 || n > 50) {
      return res.status(400).json({ error: "numQuestions must be a number between 1 and 50." });
    }

    const prompt = buildPrompt({ syllabus, difficulty, numQuestions: n });
    const provider = (process.env.AI_PROVIDER || "gemini").toLowerCase();

    const questionPaper = provider === "openai" ? await callOpenAI(prompt) : await callGemini(prompt);

    res.json({ questionPaper, provider, difficulty, numQuestions: n });
  } catch (err) {
    console.error("Question generation error:", err.message);
    res.status(500).json({ error: err.message || "Failed to generate question paper." });
  }
});

module.exports = router;
