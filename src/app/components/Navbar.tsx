"use client";

import Link from "next/link";
import { UserButton, SignInButton, useUser } from "@clerk/nextjs";

export default function Navbar() {
  const { isSignedIn } = useUser();

  return (
    <nav className="border-b border-warm-border bg-cream/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-foreground">
          Bookshelf
        </Link>
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Home
          </Link>
          <Link
            href="/search"
            className="text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Search
          </Link>
          {isSignedIn && (
            <Link
              href="/my-books"
              className="text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              My Books
            </Link>
          )}
          <div className="ml-2 border-l border-warm-border pl-4">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <SignInButton mode="modal">
                <button className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-dark">
                  Sign In
                </button>
              </SignInButton>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
