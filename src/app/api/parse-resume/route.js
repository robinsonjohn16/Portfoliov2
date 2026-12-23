import { NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { checkRateLimit, getRateLimitIp } from "@/lib/api-helpers";
import { extractDocumentText, ExtractorBusyError } from "@/lib/extract-document";

// Supported file extensions (LangChain-typical formats: PDF, DOCX, TXT, CSV)
const SUPPORTED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".txt", ".csv"]);
const SUPPORTED_MIMES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "text/plain",
  "text/csv",
]);

const LIMIT = 10;
const WINDOW_MS = 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
// No login is needed here and every call is billed to us, so cap a visitor and the total.
const HOURLY_PER_VISITOR = 40;
const DAILY_TOTAL = 2000;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** An error whose message is written for the user; anything else stays in the logs. */
class ResumeReadError extends Error {}
const BUSY_MESSAGE = "Too many requests. Please try again in a minute.";

function getExtension(filename) {
  if (!filename || typeof filename !== "string") return "";
  const i = filename.lastIndexOf(".");
  return i >= 0 ? filename.slice(i).toLowerCase() : "";
}

async function extractTextFromBuffer(buffer, extension, mimeType, visitor) {
  const ext = extension || "";
  if (ext === ".txt" || mimeType === "text/plain") {
    return buffer.toString("utf-8");
  }
  if (ext === ".csv" || mimeType === "text/csv") {
    return buffer.toString("utf-8");
  }
  if (ext === ".pdf" || mimeType === "application/pdf") {
    try {
      return await extractDocumentText(buffer, "pdf", visitor);
    } catch (err) {
      if (err instanceof ExtractorBusyError) throw new ResumeReadError(BUSY_MESSAGE);
      console.warn("[parse-resume] PDF parse failed:", err?.message || err);
      throw new ResumeReadError("This PDF couldn't be read (corrupt or unsupported). Try a different file or paste the text instead.");
    }
  }
  if ([".doc", ".docx"].includes(ext) || mimeType?.includes("wordprocessingml") || mimeType === "application/msword") {
    try {
      return await extractDocumentText(buffer, "docx", visitor);
    } catch (err) {
      if (err instanceof ExtractorBusyError) throw new ResumeReadError(BUSY_MESSAGE);
      console.warn("[parse-resume] DOCX parse failed:", err?.message || err);
      throw new ResumeReadError("This document couldn't be read. Try a different file or paste the text instead.");
    }
  }
  return "";
}

function isSupportedFile(filename, mimeType) {
  const ext = getExtension(filename);
  if (SUPPORTED_EXTENSIONS.has(ext)) return true;
  if (mimeType && SUPPORTED_MIMES.has(mimeType)) return true;
  return false;
}

// Elegance template default colors (match builder defaults)
const ELEGANCE_DEFAULT_CUSTOMIZATION = {
  primaryColor: "#d97706",
  secondaryColor: "#b45309",
  backgroundColor: "#faf9f6",
  textColor: "#1c1917",
  textMutedColor: "#78716c",
};

// Map user color preference string to elegance theme (template-specific)
function colorPreferenceToCustomization(preference) {
  if (!preference || typeof preference !== "string") return null;
  const p = preference.trim().toLowerCase();
  const presets = {
    amber: { primaryColor: "#d97706", secondaryColor: "#b45309", backgroundColor: "#faf9f6", textColor: "#1c1917", textMutedColor: "#78716c" },
    blue: { primaryColor: "#2563eb", secondaryColor: "#1d4ed8", backgroundColor: "#f8fafc", textColor: "#0f172a", textMutedColor: "#64748b" },
    slate: { primaryColor: "#475569", secondaryColor: "#334155", backgroundColor: "#f8fafc", textColor: "#0f172a", textMutedColor: "#64748b" },
    emerald: { primaryColor: "#059669", secondaryColor: "#047857", backgroundColor: "#f0fdf4", textColor: "#064e3b", textMutedColor: "#6b7280" },
    violet: { primaryColor: "#7c3aed", secondaryColor: "#6d28d9", backgroundColor: "#faf5ff", textColor: "#2e1065", textMutedColor: "#6b7280" },
  };
  return presets[p] || null;
}

const BUILDER_OUTPUT_SCHEMA = `Return a single JSON object (no markdown, no code fence) with exactly these keys:
- fullName (string)
- professionalTitle (string)
- email (string, or empty if not found)
- phone (string, or empty if not found)
- location (string, or empty if not found)
- aboutOrResume (string: summary/bio extracted or synthesized from the resume)
- skills (array of { name: string, level: string } e.g. "Intermediate"/"Advanced", max 12 items)
- experience (array of { title: string, company: string, period: string, description: string }, max 8 items)
- education (array of { school: string, degree: string, period: string, details: string }, max 6 items)

Extract from the resume text; if a field is missing, use empty string or empty array. Keep descriptions concise.`;

