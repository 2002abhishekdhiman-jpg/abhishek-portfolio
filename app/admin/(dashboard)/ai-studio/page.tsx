"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { adminApi } from "@/lib/admin-api-client";
import { ApiClientError } from "@/lib/api-client";

type ProviderStatus = "configured" | "not-configured" | "error";

interface ProviderConfig {
  provider: string | null;
  model: string | null;
  embeddingModel: string | null;
  apiKeyConfigured: boolean;
}

interface ChatTestResult {
  question: string;
  response: string | null;
  error: string | null;
  timestamp: string;
}

export default function AdminAiStudioPage() {
  const [providerStatus, setProviderStatus] = useState<ProviderStatus | null>(null);
  const [providerConfig, setProviderConfig] = useState<ProviderConfig | null>(null);
  const [testResult, setTestResult] = useState<ChatTestResult | null>(null);
  const [testQuestion, setTestQuestion] = useState("");
  const [retrievalResults, setRetrievalResults] = useState<Array<{ content: string; metadata: Record<string, unknown> }>>([]);
  const [aiInstructions, setAiInstructions] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch provider status from API
  useEffect(() => {
    async function loadProviderStatus() {
      try {
        const result = await adminApi<{ configured: boolean; provider?: string; model?: string; embeddingModel?: string }>("/admin/chatbot/status");
        const data = result.data;
        setProviderStatus(data?.configured ? "configured" : "not-configured");
        setProviderConfig({
          provider: data?.provider || null,
          model: data?.model || null,
          embeddingModel: data?.embeddingModel || null,
          apiKeyConfigured: data?.configured || false,
        });
      } catch (error: unknown) {
        if (error instanceof ApiClientError && error.code === "UNAUTHORIZED") {
          setProviderStatus("not-configured");
        } else {
          setProviderStatus("error");
        }
      }
    }
    loadProviderStatus();
  }, []);

  // Trigger reindexing
  const handleReindex = async () => {
    setLoading(true);
    try {
      await adminApi("/admin/chatbot/reindex", { method: "POST" });
      // In a full implementation, we'd poll for indexing progress
    } catch {
      // Handle error silently for now
    } finally {
      setLoading(false);
    }
  };

  // Test chatbot with a question
  const handleTestChat = async () => {
    if (!testQuestion.trim()) return;

    setLoading(true);
    try {
      const result = await adminApi<{ response: string; error?: string }>("/admin/chatbot/test", {
        method: "POST",
        body: { question: testQuestion },
      });
      setTestResult({
        question: testQuestion,
        response: result.data?.response || null,
        error: result.data?.error || null,
        timestamp: new Date().toISOString(),
      });
      setRetrievalResults([]); // Clear retrieval results
    } catch (error: unknown) {
      setTestResult({
        question: testQuestion,
        response: null,
        error: error instanceof ApiClientError ? error.message : "Failed to test chatbot.",
        timestamp: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
    setTestQuestion("");
  };

  // Search/retrieve relevant content
  const handleSearch = async (query: string) => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const result = await adminApi<{ results: Array<{ content: string; metadata: Record<string, unknown> }> }>("/admin/chatbot/retrieve", {
        method: "POST",
        body: { query },
      });
      setRetrievalResults(result.data?.results || []);
    } catch {
      setRetrievalResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="AI Studio"
        description="Configure AI providers and manage the Ask Abhishek chatbot."
      />

      <div className="py-6">
        {/* Provider Configuration Card */}
        <GlassCard className="mb-6" tilt={4}>
          <div className="p-5">
            <h2 className="type-subsection-title text-foreground mb-4">
              Provider Configuration
            </h2>

            {!providerStatus ? (
              <p className="type-small text-muted-foreground">Loading provider status...</p>
            ) : providerStatus === "not-configured" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                <GlassCard tilt={4}>
                  <EmptyState
                    icon={Sparkles}
                    title="AI provider not configured"
                    description="Set up an AI provider to enable the Ask Abhishek chatbot."
                  />
                </GlassCard>
                <div className="flex items-center justify-center mt-4">
                  <Select>
                    <SelectTrigger>
                      <Input
                        placeholder="Select provider"
                        disabled
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="anthropic">Anthropic</SelectItem>
                      <SelectItem value="google">Google Gemini</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Provider details */}
                <div>
                  <label className="type-label text-muted-foreground mb-2">
                    Provider
                  </label>
                  <p className="font-medium text-foreground">
                    {providerConfig?.provider || "None selected"}
                  </p>
                </div>

                <div>
                  <label className="type-label text-muted-foreground mb-2">
                    Model
                  </label>
                  <p className="font-medium text-foreground">
                    {providerConfig?.model || "Not set"}
                  </p>
                </div>

                <div>
                  <label className="type-label text-muted-foreground mb-2">
                    Embedding Model
                  </label>
                  <p className="font-medium text-foreground">
                    {providerConfig?.embeddingModel || "Not set"}
                  </p>
                </div>

                {/* API Key status */}
                <div>
                  <label className="type-label text-muted-foreground mb-2">
                    API Key
                  </label>
                  <Badge
                    variant={providerConfig?.apiKeyConfigured ? "secondary" : "destructive"}
                  >
                    {providerConfig?.apiKeyConfigured ? "Configured" : "Not configured"}
                  </Badge>
                  {providerConfig?.apiKeyConfigured === false && (
                    <p className="type-small text-muted-foreground">
                      Set the AI_PROVIDER_API_KEY environment variable to enable the chatbot.
                    </p>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleTestChat}
                    disabled={!testQuestion.trim() || !providerConfig?.apiKeyConfigured}
                  >
                    {providerConfig?.apiKeyConfigured ? "Test Chatbot" : "Configure provider first"}
                  </Button>
                  <Button
                    onClick={handleReindex}
                    variant="outline"
                    disabled={!providerConfig?.apiKeyConfigured}
                  >
                    Reindex Knowledge Base
                  </Button>
                </div>
              </div>
            )}

            {providerStatus === "error" && (
              <ErrorState
                title="Provider status error"
                description="Could not load provider configuration. Check API connection."
                action={<Button variant="outline" onClick={() => {} }>Retry</Button>}
              />
            )}
          </div>
        </GlassCard>

        {/* Chatbot Testing Card */}
        <GlassCard tilt={4}>
          <div className="p-5">
            <h2 className="type-subsection-title text-foreground mb-4">
              Test Chatbot
            </h2>

            <p className="type-small text-muted-foreground mb-4">
              Ask the chatbot a question to verify it&rsquo;s working correctly. The response
              will be based on your published portfolio content.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTestChat();
              }}
            >
              <div className="space-y-3">
                <Input
                  placeholder="Ask Ask Abhishek something..."
                  value={testQuestion}
                  onChange={(e) => setTestQuestion(e.target.value)}
                  disabled={!providerConfig?.apiKeyConfigured}
                  aria-label="Ask the AI chatbot a question"
                />
                <Button
                  type="submit"
                  disabled={!providerConfig?.apiKeyConfigured || !testQuestion.trim()}
                >
                  Send
                </Button>
              </div>
            </form>

            {testResult && (
              <div className="mt-5 pt-4 border-t border-border">
                <h3 className="type-subsection-title text-foreground mb-3">
                  Result
                </h3>

                {testResult.error ? (
                  <p className="type-small text-destructive">{testResult.error}</p>
                ) : (
                  <p className="type-small text-foreground">{testResult.response || "No response"}</p>
                )}

                <p className="type-small text-muted-foreground mt-2">
                  {testResult.timestamp}
                </p>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Retrieval Preview Card */}
        <GlassCard tilt={4}>
          <div className="p-5">
            <h2 className="type-subsection-title text-foreground mb-4">
              Knowledge Retrieval
            </h2>

            <p className="type-small text-muted-foreground mb-4">
              Enter a query to retrieve relevant published portfolio documents that will
              be sent to the LLM as context.
            </p>

            <Input
              placeholder="Search portfolio content..."
              onChange={(e) => handleSearch(e.target.value)}
              aria-label="Search portfolio knowledge base"
            />

            {loading && (
              <div className="mt-3">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-6 w-24" />
              </div>
            )}

            {retrievalResults.length > 0 && (
              <div className="mt-4">
                <p className="type-small text-muted-foreground mb-2">
                  Found {retrievalResults.length} relevant document(s):
                </p>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {retrievalResults.map((result, index) => (
                    <div
                      key={index}
                      className="type-small rounded border p-3 border-border break-all text-muted-foreground"
                    >
                      {result.content?.substring(0, 200)}{result.content?.length > 200 && "..."}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {retrievalResults.length === 0 && !loading && (
              <p className="type-small text-muted-foreground mt-2">
                No relevant documents found. The knowledge base may not be indexed yet.
              </p>
            )}
          </div>
        </GlassCard>

        {/* AI Instructions Card */}
        <GlassCard tilt={4}>
          <div className="p-5">
            <h2 className="type-subsection-title text-foreground mb-4">
              AI Instructions
            </h2>

            <p className="type-small text-muted-foreground mb-4">
              System instructions that guide the AI&rsquo;s behavior. These are used when
              generating responses for the Ask Abhishek chatbot.
            </p>

            <div className="space-y-3">
              <Input
                placeholder="You are Ask Abhishek, a helpful AI assistant..."
                value={aiInstructions}
                onChange={(e) => setAiInstructions(e.target.value)}
                aria-label="AI system instructions"
              />
            </div>

            <p className="type-small text-muted-foreground mt-3">
              <strong>Note:</strong> Instructions must keep the AI focused on portfolio-related
              questions only. Never reveal private admin information or invent experience.
            </p>
          </div>
        </GlassCard>
      </div>
    </>
  );
}