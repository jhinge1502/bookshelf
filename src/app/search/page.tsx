"use client";

import { useState } from "react";
import Image from "next/image";
import { useUser } from "@clerk/nextjs";
import { useSupabase } from "@/lib/supabase";
import BookModal from "../components/BookModal";

interface BookResult {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<BookResult | null>(null);
  const { isSignedIn, user } = useUser();
  const supabase = useSupabase();

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=12`
      );
      const data = await res.json();
      setResults(data.docs || []);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e: React.MouseEvent, book: BookResult) {
    e.stopPropagation();
    if (!isSignedIn || !user) return;
    const coverUrl = book.cover_i
      ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
      : null;

    const { error } = await supabase.from("favorites").insert({
      user_id: user.id,
      title: book.title,
      author: book.author_name?.[0] || "Unknown",
      cover_url: coverUrl,
      ol_key: book.key,
    });

    if (!error) {
      setSavedKeys((prev) => new Set(prev).add(book.key));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Search Books</h1>
      <p className="mb-8 text-sm text-muted">Find a book and add it to the shelf.</p>

      <form onSubmit={handleSearch} className="mb-10 flex gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title, author, or keyword..."
          className="flex-1 rounded-md border border-warm-border bg-white px-4 py-2.5 text-sm transition-colors placeholder:text-muted/60 focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-accent px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-dark disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {results.length > 0 && (
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:grid-cols-4">
          {results.map((book) => (
            <div
              key={book.key}
              onClick={() => setSelected(book)}
              className="group flex cursor-pointer flex-col items-center"
            >
              <div className="mb-4 overflow-hidden rounded shadow-md transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-xl">
                {book.cover_i ? (
                  <Image
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`}
                    alt={book.title}
                    width={180}
                    height={270}
                    className="block"
                  />
                ) : (
                  <div className="flex h-[270px] w-[180px] items-center justify-center bg-cream font-[family-name:var(--font-playfair)] text-sm italic text-muted">
                    No Cover
                  </div>
                )}
              </div>
              <h3 className="line-clamp-2 text-center text-sm font-semibold leading-snug">
                {book.title}
              </h3>
              <p className="mt-0.5 mb-3 line-clamp-1 text-center text-xs text-muted">
                {book.author_name?.[0] || "Unknown"}
              </p>
              {isSignedIn && (
                <button
                  onClick={(e) => handleSave(e, book)}
                  disabled={savedKeys.has(book.key)}
                  className={`mt-auto rounded-md border px-4 py-1.5 text-xs font-medium transition-colors ${
                    savedKeys.has(book.key)
                      ? "border-warm-border text-muted"
                      : "border-accent text-accent hover:bg-accent hover:text-white"
                  }`}
                >
                  {savedKeys.has(book.key) ? "Saved" : "Add to Shelf"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && results.length === 0 && query && (
        <p className="text-center text-sm text-muted">
          Nothing found. Try a different search.
        </p>
      )}

      {selected && (
        <BookModal
          olKey={selected.key}
          title={selected.title}
          author={selected.author_name?.[0] || "Unknown"}
          coverUrl={
            selected.cover_i
              ? `https://covers.openlibrary.org/b/id/${selected.cover_i}-M.jpg`
              : null
          }
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
