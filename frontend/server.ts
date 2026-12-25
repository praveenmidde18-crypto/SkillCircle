import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: "1mb" }));

// CORS header support so the frontend can easily be hosted independently from a Spring Boot or Express API.
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
};

const ROADMAP_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "Clear job role or technology title, e.g., Java Spring Boot Developer" },
    category: { type: "string", description: "Short domain category like Backend Engineering, Frontend, Data & AI, Cloud & DevOps, Mobile, Security" },
    summary: { type: "string", description: "2 concise sentences explaining what the student will achieve." },
    totalWeeks: { type: "integer", description: "Realistic total weeks based on weekly hours." },
    totalHours: { type: "integer", description: "Estimated total learning hours across all phases." },
    prerequisites: {
      type: "array",
      items: { type: "string" },
      description: "2 to 4 short prerequisite topics.",
    },
    phases: {
      type: "array",
      description: "4 sequential learning phases progressing from foundations to capstone.",
      items: {
        type: "object",
        properties: {
          title: { type: "string", description: "Phase title without number prefix, e.g., Core Language & Tooling" },
          durationWeeks: { type: "integer" },
          objective: { type: "string", description: "One crisp sentence describing mastery goal for this phase." },
          skills: {
            type: "array",
            items: { type: "string" },
            description: "4 to 6 key skills or concepts.",
          },
          courses: {
            type: "array",
            description: "3 to 4 recommended free courses per phase covering YouTube, freeCodeCamp, NPTEL, and Official Docs.",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                provider: {
                  type: "string",
                  enum: ["YouTube", "freeCodeCamp", "NPTEL", "Official Docs"],
                },
                creator: { type: "string", description: "Channel, university professor/IIT, or official maintainer name." },
                format: { type: "string", description: "Video Series, Interactive Course, University Lecture, or Documentation" },
                durationHours: { type: "integer" },
                difficulty: { type: "string", enum: ["Beginner", "Intermediate", "Advanced"] },
                description: { type: "string", description: "One concise sentence on what this course covers." },
                url: {
                  type: "string",
                  description: "A real, reliable URL. For YouTube use https://www.youtube.com/results?search_query=... (URL-encoded topic/channel). For freeCodeCamp use https://www.freecodecamp.org/learn/ or official freeCodeCamp curriculum URLs. For NPTEL use https://nptel.ac.in/courses or https://onlinecourses.nptel.ac.in/. For Official Docs use the real official documentation URL (e.g., https://spring.io/guides, https://react.dev/learn, https://docs.python.org/3/tutorial/). Never invent fake YouTube video IDs.",
                },
              },
              required: [
                "title",
                "provider",
                "creator",
                "format",
                "durationHours",
                "difficulty",
                "description",
                "url",
              ],
            },
          },
          projectTitle: { type: "string" },
          projectSummary: { type: "string" },
          projectDeliverables: {
            type: "array",
            items: { type: "string" },
            description: "3 concise deliverable items.",
          },
        },
        required: [
          "title",
          "durationWeeks",
          "objective",
          "skills",
          "courses",
          "projectTitle",
          "projectSummary",
          "projectDeliverables",
        ],
      },
    },
  },
  required: [
    "title",
    "category",
    "summary",
    "totalWeeks",
    "totalHours",
    "prerequisites",
    "phases",
  ],
};

// Matches the future Java Spring Boot REST API contract (/api/v1/health)
app.get("/api/v1/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "skillcircle-api",
    aiReady: Boolean(getGeminiClient()),
  });
});

