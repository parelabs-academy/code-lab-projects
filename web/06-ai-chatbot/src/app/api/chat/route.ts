import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { getPersona } from "@/app/lib/personas";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages, personaId, provider = "openai" } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response("Invalid messages", { status: 400 });
    }

    const persona = getPersona(personaId ?? "assistant");

    const systemMessage = {
      role: "system" as const,
      content: persona.systemPrompt,
    };

    if (provider === "anthropic") {
      const result = streamText({
        model: anthropic("claude-3-5-haiku-20241022"),
        system: persona.systemPrompt,
        messages,
        maxTokens: 2048,
        temperature: 0.7,
      });
      return result.toDataStreamResponse();
    }

    // Default: OpenAI
    const result = streamText({
      model: openai("gpt-4o-mini"),
      messages: [systemMessage, ...messages],
      maxTokens: 2048,
      temperature: 0.7,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("[chat/route]", error);
    return new Response("Internal server error", { status: 500 });
  }
}
