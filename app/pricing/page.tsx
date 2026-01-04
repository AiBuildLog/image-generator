"use client";

import { Check, Sparkles, Zap, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for trying out AI image generation",
    icon: Sparkles,
    features: [
      "2 image generations",
      "Standard quality",
      "Basic support",
      "Community access",
    ],
    limitations: [
      "No commercial use",
      "Watermarked images",
    ],
    cta: "Current Plan",
    popular: false,
    gradient: "from-slate-500 to-slate-600",
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    description: "For creators and professionals",
    icon: Zap,
    features: [
      "100 image generations/month",
      "HD quality output",
      "Priority support",
      "Commercial license",
      "No watermarks",
      "Advanced prompts",
      "Download history",
    ],
    limitations: [],
    cta: "Upgrade to Pro",
    popular: true,
    gradient: "from-cyan-500 to-blue-600",
  },
  {
    name: "Enterprise",
    price: "$99",
    period: "/month",
    description: "For teams and businesses",
    icon: Crown,
    features: [
      "Unlimited generations",
      "4K quality output",
      "24/7 priority support",
      "Full commercial license",
      "API access",
      "Custom models",
      "Team collaboration",
      "Analytics dashboard",
      "Dedicated account manager",
    ],
    limitations: [],
    cta: "Contact Sales",
    popular: false,
    gradient: "from-amber-500 to-orange-600",
  },
];

export default function PricingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-slate-400 mb-6">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Simple, transparent pricing
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Choose Your Plan
            </span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Start for free and upgrade as you grow. All plans include access to our powerful AI image generation technology.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl ${
                plan.popular
                  ? "border-2 border-cyan-500/50"
                  : "border border-white/10"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="px-4 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-sm font-medium">
                    Most Popular
                  </div>
                </div>
              )}

              <div className="p-8">
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${plan.gradient} mb-4`}>
                  <plan.icon className="w-6 h-6 text-white" />
                </div>

                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{plan.description}</p>

                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-slate-400">{plan.period}</span>
                </div>

                {user ? (
                  plan.name === "Free" ? (
                    <Button
                      disabled
                      className="w-full bg-slate-800 text-slate-400 cursor-not-allowed"
                    >
                      Current Plan
                    </Button>
                  ) : (
                    <Button
                      className={`w-full ${
                        plan.popular
                          ? "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500"
                          : "bg-white/10 hover:bg-white/20"
                      } text-white font-semibold`}
                    >
                      {plan.cta}
                    </Button>
                  )
                ) : (
                  <Link href="/signup" className="block">
                    <Button
                      className={`w-full ${
                        plan.popular
                          ? "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500"
                          : "bg-white/10 hover:bg-white/20"
                      } text-white font-semibold`}
                    >
                      Get Started
                    </Button>
                  </Link>
                )}

                <div className="mt-8 space-y-4">
                  <p className="text-sm font-medium text-slate-300">What&apos;s included:</p>
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <div className="p-0.5 rounded-full bg-cyan-500/20 mt-0.5">
                          <Check className="w-3.5 h-3.5 text-cyan-400" />
                        </div>
                        <span className="text-sm text-slate-300">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.limitations.length > 0 && (
                    <>
                      <p className="text-sm font-medium text-slate-500 pt-4">Limitations:</p>
                      <ul className="space-y-2">
                        {plan.limitations.map((limitation) => (
                          <li key={limitation} className="flex items-start gap-3">
                            <span className="text-slate-600 mt-0.5">-</span>
                            <span className="text-sm text-slate-500">{limitation}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto grid gap-6 text-left mt-8">
            <div className="p-6 rounded-xl bg-slate-800/30 border border-white/5">
              <h3 className="text-lg font-semibold text-white mb-2">
                What counts as a generation?
              </h3>
              <p className="text-slate-400">
                Each time you submit a prompt and receive an image, that counts as one generation. Failed generations due to API errors do not count against your limit.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-slate-800/30 border border-white/5">
              <h3 className="text-lg font-semibold text-white mb-2">
                Can I upgrade or downgrade anytime?
              </h3>
              <p className="text-slate-400">
                Yes, you can change your plan at any time. When upgrading, you&apos;ll get immediate access to the new features. Downgrades take effect at the end of your billing cycle.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-slate-800/30 border border-white/5">
              <h3 className="text-lg font-semibold text-white mb-2">
                Do unused generations roll over?
              </h3>
              <p className="text-slate-400">
                For Pro plans, unused generations reset at the beginning of each billing cycle. Enterprise plans have unlimited generations so there&apos;s nothing to roll over.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="p-6 text-center border-t border-white/5 mt-12">
        <p className="text-sm text-slate-500">
          Powered by AI/ML API with GPT Image Model
        </p>
      </footer>
    </div>
  );
}
