"use client";

import { useEffect, useState } from "react";
import { Trash2, ImageIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface TryOnResult {
  id: string;
  personImageUrl: string;
  garmentImageUrl: string;
  garmentType: string;
  resultImageUrl: string;
  createdAt: string;
}

export default function HistoryPage() {
  const [results, setResults] = useState<TryOnResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/history")
      .then((r) => r.json())
      .then((data) => setResults(data.results ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this result?")) return;

    const resp = await fetch(`/api/history/${id}`, { method: "DELETE" });
    if (resp.ok) {
      setResults((prev) => prev.filter((r) => r.id !== id));
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Try-On History</h1>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] rounded-xl" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-muted-foreground">
          <ImageIcon className="h-12 w-12" />
          <p>No saved results yet</p>
          <p className="text-sm">
            Generate a try-on and click &quot;Save&quot; to keep it here
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((result) => (
            <Card key={result.id} className="overflow-hidden">
              <div className="relative aspect-[3/4]">
                <img
                  src={result.resultImageUrl}
                  alt="Try-on result"
                  className="h-full w-full object-cover"
                />
                <Badge className="absolute left-2 top-2" variant="secondary">
                  {result.garmentType}
                </Badge>
              </div>
              <CardContent className="flex items-center justify-between pt-3">
                <span className="text-xs text-muted-foreground">
                  {new Date(result.createdAt).toLocaleDateString()}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleDelete(result.id)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
