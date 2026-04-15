"use client";

import { useState } from "react";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { Check, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PaywallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PLANS = [
  {
    key: "BASIC",
    name: "Basic",
    price: "$9.99",
    period: "/month",
    features: ["100 try-ons per month", "Save to history", "Priority processing"],
  },
  {
    key: "PRO",
    name: "Pro",
    price: "$24.99",
    period: "/month",
    features: ["Unlimited try-ons", "Save to history", "HD resolution", "Priority support"],
    popular: true,
  },
];

export function PaywallDialog({ open, onOpenChange }: PaywallDialogProps) {
  const { isSignedIn } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleUpgrade(plan: string) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Upgrade to continue
          </DialogTitle>
          <DialogDescription>
            You&apos;ve used all your free tries. Choose a plan to keep creating.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          {PLANS.map((plan) => (
            <Card
              key={plan.key}
              className={plan.popular ? "border-primary" : ""}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  {plan.name}
                  {plan.popular && (
                    <span className="ml-2 text-xs text-primary">Popular</span>
                  )}
                </CardTitle>
                <div className="text-2xl font-bold">
                  {plan.price}
                  <span className="text-sm font-normal text-muted-foreground">
                    {plan.period}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-1.5 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                {isSignedIn ? (
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => handleUpgrade(plan.key)}
                    disabled={loading !== null}
                  >
                    {loading === plan.key ? "Redirecting..." : `Choose ${plan.name}`}
                  </Button>
                ) : (
                  <SignInButton mode="modal">
                    <Button className="w-full" variant="outline">
                      Sign in to upgrade
                    </Button>
                  </SignInButton>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
