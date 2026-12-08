import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link, useParams } from "react-router";
import { getBook } from "@/data/books";

export default function BookDetail() {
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
    <main className="min-h-[calc(100vh-96px)] bg-[#c6e0da] px-6 py-10 text-[#11171f] sm:px-8 sm:py-14 lg:px-12">
      <section className="mx-auto max-w-6xl">
        <Link
          to="/get-the-books"
          className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-[#11171f]/70 transition-colors hover:text-[#9e3722]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All books
        </Link>

        <div className="mt-8 grid items-center gap-12 lg:min-h-[min(70vh,680px)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#087b68]">
              A book by Jean D&apos;amour
            </p>
            <h1 className="mt-5 font-sans text-5xl font-bold uppercase leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              {book.title}
            </h1>
            {book.subtitle ? (
              <p               className="mt-5 font-serif text-2xl italic leading-snug text-[#243858]/80 sm:text-3xl">
                {book.subtitle}
              </p>
            ) : null}
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#11171f]/75">
              {book.description}
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href={book.amazonUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#bc7950] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#a9633b]"
              >
                Get the book
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to={`/books/${book.slug}/excerpt`}
                className="inline-flex items-center gap-2 border border-[#11171f]/40 px-6 py-3.5 text-sm font-bold uppercase tracking-[0.1em] text-[#11171f] transition-colors hover:border-[#11171f] hover:bg-black/5"
              >
                Read an excerpt
              </Link>
            </div>
          </div>

          <div className="relative flex min-h-80 items-center justify-center py-4 sm:min-h-[28rem]">
            <div
              aria-hidden="true"
              className="absolute inset-8 bg-[radial-gradient(ellipse_at_center,rgba(188,121,80,0.18)_0%,rgba(188,121,80,0)_70%)]"
            />
            <img
              src={book.cover}
              alt={`${book.title} book cover`}
              className="relative max-h-[34rem] w-auto max-w-full object-contain shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
