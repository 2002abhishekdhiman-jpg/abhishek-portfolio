import { Router, Request, Response } from "express";
import { requireAuth, requirePermission } from "../../middleware/auth";
import { ApiError } from "../../utils/api-error";
import { generateChatResponse, isAIConfigured, getAIConfig } from "../../services/ai.service";

/**
 * AI Studio Admin Router
 * Provides admin interface for managing AI features.
 */
export const chatbotAdminRouter = Router();

// All routes require authentication and content:write permission
chatbotAdminRouter.use(requireAuth);
chatbotAdminRouter.use(requirePermission("content:write"));

/**
 * GET /api/admin/chatbot/status
 * Get AI provider configuration status.
 */
chatbotAdminRouter.get("/status", async (req: Request, res: Response, next) => {
  try {
    const config = getAIConfig();
    res.json({
      success: true,
      data: {
        configured: isAIConfigured(),
        provider: config.provider,
        model: config.model,
        embeddingModel: config.embeddingModel,
        // Never expose API key
      },
    });
  } catch (error: any) {
    next(error);
  }
});

/**
 * POST /api/admin/chatbot/test
 * Test the chatbot with a question (admin only).
 */
chatbotAdminRouter.post("/test", async (req: Request, res: Response, next) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string") {
      return next(ApiError.badRequest("question", "A valid question is required."));
    }

    if (!isAIConfigured()) {
      return next(ApiError.notConfigured("AI provider is not configured."));
    }

    const messages = [
      {
        role: "system" as const,
        content:
          "You are Ask Abhishek, a helpful AI assistant for Abhishek's portfolio. " +
          "Answer only using verified portfolio information. Be concise and professional.",
      },
      { role: "user" as const, content: question },
    ];

    const response = await generateChatResponse(messages, {
      temperature: 0.7,
      maxTokens: 500,
    });

    res.json({
      success: true,
      data: {
        question,
        response,
        provider: getAIConfig().provider,
      },
    });
  } catch (error: any) {
    if (error instanceof ApiError) {
      return next(error);
    }
    next(ApiError.internal("Failed to test chatbot."));
  }
});

/**
 * POST /api/admin/chatbot/reindex
 * Reindex all public portfolio content for the AI knowledge base.
 */
chatbotAdminRouter.post("/reindex", async (req: Request, res: Response, next) => {
  try {
    // This is a placeholder - actual reindexing will be implemented
    // when RAG is fully wired up
    res.json({
      success: true,
      data: {
        message: "Reindexing started. This feature requires full RAG implementation.",
        totalDocuments: 0,
        successCount: 0,
        failureCount: 0,
        errors: [],
      },
    });
  } catch (error: any) {
    next(error);
  }
});