import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router";
import { getBook } from "@/data/books";

export default function BookExcerpt() {
  const book = getBook(useParams().slug);

  if (!book) {
    return (
      <main className="grid min-h-[calc(100vh-96px)] place-items-center bg-background px-6 text-center text-foreground">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9e3722]">Not found</p>
          <h1 className="mt-4 font-serif text-5xl">This book isn&apos;t here yet.</h1>
          <Link to="/get-the-books" className="mt-8 inline-block border-b-2 border-[#9e3722] pb-1 text-sm font-bold uppercase tracking-[0.14em]">Back to books</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-96px)] bg-[#f5f0e8] px-6 py-12 text-[#171615] sm:px-8 sm:py-16 lg:px-12">
      <article className="mx-auto max-w-3xl">
        <Link
          to={`/books/${book.slug}`}
          className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-[#171615]/65 transition-colors hover:text-[#9e3722]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to the book
        </Link>

        <header className="mt-12 border-b border-black/15 pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9e3722]">
            Read an excerpt
          </p>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {book.title}
          </h1>
          {book.subtitle ? (
            <p className="mt-3 font-serif text-xl italic text-black/60">
              {book.subtitle}
            </p>
          ) : null}
          <p className="mt-6 text-lg font-semibold leading-8 text-black/75">
            {book.description}
          </p>
        </header>

        <div className="mt-9 space-y-6 font-serif text-lg leading-8 text-black/80 sm:text-xl sm:leading-9">
          {book.synopsis.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>
    </main>
  );
}