// Matches the future Java Spring Boot REST API contract (/api/v1/roadmaps/generate)
app.post("/api/v1/roadmaps/generate", async (req, res) => {
  try {
    const rawTarget = typeof req.body?.target === "string" ? req.body.target.trim() : "";
    const level = ["Beginner", "Intermediate", "Advanced"].includes(req.body?.level)
      ? req.body.level
      : "Beginner";
    const weeklyHours = Math.min(Math.max(Number(req.body?.weeklyHours) || 10, 3), 40);
    const focusAreas =
      typeof req.body?.focusAreas === "string" ? req.body.focusAreas.trim().slice(0, 240) : "";

    if (!rawTarget || rawTarget.length < 2) {
      res.status(400).json({ error: "Please enter a target job role or technology." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "Roadmap generation service is not configured yet. Please set GEMINI_API_KEY in Settings > Secrets, or explore our curated learning roadmaps.",
      });
      return;
    }

    const target = rawTarget.slice(0, 100);
    const prompt = [
      `Create a practical, student-friendly, sequential learning roadmap for: "${target}".`,
      `Current experience level: ${level}.`,
      `Study pace: ${weeklyHours} hours per week.`,
      focusAreas ? `Extra focus areas requested: ${focusAreas}.` : "",
      `Requirements:`,
      `- Include exactly 4 progressive phases (from core foundations to deployment/capstone).`,
      `- Recommend 3 to 4 genuinely free resources per phase, ensuring the overall roadmap includes courses from ALL FOUR providers: YouTube, freeCodeCamp, NPTEL, and Official Docs.`,
      `- Make totalWeeks mathematically consistent with totalHours / ${weeklyHours} (rounded sensibly).`,
      `- Keep URLs strictly accurate and durable: for YouTube, use https://www.youtube.com/results?search_query=... with specific encoded course search terms so links always resolve cleanly; for Official Docs, link directly to real documentation sites; for freeCodeCamp use https://www.freecodecamp.org/learn/ or verified topic paths; for NPTEL use https://nptel.ac.in/courses.`,
      `- Keep descriptions crisp, direct, and free of buzzwords.`,
    ]
      .filter(Boolean)
      .join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction:
        "You are an expert computer science educator designing structured, free, self-paced career roadmaps for university students and early-career developers. Return only clean structured JSON matching the provided schema.",
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: ROADMAP_SCHEMA,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: "Received an empty response while generating the roadmap." });
      return;
    }

    const parsed = JSON.parse(jsonText);
    const slug = target
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    const id = `gen-${slug || "roadmap"}-${Date.now()}`;

    const normalized = {
      id,
      title: String(parsed.title || target),
      category: String(parsed.category || "Software Engineering"),
      summary: String(parsed.summary || ""),
      level,
      weeklyHours,
      totalWeeks: Math.max(1, Number(parsed.totalWeeks) || 12),
      totalHours: Math.max(4, Number(parsed.totalHours) || weeklyHours * 12),
      prerequisites: Array.isArray(parsed.prerequisites)
        ? parsed.prerequisites.slice(0, 5).map(String)
        : [],
      source: "ai",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      phases: Array.isArray(parsed.phases)
        ? parsed.phases.slice(0, 5).map((phase: Record<string, unknown>, pIdx: number) => ({
            id: `${id}-p${pIdx + 1}`,
            order: pIdx + 1,
            title: String(phase.title || `Phase ${pIdx + 1}`),
            durationWeeks: Math.max(1, Number(phase.durationWeeks) || 3),
            objective: String(phase.objective || ""),
            skills: Array.isArray(phase.skills) ? phase.skills.slice(0, 8).map(String) : [],
            courses: Array.isArray(phase.courses)
              ? phase.courses.slice(0, 5).map((c: Record<string, unknown>, cIdx: number) => {
                  const providerRaw = String(c.provider || "Official Docs");
                  const validProvider = ["YouTube", "freeCodeCamp", "NPTEL", "Official Docs"].includes(
                    providerRaw
                  )
                    ? providerRaw
                    : "Official Docs";
                  const rawUrl = String(c.url || "").trim();
                  const safeUrl =
                    rawUrl.startsWith("https://") || rawUrl.startsWith("http://")
                      ? rawUrl
                      : validProvider === "YouTube"
                        ? `https://www.youtube.com/results?search_query=${encodeURIComponent(
                            String(c.title || target)
                          )}`
                        : validProvider === "freeCodeCamp"
                          ? "https://www.freecodecamp.org/learn/"
                          : validProvider === "NPTEL"
                            ? "https://nptel.ac.in/courses"
                            : "https://developer.mozilla.org/en-US/";
                  return {
                    id: `${id}-p${pIdx + 1}-c${cIdx + 1}`,
                    title: String(c.title || "Recommended Resource"),
                    provider: validProvider,
                    creator: String(c.creator || validProvider),
                    format: String(c.format || "Course"),
                    durationHours: Math.max(1, Number(c.durationHours) || 6),
                    difficulty: ["Beginner", "Intermediate", "Advanced"].includes(
                      String(c.difficulty)
                    )
                      ? String(c.difficulty)
                      : level,
                    description: String(c.description || ""),
                    url: safeUrl,
                    completed: false,
                    note: "",
                  };
                })
              : [],
            project: {
              title: String(phase.projectTitle || "Milestone Project"),
              summary: String(phase.projectSummary || "Apply concepts from this phase in a practical build."),
              deliverables: Array.isArray(phase.projectDeliverables)
                ? phase.projectDeliverables.slice(0, 5).map((d: unknown, dIdx: number) => ({
                    id: `${id}-p${pIdx + 1}-d${dIdx + 1}`,
                    text: String(d),
                    done: false,
                  }))
                : [],
            },
          }))
        : [],
    };

    res.json(normalized);
  } catch (err: unknown) {
    console.error("Error generating roadmap:", err);
    const status = (err as { status?: number })?.status;
    const message = err instanceof Error ? err.message : "Failed to generate roadmap.";
    if (status === 429) {
      res.status(429).json({
        error: "Rate limit reached while generating the roadmap. Please try again in a moment.",
      });
      return;
    }
    if (status === 400 || status === 403 || message.toLowerCase().includes("api key")) {
      res.status(502).json({
        error:
          "Unable to authenticate the AI roadmap service. Please verify GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }
    res.status(500).json({
      error: "We could not generate that roadmap right now. Please try again or pick a curated track.",
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SkillCircle server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
