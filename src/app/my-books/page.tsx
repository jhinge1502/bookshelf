"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useUser } from "@clerk/nextjs";
import { useSupabase } from "@/lib/supabase";
import BookModal from "../components/BookModal";

interface Favorite {
  id: number;
  title: string;
  author: string;
  cover_url: string | null;
  ol_key: string;
  created_at: string;
}

export default function MyBooksPage() {
  const [books, setBooks] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Favorite | null>(null);
  const { isSignedIn, user } = useUser();
  const supabase = useSupabase();

  useEffect(() => {
    if (!isSignedIn || !user) return;

    async function fetchBooks() {
      const { data } = await supabase
        .from("favorites")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      setBooks(data || []);
      setLoading(false);
    }

    fetchBooks();
  }, [isSignedIn, user, supabase]);

  async function handleRemove(e: React.MouseEvent, id: number) {
    e.stopPropagation();
    await supabase.from("favorites").delete().eq("id", id);
    setBooks((prev) => prev.filter((b) => b.id !== id));
  }

  if (!isSignedIn) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-12 text-center">
        <p className="text-muted">Sign in to see your collection.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">My Books</h1>
      <p className="mb-8 text-sm text-muted">Your personal collection.</p>

      {loading ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : books.length === 0 ? (
        <div className="rounded-lg border border-dashed border-warm-border bg-cream/50 px-8 py-16 text-center">
          <p className="font-[family-name:var(--font-playfair)] text-lg text-muted">
            Nothing here yet.
          </p>
          <p className="mt-1 text-sm text-muted">
            Search for books to start your collection.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:grid-cols-4">
          {books.map((book) => (
            <div
              key={book.id}
              onClick={() => setSelected(book)}
              className="group flex cursor-pointer flex-col items-center"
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
              <p className="mt-0.5 mb-3 line-clamp-1 text-center text-xs text-muted">
                {book.author}
              </p>
              <button
                onClick={(e) => handleRemove(e, book.id)}
                className="mt-auto rounded-md border border-warm-border px-4 py-1.5 text-xs font-medium text-muted transition-colors hover:border-red-300 hover:text-red-500"
              >
                Remove
              </button>
            </div>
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
