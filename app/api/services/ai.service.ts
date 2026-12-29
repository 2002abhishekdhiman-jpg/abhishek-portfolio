import { env } from "../config/env";
import { ApiError } from "../utils/api-error";

export type AIProvider = "openai" | "anthropic" | "google";

export interface AIConfig {
  provider: AIProvider | null;
  apiKey: string | null | undefined;
  model: string | undefined;
  embeddingModel: string | undefined;
}

interface OpenAIEmbeddingResponse {
  data: Array<{ embedding: number[] }>;
}

interface OpenAIChatMessage {
  role: string;
  content: string;
}

interface OpenAIChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{ index: number; message: OpenAIChatMessage; finish_reason: string }>;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

interface AnthropicCompletionResponse {
  id: string;
  type: string;
  role: string;
  content: Array<{ type: string; text: string }>;
  model: string;
  stop_reason: string;
  usage?: { input_tokens: number; output_tokens: number };
}

interface GeminiChatResponse {
  candidates?: Array<{ content: { parts: Array<{ text: string }> }; finishReason?: string }>;
  usageMetadata?: { promptTokenCount: number; candidatesTokenCount: number; totalTokenCount: number };
}

export function getAIConfig(): AIConfig {
  const provider = env.AI_PROVIDER as AIProvider | undefined;
  let effectiveProvider: AIProvider | null = null;

  if (provider) {
    effectiveProvider = provider;
  } else if (env.ANTHROPIC_API_KEY) {
    effectiveProvider = "anthropic";
  } else if (env.GOOGLE_AI_API_KEY) {
    effectiveProvider = "google";
  } else if (env.OPENAI_API_KEY) {
    effectiveProvider = "openai";
  }

  let effectiveKey: string | undefined;
  if (effectiveProvider === "openai") {
    effectiveKey = env.OPENAI_API_KEY;
  } else if (effectiveProvider === "anthropic") {
    effectiveKey = env.ANTHROPIC_API_KEY;
  } else if (effectiveProvider === "google") {
    effectiveKey = env.GOOGLE_AI_API_KEY;
  }

  return {
    provider: effectiveProvider,
    apiKey: effectiveProvider ? effectiveKey || undefined : null,
    model: env.AI_MODEL,
    embeddingModel: env.AI_EMBEDDING_MODEL,
  };
}

export function isAIConfigured(): boolean {
  const config = getAIConfig();
  return config.provider !== null && config.apiKey !== null;
}

export async function generateEmbeddings(text: string): Promise<number[][]> {
  if (!isAIConfigured()) {
    throw ApiError.notConfigured("AI provider is not configured. Set AI_PROVIDER and AI_PROVIDER_API_KEY.");
  }

  const config = getAIConfig();
  const provider = config.provider!;
  const apiKey = config.apiKey!;

  switch (provider) {
    case "openai": {
      const response = await fetch("https://api.openai.com/v1/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ input: text, model: config.embeddingModel || "text-embedding-3-small" }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw ApiError.internal(`OpenAI embedding error: ${JSON.stringify(errorData)}`);
      }

      const data = (await response.json()) as OpenAIEmbeddingResponse;
      return data.data.map((item) => item.embedding);
    }

    case "anthropic": {
      throw ApiError.notImplemented("Anthropic embeddings are not yet supported via this endpoint. Use OpenAI embeddings instead.");
    }

    case "google": {
      const embeddingModel = config.embeddingModel || "text-embedding-001";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${embeddingModel}:embedContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: text,
          taskType: "RETRIEVAL_QUERY",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw ApiError.internal(`Google embedding error: ${JSON.stringify(errorData)}`);
      }

      const data = await response.json() as { embedding?: number[] };
      if (data && data.embedding && Array.isArray(data.embedding)) {
        return [data.embedding as number[]];
      }
      throw ApiError.internal("Google embedding response did not contain expected embedding data.");
    }

    default:
      throw ApiError.notImplemented(`Embedding generation for ${provider} provider is not yet implemented.`);
  }
}

export async function generateChatResponse(
  messages: Array<{ role: string; content: string }>,
  options?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  if (!isAIConfigured()) {
    throw ApiError.notConfigured("AI provider is not configured.");
  }

  const config = getAIConfig();
  const provider = config.provider!;
  const apiKey = config.apiKey!;

  switch (provider) {
    case "openai": {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: config.model || "gpt-4o-mini",
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 1000,
          messages,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw ApiError.internal(`OpenAI chat error: ${JSON.stringify(errorData)}`);
      }

      const data = (await response.json()) as OpenAIChatCompletionResponse;
      const content = data.choices?.[0]?.message?.content || "";
      return content;
    }

    case "anthropic": {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "Anthropic-Version": "2023-06-01",
        },
        body: JSON.stringify({
          model: config.model || "claude-3-haiku-20240307",
          max_tokens: options?.maxTokens ?? 1000,
          temperature: options?.temperature ?? 0.7,
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw ApiError.internal(`Anthropic chat error: ${JSON.stringify(errorData)}`);
      }

      const textResponse = (await response.json()) as AnthropicCompletionResponse;
      const content = textResponse.content?.[0]?.text || "";
      return content;
    }

    case "google": {
      const systemInstruction = "You are Ask Abhishek, a helpful AI assistant for Abhishek's portfolio. Answer only using verified portfolio information. Be concise and professional.";
      const contents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const modelName = config.model || "gemini-1.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents,
          systemInstruction,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw ApiError.internal(`Google Gemini chat error: ${JSON.stringify(errorData)}`);
      }

      const textResponse = await response.json() as GeminiChatResponse;
      const content = textResponse.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return content;
    }

    default:
      throw ApiError.notImplemented(`Chat completion for ${provider} provider is not yet implemented.`);
  }
}

export async function reindexKnowledgeBase(): Promise<{
  totalDocuments: number;
  successCount: number;
  failureCount: number;
  errors: Array<{ entity: string; error: string }>;
}> {
  return {
    totalDocuments: 0,
    successCount: 0,
    failureCount: 0,
    errors: [],
  };
}

export default { getAIConfig, isAIConfigured, generateEmbeddings, generateChatResponse, reindexKnowledgeBase };