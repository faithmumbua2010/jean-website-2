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

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <div className="mx-auto w-full max-w-md overflow-hidden shadow-[0_16px_30px_rgba(0,0,0,0.18)] transition-transform duration-300 hover:-translate-y-2 lg:mx-0">
            <img src={book.cover} alt={`${book.title} book cover`} className="aspect-[3/4] h-full w-full object-cover" />
          </div>

          <div className="max-w-xl">
            <h1 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl">{book.title}</h1>
            {book.subtitle ? (
              <p className="mt-4 font-serif text-2xl italic text-foreground/65">{book.subtitle}</p>
            ) : null}
            <div className="mt-9 space-y-5 text-lg leading-8 text-foreground/75">
              {book.synopsis.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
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
