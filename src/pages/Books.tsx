import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { books } from "@/data/books";

export default function Books() {
  return (
    <main className="min-h-[calc(100vh-96px)] bg-[#f5f0e8] px-6 py-16 text-[#171615] dark:bg-[#11171f] dark:text-[#ebe9e1] sm:px-8 sm:py-20 lg:px-12">
      <section className="mx-auto max-w-6xl">
        <header className="mb-14 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9e3722] dark:text-[#e58a73]">The books</p>
          <h1 className="mt-4 font-serif text-5xl leading-[0.98] tracking-tight sm:text-6xl">Stories of survival and belonging.</h1>
        </header>

        <div className="divide-y divide-black/10 dark:divide-white/15">
          {books.map((book) => (
            <article key={book.slug} className="grid gap-8 py-10 first:pt-0 sm:gap-10 md:grid-cols-[minmax(250px,0.9fr)_1.1fr] md:items-start lg:gap-12 lg:py-14">
              <Link
                to={`/books/${book.slug}`}
                className="group mx-auto block w-full max-w-sm overflow-hidden shadow-[0_16px_30px_rgba(0,0,0,0.18)] md:mx-0"
              >
                <img
                  src={book.cover}
                  alt={`${book.title} book cover`}
                  className="aspect-[3/4] h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="md:pt-2">
                <h2 className="font-sans text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  {book.title}
                </h2>
                {book.subtitle ? (
                  <p className="mt-2 text-base font-semibold text-foreground/55">
                    {book.subtitle}
                  </p>
                ) : null}
                <p className="mt-6 text-lg font-semibold leading-7 text-foreground/65">
                  {book.description}
                </p>
                <div className="mt-5 space-y-4 leading-7 text-foreground/85">
                  {book.synopsis.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <Link
                  to={`/books/${book.slug}`}
                  className="mt-7 inline-flex items-center gap-2 border-b-2 border-[#9e3722] pb-1 text-sm font-bold uppercase tracking-[0.12em] text-foreground transition-colors hover:text-[#9e3722] dark:border-[#e58a73] dark:hover:text-[#e58a73]"
                >
                  Discover the book
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
