"use client";

import { useState } from "react";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PLANS = [
  {
    key: "FREE",
    name: "Free",
    price: "$0",
    period: "",
    description: "Try it out",
    features: ["5 lifetime try-ons", "Basic resolution", "Download results"],
    cta: "Current plan",
    disabled: true,
  },
  {
    key: "BASIC",
    name: "Basic",
    price: "$9.99",
    period: "/month",
    description: "For regular shoppers",
    features: [
      "100 try-ons per month",
      "Save to history",
      "Basic resolution",
      "Priority processing",
    ],
    cta: "Get Basic",
  },
  {
    key: "PRO",
    name: "Pro",
    price: "$24.99",
    period: "/month",
    description: "For power users",
    features: [
      "Unlimited try-ons",
      "Save to history",
      "HD resolution",
      "Priority processing",
      "Priority support",
    ],
    cta: "Get Pro",
    popular: true,
  },
];

export default function PricingPage() {
  const { isSignedIn } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleCheckout(plan: string) {
    setLoading(plan);
    try {
      const resp = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await resp.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Failed to start checkout");
      }
    } catch {
      alert("Something went wrong");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          Simple, transparent pricing
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Start free, upgrade when you need more
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <Card
            key={plan.key}
            className={plan.popular ? "border-primary shadow-md" : ""}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plan.name}</CardTitle>
                {plan.popular && (
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                    Popular
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
              <div className="pt-2 text-3xl font-bold">
                {plan.price}
                {plan.period && (
                  <span className="text-base font-normal text-muted-foreground">
                    {plan.period}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>

              {plan.disabled ? (
                <Button variant="outline" className="w-full" disabled>
                  {plan.cta}
                </Button>
              ) : isSignedIn ? (
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  onClick={() => handleCheckout(plan.key)}
                  disabled={loading !== null}
                >
                  {loading === plan.key ? "Redirecting..." : plan.cta}
                </Button>
              ) : (
                <SignInButton mode="modal">
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                  >
                    Sign in to subscribe
                  </Button>
                </SignInButton>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
