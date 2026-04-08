"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface BookModalProps {
  olKey: string; // e.g. "/works/OL123W"
  title: string;
  author: string;
  coverUrl: string | null;
  onClose: () => void;
}

interface WorkData {
  description?: string | { value: string };
  subjects?: string[];
  first_publish_date?: string;
}

export default function BookModal({ olKey, title, author, coverUrl, onClose }: BookModalProps) {
  const [details, setDetails] = useState<WorkData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDetails() {
      try {
        const res = await fetch(`https://openlibrary.org${olKey}.json`);
        const data = await res.json();
        setDetails(data);
      } catch {
        setDetails(null);
      } finally {
        setLoading(false);
      }
    }

    if (olKey) fetchDetails();
  }, [olKey]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const description = details?.description
    ? typeof details.description === "string"
      ? details.description
      : details.description.value
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative mx-4 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-warm-border bg-background shadow-xl md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-cream hover:text-foreground"
        >
          &times;
        </button>

        <div className="flex shrink-0 items-center justify-center bg-cream p-8">
          {coverUrl ? (
            <Image
              src={coverUrl.replace("-M.jpg", "-L.jpg")}
              alt={title}
              width={200}
              height={300}
              className="rounded shadow-md"
            />
          ) : (
            <div className="flex h-72 w-48 items-center justify-center rounded bg-warm-border font-[family-name:var(--font-playfair)] text-sm italic text-muted">
              No Cover
            </div>
          )}
        </div>

        <div className="flex flex-col overflow-y-auto p-8">
          <h2 className="mb-1 text-2xl font-bold leading-tight">{title}</h2>
          <p className="mb-4 text-sm text-muted">by {author}</p>

          {loading ? (
            <p className="text-sm text-muted">Loading details...</p>
          ) : (
            <>
              {details?.first_publish_date && (
                <p className="mb-4 text-sm text-muted">
                  First published: {details.first_publish_date}
                </p>
              )}

              {description && (
                <div className="mb-4">
                  <h3 className="mb-2 text-sm font-semibold">About</h3>
                  <p className="text-sm leading-relaxed text-foreground/80">
                    {description.length > 600
                      ? description.slice(0, 600) + "..."
                      : description}
                  </p>
                </div>
              )}

              {details?.subjects && details.subjects.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">Subjects</h3>
                  <div className="flex flex-wrap gap-2">
                    {details.subjects.slice(0, 8).map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-warm-border bg-cream px-3 py-1 text-xs text-muted"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {!description && (!details?.subjects || details.subjects.length === 0) && (
                <p className="text-sm text-muted italic">
                  No additional details available for this book.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
