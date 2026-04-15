import Link from "next/link";
import { ArrowRight, Shirt, Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-4 py-24 text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            See it on <span className="text-primary">you</span>,
            <br />
            before you buy
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Upload your photo and any garment image. Our AI generates a
            realistic try-on preview in seconds — so you can shop with
            confidence.
          </p>
          <div className="mt-10">
            <Button size="lg" className="text-base" render={<Link href="/tryon" />}>
              Try it now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/30 py-20">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 md:grid-cols-3">
            <FeatureCard
              icon={<Shirt className="h-8 w-8 text-primary" />}
              title="Any garment"
              description="Tops, bottoms, or dresses — just upload a photo of the clothing you want to try."
            />
            <FeatureCard
              icon={<Sparkles className="h-8 w-8 text-primary" />}
              title="AI-powered"
              description="Advanced AI preserves your face, body, and pose while realistically fitting the garment."
            />
            <FeatureCard
              icon={<RefreshCw className="h-8 w-8 text-primary" />}
              title="Try again and again"
              description="Keep your photo loaded and swap through as many outfits as you like."
            />
          </div>
        </section>
      </main>
    </>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border bg-background p-6">
      <div className="mb-4">{icon}</div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
