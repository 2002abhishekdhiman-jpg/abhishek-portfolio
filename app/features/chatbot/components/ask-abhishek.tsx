"use client";

import { useEffect, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { getApiBaseUrl } from "@/lib/api-client";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "Who is Abhishek?",
  "What technologies does he know?",
  "What projects has he built?",
  "What services does he provide?",
  "What is his education?",
  "How can I contact him?",
  "Is he available for work?",
];

export function AskAbhishek() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm Ask Abhishek, your AI assistant. I can help you learn about Abhishek's portfolio, projects, skills, and more. What would you like to know?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [counter, setCounter] = useState(0);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    const container = document.querySelector(
      ".fixed.bottom-6.right-6\\/5.w-full.max-w-md",
    ) as HTMLElement | null;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    setCounter((c) => c + 1);
    const newCounter = counter + 1;
    const userMessage: Message = {
      id: `user-${newCounter}`,
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const conversationHistory = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const response = await fetch(`${getApiBaseUrl()}/chatbot/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, conversationHistory }),
      });

      if (!response.ok) {
        const errorData = (await response.json()) as {
          error?: { message: string };
        };
        throw new Error(errorData?.error?.message || "Failed to get response from AI.");
      }

      const data = (await response.json()) as { response: string };
      const assistantMessage: Message = {
        id: `assistant-${newCounter}`,
        role: "assistant",
        content: data.response || "I'm sorry, I couldn't generate a response.",
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: unknown) {
      setLoading(false);
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred. Please try again.",
      );
      const errorMessage: Message = {
        id: `assistant-${newCounter}`,
        role: "assistant",
        content:
          "I'm sorry, I encountered an error. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    setCounter(0);
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Hello! I'm Ask Abhishek, your AI assistant. I can help you learn about Abhishek's portfolio, projects, skills, and more. What would you like to know?",
      },
    ]);
    setError(null);
  };

  const handleSuggestedQuestion = (question: string) => {
    sendMessage(question);
  };

  // Scroll to bottom after render
  useEffect(() => {
    const container = document.querySelector(
      ".fixed.bottom-6.right-6\\/5.w-full.max-w-md",
    ) as HTMLElement | null;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  return (
    <>
      {/* Floating chat button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        suppressHydrationWarning
        className={`fixed bottom-4 right-4 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 sm:bottom-6 sm:right-6 ${
          isOpen ? "pointer-events-none scale-90 opacity-0" : "scale-100 opacity-100"
        }`}
        aria-label="Open Ask Abhishek chatbot"
        aria-hidden={isOpen}
      >
        <MessageCircle className="size-6" />
      </button>

      {/* Chat panel */}
      <div
        className={`fixed bottom-4 left-4 right-4 z-50 transition-all duration-300 ease-out sm:bottom-6 sm:left-auto sm:right-6 sm:w-full sm:max-w-md ${
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-4 scale-95 opacity-0"
        }`}
      >
        <GlassCard className="h-[600px] max-h-[80vh]" contentClassName="flex flex-col" tilt={4}>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Bot className="size-5 text-accent" />
                <h3 className="font-semibold text-foreground">Ask Abhishek</h3>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClear}
                  aria-label="Clear conversation"
                >
                  <Trash2 className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                >
                  <X className="size-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-4"
              style={{ overscrollBehavior: "contain" }}
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-foreground"
                    }`}
                  >
                    <p
                      className={
                        message.role === "user"
                          ? "whitespace-pre-wrap text-sm"
                          : "whitespace-pre-wrap text-sm"
                      }
                    >
                      {message.content}
                    </p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] rounded-lg bg-secondary px-4 py-2">
                    <Loader2 className="size-4 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
                  {error}
                </div>
              )}

              <div style={{ height: "100px" }} />
            </div>

            {/* Suggested questions */}
            {messages.length === 1 && (
              <div className="border-t border-border p-4">
                <p className="text-xs text-muted-foreground mb-2">
                  Suggested questions:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((question) => {
                    const escaped = question.replace("'", "&apos;");
                    return (
                      <button
                        key={question}
                        type="button"
                        onClick={() => handleSuggestedQuestion(question)}
                        suppressHydrationWarning
                        className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs text-foreground hover:bg-secondary transition-colors"
                      >
                        {escaped}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSubmit} className="border-t border-border p-4">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question..."
                  disabled={loading}
                  className="flex-1"
                />
                <Button type="submit" disabled={loading || !input.trim()} size="icon">
                  <Send className="size-4" />
                </Button>
              </div>
            </form>
          </GlassCard>
        </div>
    </>
  );
}