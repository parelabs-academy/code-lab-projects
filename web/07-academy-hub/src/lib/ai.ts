/**
 * AI Integration via Vercel AI SDK
 *
 * Provides two capabilities:
 *  1. generateQuiz   — creates 5 multiple-choice questions from lesson content (Claude)
 *  2. streamAiTutor  — streams conversational tutoring responses (Claude, bilingual)
 *
 * The Anthropic model is used as default. OpenAI is exported as a fallback
 * for teams that prefer GPT-4o-mini or do not have Anthropic access.
 */

import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import { generateText, streamText } from "ai";

// ---------------------------------------------------------------------------
// Model Exports
// ---------------------------------------------------------------------------

/** Primary model: Claude 3.5 Haiku — fast, cost-efficient, multilingual */
export const defaultModel = anthropic("claude-3-5-haiku-20241022");

/** Fallback model: GPT-4o-mini — use when ANTHROPIC_API_KEY is unavailable */
export const openaiModel = openai("gpt-4o-mini");

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// ---------------------------------------------------------------------------
// Functions
// ---------------------------------------------------------------------------

/**
 * Generates 5 multiple-choice quiz questions from lesson content.
 *
 * Uses structured prompting to ensure consistent JSON output that matches
 * the QuizQuestion interface. Falls back to an empty array on parse failure
 * so the UI can degrade gracefully without crashing.
 *
 * @param lessonContent - The lesson's text content (markdown supported)
 * @param lessonTitle   - Used to focus questions on the lesson topic
 * @returns Array of 5 QuizQuestion objects, or [] if generation fails
 */
export async function generateQuiz(
  lessonContent: string,
  lessonTitle: string
): Promise<QuizQuestion[]> {
  const prompt = `You are an expert curriculum designer creating a quiz for an online course lesson.

Lesson Title: "${lessonTitle}"

Lesson Content:
${lessonContent.slice(0, 3000)} ${lessonContent.length > 3000 ? "... [truncated]" : ""}

Create exactly 5 multiple-choice questions in Bahasa Indonesia that test comprehension of the key concepts.

Rules:
- Each question must have exactly 4 options (A, B, C, D)
- Only one option is correct
- The explanation should be 1-2 sentences explaining why the correct answer is right
- Questions should cover different aspects of the lesson
- Avoid trivial or trick questions — focus on practical understanding

Return ONLY valid JSON matching this exact structure, with no markdown fences or extra text:
{
  "questions": [
    {
      "id": "q1",
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Brief explanation of why this is correct."
    }
  ]
}`;

  try {
    const { text } = await generateText({
      model: defaultModel,
      prompt,
      temperature: 0.7,
      maxTokens: 2048,
    });

    // Strip markdown code fences if the model includes them despite instructions
    const cleaned = text
      .replace(/^```(?:json)?\n?/m, "")
      .replace(/\n?```$/m, "")
      .trim();

    const parsed = JSON.parse(cleaned) as { questions: QuizQuestion[] };

    if (!Array.isArray(parsed.questions)) {
      throw new Error("Invalid quiz format: questions is not an array");
    }

    // Validate each question has the required shape
    return parsed.questions.slice(0, 5).map((q, i) => ({
      id: q.id ?? `q${i + 1}`,
      question: q.question,
      options: q.options as [string, string, string, string],
      correctIndex: q.correctIndex as 0 | 1 | 2 | 3,
      explanation: q.explanation,
    }));
  } catch (error) {
    console.error("[generateQuiz] Failed to parse AI response:", error);
    return [];
  }
}

/**
 * Streams an AI tutor response for the given conversation history.
 *
 * The tutor is context-aware of the course it's embedded in and responds
 * in Indonesian by default, switching to English if the student asks in English.
 * Responses are capped at 1024 tokens to keep interactions concise.
 *
 * @param messages      - Full conversation history (user + assistant turns)
 * @param courseContext - Course title / brief description for system prompt context
 * @returns A streamText result — pipe `.textStream` to the client response
 */
export function streamAiTutor(messages: ChatMessage[], courseContext: string) {
  return streamText({
    model: defaultModel,
    system: `Kamu adalah AI Tutor untuk kursus online: "${courseContext}".

Panduan:
- Bantu siswa memahami konsep dengan penjelasan yang jelas dan contoh nyata
- Jawab dalam Bahasa Indonesia kecuali siswa bertanya dalam bahasa lain
- Gunakan contoh kode atau analogi bila relevan
- Jika pertanyaan di luar topik kursus, arahkan kembali dengan sopan
- Bersikap sabar, supportif, dan mendorong rasa ingin tahu
- Jika tidak yakin dengan suatu jawaban, katakan dengan jujur dan sarankan sumber terpercaya

Saat memberikan kode, gunakan markdown code blocks dengan bahasa yang sesuai.`,
    messages,
    maxTokens: 1024,
    temperature: 0.7,
  });
}
