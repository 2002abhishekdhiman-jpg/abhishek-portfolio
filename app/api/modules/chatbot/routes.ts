import { Router, Request, Response } from "express";
import { generateChatResponse, generateEmbeddings, isAIConfigured, getAIConfig } from "../../services/ai.service";
import { ApiError } from "../../utils/api-error";

/**
 * POST /api/chatbot/message
 * Send a message to the AI chatbot and get a streaming/text response.
 */
export const chatbotPublicRouter = Router();

chatbotPublicRouter.post(
  "/message",
  async (req: Request, res: Response, next) => {
    try {
      const { message, conversationHistory } = req.body;

      if (!message || typeof message !== "string") {
        return next(
          ApiError.badRequest("message", "A valid message string is required.")
        );
      }

      // Check if AI is configured
      if (!isAIConfigured()) {
        return next(
          ApiError.notConfigured(
            "AI provider is not configured. Please set AI_PROVIDER and the corresponding API key."
          )
        );
      }

      // Build messages for the AI provider
      const systemMessage = {
        role: "system" as const,
        content:
          "You are Ask Abhishek, a helpful AI assistant for Abhishek's portfolio. " +
          "Answer only using verified portfolio information. Be concise and professional. " +
          "If information is unavailable, clearly say so. Do not invent experience, achievements, projects, or clients.",
      };

      const userMessages: Array<{ role: string; content: string }> = [
        systemMessage,
      ];

      // Add conversation history if provided
      if (conversationHistory && Array.isArray(conversationHistory)) {
        // Last 5 exchanges to keep context manageable
        const recent = conversationHistory.slice(-10);
        recent.forEach((msg) => {
          const role = msg.role === "assistant" ? "assistant" : "user";
          userMessages.push({ role, content: msg.content });
        });
      }

      // Add the current user message
      userMessages.push({ role: "user" as const, content: message });

      // Get response from AI provider
      const response = await generateChatResponse(userMessages, {
        temperature: 0.7,
        maxTokens: 1000,
      });

      res.json({
        success: true,
        response,
        provider: getAIConfig().provider,
      });
    } catch (error: any) {
      if (error instanceof ApiError) {
        return next(error);
      }
      next(
        ApiError.internal(
          "An unexpected error occurred while processing your AI request."
        )
      );
    }
  }
);

/**
 * POST /api/chatbot/embeddings
 * Generate embeddings for text (used for RAG).
 */
chatbotPublicRouter.post(
  "/embeddings",
  async (req: Request, res: Response, next) => {
    try {
      const { text } = req.body;

      if (!text || typeof text !== "string") {
        return next(
          ApiError.badRequest("text", "A valid text string is required.")
        );
      }

      if (!isAIConfigured()) {
        return next(
          ApiError.notConfigured("AI provider is not configured.")
        );
      }

      const embedding = await generateEmbeddings(text);

      res.json({
        success: true,
        embedding,
        model: getAIConfig().embeddingModel,
      });
    } catch (error: any) {
      if (error instanceof ApiError) {
        return next(error);
      }
      next(
        ApiError.internal(
          "An unexpected error occurred while generating embeddings."
        )
      );
    }
  }
);

/**
 * GET /api/chatbot/status
 * Check AI provider status and configuration.
 */
chatbotPublicRouter.get("/status", async (req: Request, res: Response, next) => {
  try {
    const config = getAIConfig();
    res.json({
      success: true,
      configured: isAIConfigured(),
      provider: config.provider,
      model: config.model,
    });
  } catch (error: any) {
    next(error);
  }
});