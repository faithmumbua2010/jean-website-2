import { Component, lazy, Suspense, type ReactNode } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link, useParams } from "react-router";
import { getBook } from "@/data/books";
import { bookReviews } from "@/data/book-reviews";

const ProductBook3D = lazy(() => import("@/components/books/ProductBook3D"));

type ViewerBoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
};

type ViewerBoundaryState = {
  hasError: boolean;
};

class ViewerErrorBoundary extends Component<
  ViewerBoundaryProps,
  ViewerBoundaryState
> {
  state: ViewerBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ViewerBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Could not load the interactive book viewer.", error);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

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

  const reviews = bookReviews[book.slug] ?? [];

  return (
    <main
      className="book-detail-page min-h-[calc(100vh-96px)] px-4 py-7 sm:px-8 sm:py-10 lg:px-10"
      style={{ backgroundColor: book.jacketColor, color: book.inkColor }}
    >
      <section className="mx-auto max-w-[1400px]">
        <Link
          to="/#books"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-[#e0b17a]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return to bookshelf
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(23rem,0.85fr)] lg:items-start lg:gap-12">
          <div className="order-2 lg:order-1">
            <ViewerErrorBoundary
              key={book.slug}
              fallback={
                <div className="product-book-3d product-book-3d--error">
                  <img
                    className="product-book-3d__fallback"
                    src={book.cover}
                    alt={`${book.title} cover`}
                  />
                  <p role="status">
                    The interactive viewer could not load. The book details and
                    excerpt are still available.
                  </p>
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="product-book-3d__loading" role="status">
                    Loading the interactive book...
                  </div>
                }
              >
                <ProductBook3D key={book.slug} book={book} />
              </Suspense>
            </ViewerErrorBoundary>
          </div>

          <div
            className="book-detail-copy order-1 max-w-2xl lg:order-2"
            style={{ backgroundColor: book.jacketColor, color: book.inkColor }}
          >
            <p className="book-detail-copy__eyebrow">
              {book.category} · {book.edition}
            </p>
            <h1 className="book-detail-copy__title mt-4 font-serif text-5xl font-semibold leading-[0.94] tracking-[-0.045em] sm:text-6xl xl:text-7xl">
              {book.title}
            </h1>
            {book.subtitle ? (
              <p className="book-detail-copy__subtitle mt-4 font-serif text-xl italic leading-snug sm:text-2xl">
                {book.subtitle}
              </p>
            ) : null}
            <p className="book-detail-copy__byline mt-4 text-sm font-bold uppercase tracking-[0.14em]">
              By {book.author}
            </p>
            <p className="book-detail-copy__description mt-6 max-w-xl text-lg leading-8">
              {book.description}
            </p>
            <section className="book-detail-excerpt mt-8" aria-labelledby="book-excerpt-heading">
              <p id="book-excerpt-heading" className="book-detail-section-label">
                Excerpt
              </p>
              <div className="book-detail-excerpt__copy">
                {book.synopsis.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
            <blockquote className="book-detail-quote">
              “{book.quote}”
            </blockquote>

            <div className="book-detail-links">
              <a
                href={book.amazonUrl}
                target="_blank"
                rel="noreferrer"
                className="book-detail-link-row"
              >
                <span>{book.format}</span>
                <span className="book-detail-link-row__action">
                  {book.price}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            </div>
          </div>

        </div>

        {reviews.length ? (
          <section className="book-detail-reviews" aria-labelledby="book-reviews-heading">
            <p className="book-detail-section-label">Praise</p>
            <h2 id="book-reviews-heading" className="sr-only">
              Reader reviews for {book.title}
            </h2>
            <div className="book-detail-reviews__grid">
              {reviews.map((review) => (
                <article className="book-detail-review" key={review.reader}>
                  <span className="book-detail-review__mark" aria-hidden="true">
                    “
                  </span>
                  <p className="book-detail-review__reader">{review.reader}</p>
                  <blockquote>{review.quote}</blockquote>
                  <p className="book-detail-review__source">Amazon reader review</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}
