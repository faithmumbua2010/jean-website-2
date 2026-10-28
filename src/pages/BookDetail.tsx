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
    <main className="min-h-[calc(100vh-96px)] bg-background px-6 py-14 text-foreground sm:px-8 lg:px-12 lg:py-20">
      <section className="mx-auto max-w-6xl">
        <Link to="/get-the-books" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-foreground/70 transition-colors hover:text-[#9e3722]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All books
        </Link>

        <div className="mt-12 grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <div className="mx-auto w-full max-w-sm overflow-hidden bg-[#c9bfb0] shadow-[12px_14px_0_#9e3722]">
            {book.cover ? (
              <img src={book.cover} alt={`${book.title} book cover`} className="aspect-[3/4] h-full w-full object-cover" />
            ) : (
              <div className="flex aspect-[3/4] flex-col justify-between bg-[#28313b] p-8 text-[#ebe9e1]">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e58a73]">Jean D'amour</span>
                <span className="font-serif text-5xl leading-none">{book.title}</span>
                <span className="text-xs uppercase tracking-[0.18em] text-[#ebe9e1]/65">Coming soon</span>
              </div>
            )}
          </div>

          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9e3722]">Now available</p>
            <h1 className="mt-5 font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl">{book.title}</h1>
            <p className="mt-4 font-serif text-2xl italic text-foreground/65">{book.subtitle}</p>
            <div className="mt-9 border-l-2 border-[#9e3722] pl-6 text-lg leading-8 text-foreground/75">
              <p>{book.synopsis}</p>
            </div>
            <a href={book.amazonUrl} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#9e3722] px-6 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5">
              Find it on Amazon
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
