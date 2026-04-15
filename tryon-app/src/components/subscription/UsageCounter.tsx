"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UsageInfo {
  plan: string;
  usageCount: number;
  limit: number;
  remaining: number;
  isGuest: boolean;
}

export function UsageCounter() {
  const [info, setInfo] = useState<UsageInfo | null>(null);

  useEffect(() => {
    fetch("/api/user/usage")
      .then((r) => r.json())
      .then(setInfo)
      .catch(() => {});
  }, []);

  if (!info) return null;

  // Don't show counter for unlimited plans
  if (info.limit === Infinity) {
    return (
      <Badge variant="secondary" className="gap-1">
        <Zap className="h-3 w-3" />
        Unlimited
      </Badge>
    );
  }

  const label = info.isGuest
    ? `${info.remaining} free tries left`
    : `${info.usageCount} / ${info.limit} used`;

  return (
    <Badge
      variant={info.remaining <= 1 ? "destructive" : "secondary"}
      className="gap-1"
    >
      <Zap className="h-3 w-3" />
      {label}
    </Badge>
  );
}
