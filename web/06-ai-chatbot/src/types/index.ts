export type Role = "user" | "assistant" | "system";

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: Date;
}

export interface ChatConfig {
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
}

export type AIProvider = "openai" | "anthropic";

export interface Persona {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  avatar: string;
  color: string;
}
