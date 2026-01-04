"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wand2, LogOut, History, Sparkles, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";

interface NavbarProps {
  onHistoryClick?: () => void;
  generationsRemaining?: number;
  plan?: string;
}

export function Navbar({ onHistoryClick, generationsRemaining, plan }: NavbarProps) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
  };

  const isAuthPage = pathname === "/signin" || pathname === "/signup";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20">
              <Wand2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              AI Image Studio
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {!isAuthPage && (
              <>
                <Link href="/">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`text-slate-400 hover:text-white hover:bg-white/10 ${
                      pathname === "/" ? "text-white bg-white/5" : ""
                    }`}
                  >
                    Generate
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`text-slate-400 hover:text-white hover:bg-white/10 ${
                      pathname === "/pricing" ? "text-white bg-white/5" : ""
                    }`}
                  >
                    Pricing
                  </Button>
                </Link>
              </>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user && !isAuthPage && (
              <>
                {generationsRemaining !== undefined && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-white/10">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm text-slate-300">
                      {generationsRemaining} left
                    </span>
                    {plan === "free" && (
                      <Link href="/pricing">
                        <span className="text-xs text-cyan-400 hover:text-cyan-300 ml-1">
                          Upgrade
                        </span>
                      </Link>
                    )}
                  </div>
                )}
                {onHistoryClick && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onHistoryClick}
                    className="text-slate-400 hover:text-white hover:bg-white/10"
                  >
                    <History className="w-4 h-4 mr-2" />
                    History
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  className="text-slate-400 hover:text-white hover:bg-white/10"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </>
            )}
            {!user && !isAuthPage && (
              <>
                <Link href="/signin">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-slate-400 hover:text-white hover:bg-white/10"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white"
                  >
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 text-slate-400 hover:text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/5">
            <div className="flex flex-col gap-2">
              {!isAuthPage && (
                <>
                  <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-slate-400 hover:text-white"
                    >
                      Generate
                    </Button>
                  </Link>
                  <Link href="/pricing" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-slate-400 hover:text-white"
                    >
                      Pricing
                    </Button>
                  </Link>
                </>
              )}
              {user && !isAuthPage && (
                <>
                  {onHistoryClick && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        onHistoryClick();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full justify-start text-slate-400 hover:text-white"
                    >
                      <History className="w-4 h-4 mr-2" />
                      History
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    className="w-full justify-start text-slate-400 hover:text-white"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </>
              )}
              {!user && !isAuthPage && (
                <>
                  <Link href="/signin" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-slate-400 hover:text-white"
                    >
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
