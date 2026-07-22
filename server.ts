import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI client lazily or cleanly
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Healthcheck API
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Student AI Assistant endpoint
app.post("/api/ai/student-assistant", async (req, res) => {
  try {
    const { prompt, context, type } = req.body;
    
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Valid prompt string is required." });
    }

    const ai = getAiClient();
    if (!ai) {
      // Clean fallback response if key is missing during dev
      return res.json({
        response: `[Offline AI Mode]: Here is a structured guidance response for "${prompt.slice(0, 40)}...":
1. Review core concepts related to the topic.
2. Break down the problem into smaller logical steps.
3. Consult course materials and textbook references.`,
        mode: "offline_fallback",
      });
    }

    let systemInstruction = "You are an encouraging, highly knowledgeable AI Academic Tutor for students. Provide concise, clear, and logically structured explanations.";
    
    if (type === "assignment_hint") {
      systemInstruction += " Do NOT directly give the complete solution. Instead, provide helpful step-by-step hints and guided questions.";
    } else if (type === "concept_explanation") {
      systemInstruction += " Explain complex terms simply with real-world analogies and code or visual formatting where helpful.";
    }

    const fullPrompt = context 
      ? `Context: ${JSON.stringify(context)}\n\nStudent Request: ${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      response: response.text || "No response generated.",
      mode: "live",
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Failed to process AI request.";
    console.error("Student AI Assistant Error:", error);
    res.status(500).json({ error: errMessage });
  }
});

// Teacher AI Assistant endpoint
app.post("/api/ai/teacher-assistant", async (req, res) => {
  try {
    const { prompt, taskType, courseData, submissionText } = req.body;

    if (!prompt && !taskType) {
      return res.status(400).json({ error: "Task type or prompt is required." });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.json({
        response: `[Offline AI Mode - Teacher Copilot]:
- Suggested Action: Based on your request, review learning objectives, ensure rubric alignment, and emphasize hands-on practical exercises for students.`,
        mode: "offline_fallback",
      });
    }

    let systemInstruction = "You are an expert AI Instructional Designer and Educator Copilot assisting university faculty and course creators.";

    let promptText = prompt || "";
    if (taskType === "course_outline") {
      systemInstruction += " Create a comprehensive 4-week structured course outline with module titles, learning outcomes, and weekly assignments.";
      promptText = `Generate a detailed course outline for: ${courseData?.title || prompt}. Target Audience: ${courseData?.category || "Computer Science / General"}.`;
    } else if (taskType === "assignment_gen") {
      systemInstruction += " Draft a clear assignment specification including Objectives, Problem Statement, Submission Guidelines, and Grading Rubric.";
      promptText = `Draft a project assignment on: ${prompt}`;
    } else if (taskType === "feedback_gen") {
      systemInstruction += " Provide constructive, encouraging, and detailed feedback suggestions for student work highlighting strengths and key improvement areas.";
      promptText = `Student submission content:\n"${submissionText || prompt}"\n\nGenerate constructive feedback.`;
    } else if (taskType === "summarize_submissions") {
      systemInstruction += " Summarize multiple student submissions or discussion threads, identifying key common themes, misunderstandings, and top performing highlights.";
      promptText = `Analyze and summarize the following student responses:\n"${submissionText || prompt}"`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.6,
      },
    });

    res.json({
      response: response.text || "No response generated.",
      mode: "live",
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Failed to process Teacher AI request.";
    console.error("Teacher AI Assistant Error:", error);
    res.status(500).json({ error: errMessage });
  }
});

// AI Assignment Evaluation endpoint (structured grading suggestion)
app.post("/api/ai/evaluate-submission", async (req, res) => {
  try {
    const { submissionContent, assignmentTitle, rubric } = req.body;

    if (!submissionContent || typeof submissionContent !== "string") {
      return res.status(400).json({ error: "submissionContent is required." });
    }

    const ai = getAiClient();
    if (!ai) {
      // Offline fallback with structured mock response
      return res.json({
        suggestedGrade: 78,
        strengths: [
          "Submission addresses the core problem statement.",
          "Code structure is organized and readable.",
        ],
        weaknesses: [
          "Missing edge case handling.",
          "No inline documentation or comments.",
        ],
        improvements: [
          "Add input validation for boundary conditions.",
          "Include unit tests to verify correctness.",
          "Add JSDoc/docstring comments for public functions.",
        ],
        summary: "[Offline AI Mode] AI evaluation unavailable. Configure GEMINI_API_KEY for live evaluation.",
        mode: "offline_fallback",
      });
    }

    const systemInstruction = `You are an expert AI academic grading assistant. Analyze the student submission and provide a structured evaluation. 
Your response MUST be valid JSON only (no markdown, no preamble) in this exact format:
{
  "suggestedGrade": <number 0-100>,
  "strengths": [<string>, ...],
  "weaknesses": [<string>, ...],
  "improvements": [<string>, ...],
  "summary": "<one paragraph summary>"
}
Important: You only SUGGEST grades. The teacher makes the final decision. Be constructive and encouraging.`;

    const rubricSection = rubric ? `\n\nGrading Rubric:\n${rubric}` : "";
    const promptText = `Assignment: "${assignmentTitle}"${rubricSection}\n\nStudent Submission:\n"${submissionContent.slice(0, 4000)}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.3, // Low temperature for consistent structured output
      },
    });

    const rawText = response.text || "";

    // Extract JSON from response (handle potential markdown wrapping)
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("AI returned non-JSON response");
    }

    const parsed = JSON.parse(jsonMatch[0]);

    res.json({
      ...parsed,
      mode: "live",
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Failed to evaluate submission.";
    console.error("AI Evaluation Error:", error);
    res.status(500).json({ error: errMessage });
  }
});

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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
