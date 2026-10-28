import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { books } from "@/data/books";

function BookArtwork({ title, cover }: { title: string; cover?: string }) {
  if (cover) {
    return <img src={cover} alt={`${title} book cover`} className="h-full w-full object-cover" />;
  }

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#28313b] p-7 text-[#ebe9e1]">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e58a73]">Jean D'amour</span>
      <span className="font-serif text-4xl leading-none">{title}</span>
      <span className="text-xs uppercase tracking-[0.18em] text-[#ebe9e1]/65">Coming soon</span>
    </div>
  );
}

export default function Books() {
  return (
    <main className="min-h-[calc(100vh-96px)] bg-background px-6 py-20 text-foreground sm:px-8 sm:py-24 lg:px-12">
      <section className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9e3722]">The books</p>
          <h1 className="mt-5 font-serif text-5xl leading-[0.98] tracking-tight sm:text-6xl">Stories to stay with you.</h1>
          <p className="mt-6 text-lg leading-8 text-foreground/70">
            Explore Jean D&apos;amour&apos;s stories of courage, memory, and the moments that shape a life.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-10 sm:grid-cols-2 sm:gap-12">
          {books.map((book) => (
            <Link key={book.slug} to={`/books/${book.slug}`} className="group block">
              <div className="mx-auto aspect-[3/4] max-w-[19rem] overflow-hidden bg-[#c9bfb0] shadow-[10px_12px_0_#9e3722] transition-transform duration-300 group-hover:-translate-y-2">
                <BookArtwork title={book.title} cover={book.cover} />
              </div>
              <div className="mt-8 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-3xl leading-none">{book.title}</h2>
                  <p className="mt-2 text-sm italic text-foreground/65">{book.subtitle}</p>
                </div>
                <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-[#9e3722] transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
              <p className="mt-4 leading-7 text-foreground/70">{book.description}</p>
              <span className="mt-5 inline-block border-b-2 border-[#9e3722] pb-1 text-xs font-bold uppercase tracking-[0.14em]">View book</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