export async function POST(request) {
  try {
    const ip = getRateLimitIp(request.headers);
    if (
      !checkRateLimit(`parse-resume:${ip}`, LIMIT, WINDOW_MS) ||
      !checkRateLimit(`parse-resume-hour:${ip}`, HOURLY_PER_VISITOR, HOUR_MS)
    ) {
      return NextResponse.json({ error: BUSY_MESSAGE }, { status: 429 });
    }

    const contentType = request.headers.get("content-type") || "";
    let userText = "";
    let colorPreference = null;
    let fileText = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      userText = (formData.get("text") || "").toString().trim();
      const pref = formData.get("colorPreference");
      colorPreference = pref != null ? String(pref).trim() : null;

      const file = formData.get("file");
      if (file && file instanceof Blob && file.size > 0) {
        const name = file.name || "";
        const mime = file.type || "";
        if (!isSupportedFile(name, mime)) {
          return NextResponse.json(
            {
              error: "Unsupported file format. Please use PDF, DOC/DOCX, TXT, or CSV.",
              code: "UNSUPPORTED_FORMAT",
            },
            { status: 415 }
          );
        }
        if (file.size > MAX_FILE_BYTES) {
          return NextResponse.json({ error: "File too large. Maximum size is 10MB." }, { status: 413 });
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        const ext = getExtension(name);
        fileText = await extractTextFromBuffer(buffer, ext, mime, ip);
      }
    } else {
      const body = await request.json().catch(() => ({}));
      userText = (body?.text ?? body?.aboutOrResume ?? "").toString().trim();
      const pref = body?.colorPreference;
      colorPreference = pref != null ? String(pref).trim() : null;
    }

    const combinedInput = [fileText, userText].filter(Boolean).join("\n\n").trim();
    if (!combinedInput) {
      return NextResponse.json(
        { error: "Please provide resume text or upload a supported file (PDF, DOC/DOCX, TXT, CSV)." },
        { status: 400 }
      );
    }

    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      return NextResponse.json(
        { error: "AI service is not configured. Please try again later." },
        { status: 503 }
      );
    }

    if (!checkRateLimit("parse-resume-total", DAILY_TOTAL, 24 * HOUR_MS)) {
      console.warn("[parse-resume] Daily total reached.");
      return NextResponse.json({ error: BUSY_MESSAGE }, { status: 429 });
    }

    const model = new ChatOpenAI({
      model: "gpt-4o-mini",
      temperature: 0.2,
      apiKey: openaiKey,
      maxTokens: 6000,
      timeout: 60_000,
      maxRetries: 2,
    });

    const prompt = `${BUILDER_OUTPUT_SCHEMA}\n\nResume or content to parse:\n\n${combinedInput.slice(0, 12000)}`;
    const response = await model.invoke([new HumanMessage(prompt)]);
    let raw = typeof response.content === "string" ? response.content : "";

    // Strip possible markdown code block
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : raw;
    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      parsed = {
        fullName: "",
        professionalTitle: "",
        email: "",
        phone: "",
        location: "",
        aboutOrResume: combinedInput.slice(0, 3000),
        skills: [],
        experience: [],
        education: [],
      };
    }

    const customization = colorPreferenceToCustomization(colorPreference) || ELEGANCE_DEFAULT_CUSTOMIZATION;

    const payload = {
      fullName: String(parsed.fullName ?? "").trim(),
      professionalTitle: String(parsed.professionalTitle ?? "").trim(),
      email: String(parsed.email ?? "").trim(),
      phone: String(parsed.phone ?? "").trim(),
      location: String(parsed.location ?? "").trim(),
      aboutOrResume: String(parsed.aboutOrResume ?? combinedInput).trim().slice(0, 15000),
      source: fileText ? "upload" : "paste",
      analyzedAt: new Date().toISOString(),
      templateId: "elegance",
      customization,
      skills: Array.isArray(parsed.skills)
        ? parsed.skills.slice(0, 12).map((s, i) => ({ id: `skill-${Date.now()}-${i}`, name: String(s?.name ?? "").trim(), level: String(s?.level ?? "Intermediate").trim() }))
        : [],
      experience: Array.isArray(parsed.experience)
        ? parsed.experience.slice(0, 8).map((e, i) => ({
            id: `exp-${Date.now()}-${i}`,
            title: String(e?.title ?? "").trim(),
            company: String(e?.company ?? "").trim(),
            period: String(e?.period ?? "").trim(),
            description: String(e?.description ?? "").trim(),
          }))
        : [],
      education: Array.isArray(parsed.education)
        ? parsed.education.slice(0, 6).map((e, i) => ({
            id: `edu-${Date.now()}-${i}`,
            school: String(e?.school ?? "").trim(),
            degree: String(e?.degree ?? "").trim(),
            period: String(e?.period ?? "").trim(),
            details: String(e?.details ?? "").trim(),
          }))
        : [],
    };

    return NextResponse.json(payload);
  } catch (e) {
    console.error("[parse-resume]", e);
    return NextResponse.json(
      {
        error:
          e instanceof ResumeReadError
            ? e.message
            : "Invalid request or failed to parse. Please try again.",
      },
      { status: 400 }
    );
  }
}
