"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getSupabase } from "@/lib/supabase";
import BookModal from "./components/BookModal";

interface Favorite {
  id: number;
  title: string;
  author: string;
  cover_url: string | null;
  ol_key: string;
  user_id: string;
}

export default function HomePage() {
  const [books, setBooks] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Favorite | null>(null);

  useEffect(() => {
    async function fetchBooks() {
      const { data } = await getSupabase()
        .from("favorites")
        .select("*")
        .order("created_at", { ascending: false });

      setBooks(data || []);
      setLoading(false);
    }

    fetchBooks();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-12 text-center">
        <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground">
          The Class Bookshelf
        </h1>
        <p className="text-base text-muted">
          A shared collection of everyone&apos;s favorite reads.
        </p>
      </div>

      {loading ? (
        <p className="text-center text-sm text-muted">Loading the collection...</p>
      ) : books.length === 0 ? (
        <div className="rounded-lg border border-dashed border-warm-border bg-cream/50 px-8 py-16 text-center">
          <p className="font-[family-name:var(--font-playfair)] text-lg text-muted">
            The shelf is empty.
          </p>
          <p className="mt-1 text-sm text-muted">
            Be the first to add a book.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:grid-cols-4">
          {books.map((book) => (
            <button
              key={book.id}
              onClick={() => setSelected(book)}
              className="group flex flex-col items-center text-left"
            >
              <div className="mb-4 overflow-hidden rounded shadow-md transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-xl">
                {book.cover_url ? (
                  <Image
                    src={book.cover_url.replace("-M.jpg", "-L.jpg")}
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
              <p className="mt-0.5 line-clamp-1 text-center text-xs text-muted">
                {book.author}
              </p>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <BookModal
          olKey={selected.ol_key}
          title={selected.title}
          author={selected.author}
          coverUrl={selected.cover_url}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
