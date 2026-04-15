"use client";

import Link from "next/link";
import { Shirt, History } from "lucide-react";
import { useAuth, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { isSignedIn, isLoaded } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Shirt className="h-5 w-5 text-primary" />
          <span>TryFit</span>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/tryon"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Try On
          </Link>
          <Link
            href="/pricing"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Pricing
          </Link>

          {isLoaded && isSignedIn ? (
            <>
              <Link
                href="/history"
                className="flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                <History className="h-4 w-4" />
                History
              </Link>
              <UserButton />
            </>
          ) : isLoaded ? (
            <SignInButton mode="modal">
              <Button variant="outline" size="sm">
                Sign in
              </Button>
            </SignInButton>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
