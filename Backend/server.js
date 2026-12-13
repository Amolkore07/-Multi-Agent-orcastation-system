// ─────────────────────────────────────────────────────────────
//  AgentFlow – Multi-Agent Orchestration Backend
//  Node.js + Express  |  LLM: Groq (llama3-8b-8192)
// ─────────────────────────────────────────────────────────────

require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ── System prompts for each agent ────────────────────────────
const SYSTEM_PROMPTS = {
  planner:
    "You are a task planner. Break the user's query into 3-5 clear numbered subtasks. Return only the subtask list, nothing else.",
  researcher:
    "You are a researcher. Given these subtasks, provide concise factual information relevant to each one.",
  executor:
    "You are an expert answerer. Using the research provided, write a clear, complete, and accurate answer to the original query.",
  critic:
    "You are a quality critic. Review the given answer and return an improved, polished final version. Fix any gaps, unclear parts, or inaccuracies.",
};

// ── Single-shot prompt (for Compare Mode) ────────────────────
const SINGLE_PROMPT =
  "You are a helpful AI assistant. Answer the user's question clearly, completely, and accurately.";

// ── Generic Groq agent runner ────────────────────────────────
async function runAgent(systemPrompt, userInput) {
  const start = Date.now();

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userInput },
      ],
    }),
  });

  const data = await res.json();

  if (!data.choices || !data.choices[0]) {
    throw new Error(
      `Groq API error: ${data.error?.message || JSON.stringify(data)}`
    );
  }

  const elapsed = Date.now() - start;
  const content = data.choices[0].message.content;
  const tokens = data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };

  return { content, timeMs: elapsed, tokens };
}

// ── POST /api/orchestrate ────────────────────────────────────
app.post("/api/orchestrate", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({ error: "Query is required." });
    }

    // 1. Planner
    const planner = await runAgent(SYSTEM_PROMPTS.planner, query);

    // 2. Researcher — input = planner output
    const researcher = await runAgent(
      SYSTEM_PROMPTS.researcher,
      `Original query: ${query}\n\nSubtasks:\n${planner.content}`
    );

    // 3. Executor — input = research + original query
    const executor = await runAgent(
      SYSTEM_PROMPTS.executor,
      `Original query: ${query}\n\nResearch:\n${researcher.content}`
    );

    // 4. Critic — input = executor output
    const critic = await runAgent(
      SYSTEM_PROMPTS.critic,
      `Original query: ${query}\n\nDraft answer:\n${executor.content}`
    );

    return res.json({
      planner: {
        output: planner.content,
        timeMs: planner.timeMs,
        tokens: planner.tokens,
        systemPrompt: SYSTEM_PROMPTS.planner,
      },
      researcher: {
        output: researcher.content,
        timeMs: researcher.timeMs,
        tokens: researcher.tokens,
        systemPrompt: SYSTEM_PROMPTS.researcher,
      },
      executor: {
        output: executor.content,
        timeMs: executor.timeMs,
        tokens: executor.tokens,
        systemPrompt: SYSTEM_PROMPTS.executor,
      },
      critic: {
        output: critic.content,
        timeMs: critic.timeMs,
        tokens: critic.tokens,
        systemPrompt: SYSTEM_PROMPTS.critic,
      },
    });
  } catch (err) {
    console.error("Orchestration error:", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

// ── POST /api/single — single LLM call for Compare Mode ─────
app.post("/api/single", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({ error: "Query is required." });
    }

    const result = await runAgent(SINGLE_PROMPT, query);

    return res.json({
      output: result.content,
      timeMs: result.timeMs,
      tokens: result.tokens,
    });
  } catch (err) {
    console.error("Single LLM error:", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

// ── Health-check ─────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Start server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 AgentFlow backend running on http://localhost:${PORT}`);
});
