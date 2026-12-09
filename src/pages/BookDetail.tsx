import { lazy, Suspense } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link, useParams } from "react-router";
import { getBook } from "@/data/books";

const ProductBook3D = lazy(() => import("@/components/books/ProductBook3D"));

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
    <main className="min-h-[calc(100vh-96px)] bg-[#e7e1d6] px-4 py-7 text-[#25241f] sm:px-8 sm:py-10 lg:px-10">
      <section className="mx-auto max-w-[1400px]">
        <Link
          to="/#books"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#25241f]/65 transition-colors hover:text-[#9e3722]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return to bookshelf
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(23rem,0.85fr)] lg:items-center lg:gap-12">
          <div className="order-2 lg:order-1">
            <Suspense
              fallback={
                <div className="product-book-3d__loading" role="status">
                  Loading the interactive book...
                </div>
              }
            >
              <ProductBook3D key={book.slug} book={book} />
            </Suspense>
          </div>

          <div className="order-1 max-w-2xl lg:order-2 lg:py-8">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#736d60]">
              {book.category} · {book.edition}
            </p>
            <h1 className="mt-4 font-serif text-5xl font-semibold leading-[0.94] tracking-[-0.045em] sm:text-6xl xl:text-7xl">
              {book.title}
            </h1>
            {book.subtitle ? (
              <p className="mt-4 font-serif text-xl italic leading-snug text-[#5d584e] sm:text-2xl">
                {book.subtitle}
              </p>
            ) : null}
            <p className="mt-4 text-sm font-bold uppercase tracking-[0.14em] text-[#8d4934]">
              By {book.author}
            </p>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#3e3b34]/85">
              {book.description}
            </p>

            <blockquote className="mt-7 border-l-2 border-[#9e3722] pl-5 font-serif text-xl italic leading-8 text-[#54483e]">
              “{book.quote}”
            </blockquote>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-black/15 py-6 text-sm">
              <div>
                <dt className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#777164]">Edition</dt>
                <dd className="mt-1 font-medium text-[#34312c]">{book.edition}</dd>
              </div>
              <div>
                <dt className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#777164]">Format</dt>
                <dd className="mt-1 font-medium text-[#34312c]">{book.format}</dd>
              </div>
              <div>
                <dt className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#777164]">Publication</dt>
                <dd className="mt-1 font-medium text-[#34312c]">{book.publicationInfo}</dd>
              </div>
              <div>
                <dt className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#777164]">Availability</dt>
                <dd className="mt-1 font-medium text-[#34312c]">{book.availability}</dd>
              </div>
            </dl>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href={book.amazonUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#9e3722] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#762716]"
              >
                {book.price}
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

        </div>
      </section>
    </main>
  );
}
