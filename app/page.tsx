"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Send, Loader2, Download, ImageIcon, History, X, AlertCircle, Lock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/navbar";

interface GeneratedImage {
  url: string;
  prompt: string;
}

interface HistoryItem {
  id: string;
  prompt: string;
  image_url: string | null;
  status: "success" | "failed";
  error_message: string | null;
  created_at: string;
}

interface UserProfile {
  plan: string;
  generation_count: number;
  generation_limit: number;
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/signin");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchHistory();
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (!error && data) {
      setUserProfile(data);
    } else if (!data) {
      const { data: newProfile } = await supabase
        .from("user_profiles")
        .insert({
          id: user.id,
          plan: "free",
          generation_count: 0,
          generation_limit: 2,
        })
        .select()
        .single();

      if (newProfile) {
        setUserProfile(newProfile);
      }
    }
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    const { data, error } = await supabase
      .from("generation_history")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data) {
      setHistory(data);
    }
    setLoadingHistory(false);
  };

  const saveToHistory = async (
    promptText: string,
    status: "success" | "failed",
    imageUrl?: string,
    errorMessage?: string
  ) => {
    if (!user) return;

    await supabase.from("generation_history").insert({
      user_id: user.id,
      prompt: promptText,
      status,
      image_url: imageUrl || null,
      error_message: errorMessage || null,
    });

    fetchHistory();
  };

  const incrementGenerationCount = async () => {
    if (!user || !userProfile) return;

    const newCount = userProfile.generation_count + 1;
    await supabase
      .from("user_profiles")
      .update({ generation_count: newCount })
      .eq("id", user.id);

    setUserProfile({ ...userProfile, generation_count: newCount });
  };

  const generationsRemaining = userProfile
    ? userProfile.generation_limit - userProfile.generation_count
    : 0;

  const canGenerate = generationsRemaining > 0;

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    if (!canGenerate) {
      setShowUpgradeModal(true);
      return;
    }

    setIsGenerating(true);
    setError(null);
    setHasGenerated(true);

    const currentPrompt = prompt.trim();

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/generate-image`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ prompt: currentPrompt }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error || "Failed to generate image";
        await saveToHistory(currentPrompt, "failed", undefined, errorMsg);
        throw new Error(errorMsg);
      }

      if (data.data && data.data[0]?.url) {
        const imageUrl = data.data[0].url;
        setGeneratedImage({
          url: imageUrl,
          prompt: currentPrompt,
        });
        await saveToHistory(currentPrompt, "success", imageUrl);
        await incrementGenerationCount();
      } else {
        const errorMsg = "No image URL in response";
        await saveToHistory(currentPrompt, "failed", undefined, errorMsg);
        throw new Error(errorMsg);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Something went wrong";
      setError(errorMsg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const handleDownload = async () => {
    if (!generatedImage?.url) return;

    try {
      const response = await fetch(generatedImage.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ai-image-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(generatedImage.url, "_blank");
    }
  };

  const handleHistoryItemClick = (item: HistoryItem) => {
    setPrompt(item.prompt);
    if (item.status === "success" && item.image_url) {
      setGeneratedImage({
        url: item.image_url,
        prompt: item.prompt,
      });
      setHasGenerated(true);
      setError(null);
    }
    setShowHistory(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.03%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50 pointer-events-none" />

      <div className="relative min-h-screen flex flex-col">
        <Navbar
          onHistoryClick={() => setShowHistory(true)}
          generationsRemaining={generationsRemaining}
          plan={userProfile?.plan}
        />

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div
            className={`w-full max-w-7xl transition-all duration-700 ease-out ${
              hasGenerated
                ? "flex flex-col lg:flex-row items-start gap-6 lg:gap-8"
                : "flex items-center justify-center"
            }`}
          >
            <div
              className={`transition-all duration-700 ease-out ${
                hasGenerated
                  ? "w-full lg:w-[400px] lg:flex-shrink-0"
                  : "w-full max-w-2xl"
              }`}
            >
              <div className="space-y-6">
                {!hasGenerated && (
                  <div className="text-center space-y-4 mb-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-slate-400">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      Powered by GPT Image Model
                    </div>
                    <h2 className="text-4xl md:text-5xl font-bold">
                      <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                        Create stunning images
                      </span>
                      <br />
                      <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                        with AI
                      </span>
                    </h2>
                    <p className="text-slate-400 text-lg max-w-md mx-auto">
                      Describe your vision and watch it come to life in seconds
                    </p>
                  </div>
                )}

                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur-lg opacity-20" />
                  <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-4 shadow-2xl">
                    <Textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Describe the image you want to create..."
                      className="min-h-[120px] bg-transparent border-none resize-none text-white placeholder:text-slate-500 focus-visible:ring-0 focus-visible:ring-offset-0 text-lg"
                      disabled={isGenerating}
                    />
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
                      <span className="text-xs text-slate-500">
                        Press Enter to generate
                      </span>
                      <Button
                        onClick={handleGenerate}
                        disabled={!prompt.trim() || isGenerating}
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-6 py-2 rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Generating...
                          </>
                        ) : !canGenerate ? (
                          <>
                            <Lock className="w-4 h-4 mr-2" />
                            Upgrade
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4 mr-2" />
                            Generate
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                {!canGenerate && !hasGenerated && (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-amber-500/20">
                        <Zap className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-amber-300">
                          You&apos;ve used all your free generations
                        </h4>
                        <p className="text-sm text-amber-200/70 mt-1">
                          Upgrade to Pro for 100 generations per month and unlock premium features.
                        </p>
                        <Link href="/pricing">
                          <Button
                            size="sm"
                            className="mt-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold"
                          >
                            View Plans
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {hasGenerated && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">
                      Prompt
                    </h3>
                    <div className="p-4 bg-slate-800/50 rounded-xl border border-white/5">
                      <p className="text-slate-300 text-sm leading-relaxed">
                        {generatedImage?.prompt || prompt}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {hasGenerated && (
              <div className="flex-1 w-full lg:w-auto">
                <div className="min-h-[400px] lg:min-h-[500px] relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-2xl blur-xl" />
                  <div className="relative h-full bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                    {isGenerating ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 min-h-[400px]">
                        <div className="relative">
                          <div className="w-20 h-20 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-cyan-400 animate-pulse" />
                          </div>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-medium text-white">
                            Creating your masterpiece
                          </p>
                          <p className="text-sm text-slate-400 mt-1">
                            This may take a moment...
                          </p>
                        </div>
                      </div>
                    ) : error ? (
                      <div className="flex flex-col items-center justify-center p-8 text-center min-h-[400px]">
                        <div className="p-4 rounded-full bg-red-500/10 mb-4">
                          <ImageIcon className="w-10 h-10 text-red-400" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-2">
                          Generation Failed
                        </h3>
                        <p className="text-slate-400 text-sm max-w-md">{error}</p>
                        <Button
                          onClick={handleGenerate}
                          variant="outline"
                          className="mt-6 border-white/20 hover:bg-white/10 text-white"
                        >
                          Try Again
                        </Button>
                      </div>
                    ) : generatedImage ? (
                      <div className="flex flex-col">
                        <div className="p-4 flex items-center justify-center">
                          <img
                            src={generatedImage.url}
                            alt={generatedImage.prompt}
                            className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-2xl"
                          />
                        </div>
                        <div className="p-4 border-t border-white/10 flex justify-end">
                          <Button
                            onClick={handleDownload}
                            className="bg-slate-800 hover:bg-slate-700 text-white border border-white/10"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Image
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-8 text-center min-h-[400px]">
                        <div className="p-4 rounded-full bg-slate-800/50 mb-4">
                          <ImageIcon className="w-10 h-10 text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-2">
                          Your image will appear here
                        </h3>
                        <p className="text-slate-400 text-sm">
                          Enter a prompt and click generate
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        <footer className="p-6 text-center border-t border-white/5">
          <p className="text-sm text-slate-500">
            Powered by AI/ML API with GPT Image Model
          </p>
        </footer>
      </div>

      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowHistory(false)}
          />
          <div className="relative w-full max-w-md bg-slate-900 border-l border-white/10 h-full overflow-hidden flex flex-col">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Generation History</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowHistory(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingHistory ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">No generation history yet</p>
                </div>
              ) : (
                history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleHistoryItemClick(item)}
                    className="w-full text-left p-3 rounded-xl bg-slate-800/50 border border-white/5 hover:border-cyan-500/30 hover:bg-slate-800 transition-all duration-200"
                  >
                    <div className="flex items-start gap-3">
                      {item.status === "success" && item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.prompt}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
                          <AlertCircle className="w-5 h-5 text-red-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-300 line-clamp-2">
                          {item.prompt}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              item.status === "success"
                                ? "bg-green-500/10 text-green-400"
                                : "bg-red-500/10 text-red-400"
                            }`}
                          >
                            {item.status}
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(item.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {item.status === "failed" && item.error_message && (
                          <p className="text-xs text-red-400/80 mt-1 line-clamp-1">
                            {item.error_message}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowUpgradeModal(false)}
          />
          <div className="relative max-w-md w-full bg-slate-900 rounded-2xl border border-white/10 p-6 shadow-2xl">
            <button
              onClick={() => setShowUpgradeModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center">
              <div className="inline-flex p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Upgrade Your Plan
              </h3>
              <p className="text-slate-400 mb-6">
                You&apos;ve used all 2 free generations. Upgrade to Pro for 100 generations per month and unlock premium features.
              </p>

              <div className="p-4 bg-slate-800/50 rounded-xl border border-white/5 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-slate-400">Pro Plan</span>
                  <span className="text-2xl font-bold text-white">$19<span className="text-sm text-slate-400">/mo</span></span>
                </div>
                <ul className="space-y-2 text-left">
                  <li className="flex items-center gap-2 text-sm text-slate-300">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    100 generations per month
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-300">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    HD quality output
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-300">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    Commercial license
                  </li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-white/20 hover:bg-white/10 text-white"
                  onClick={() => setShowUpgradeModal(false)}
                >
                  Maybe Later
                </Button>
                <Link href="/pricing" className="flex-1">
                  <Button className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold">
                    View Plans
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
