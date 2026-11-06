import { Quote, UserRound } from "lucide-react";
import { Link } from "react-router";

const reviews = [
  {
    id: "review-1",
    quote: "An approved reader quote about the book will appear here.",
    reader: "Reader review",
    book: "The Boy Who Refused to Die",
  },
  {
    id: "review-2",
    quote: "An approved reader quote about the book will appear here.",
    reader: "Reader review",
    book: "The Boy Who Refused to Die",
  },
  {
    id: "review-3",
    quote: "An approved reader quote about the book will appear here.",
    reader: "Reader review",
    book: "The Boy Who Refused to Die",
  },
  {
    id: "review-4",
    quote: "An approved reader quote about the book will appear here.",
    reader: "Reader review",
    book: "The Boy Who Refused to Die",
  },
  {
    id: "review-5",
    quote: "An approved reader quote about the book will appear here.",
    reader: "Reader review",
    book: "The Boy Who Refused to Die",
  },
  {
    id: "review-6",
    quote: "An approved reader quote about the book will appear here.",
    reader: "Reader review",
    book: "The Boy Who Refused to Die",
  },
  {
    id: "review-7",
    quote: "An approved reader quote about the book will appear here.",
    reader: "Reader review",
    book: "The Boy Who Refused to Die",
  },
  {
    id: "review-8",
    quote: "An approved reader quote about the book will appear here.",
    reader: "Reader review",
    book: "The Boy Who Refused to Die",
  },
];

export default function Reviews() {
  return (
    <main className="min-h-[calc(100vh-96px)] bg-[#f5f4f0] px-4 py-12 text-foreground dark:bg-[#11171f] sm:px-8 sm:py-16 lg:px-12">
      <section className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_rgba(27,31,35,0.12)] dark:bg-[#1b2430] dark:shadow-[0_24px_70px_rgba(0,0,0,0.3)]">
        <header className="px-6 pb-10 pt-12 text-center sm:px-12 sm:pb-12 sm:pt-16">
          <span className="inline-flex rounded-full bg-[#9e3722]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9e3722] dark:bg-[#e58a73]/15 dark:text-[#f0a08a]">
            Reader reviews
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
            Stories that stay with you.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-foreground/65 sm:text-base">
            Reader reviews of <em>The Boy Who Refused to Die</em> will be shared here.
          </p>
        </header>

        <div className="grid gap-4 px-5 pb-6 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:gap-5 lg:px-10">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex min-h-52 flex-col rounded-2xl border border-black/[0.04] bg-[#f6f6f5] p-5 dark:border-white/[0.08] dark:bg-[#242f3c]"
            >
              <Quote aria-hidden="true" className="size-7 fill-[#9e3722] text-[#9e3722] dark:fill-[#e58a73] dark:text-[#e58a73]" />
              <p className="mt-4 flex-1 text-sm leading-6 text-foreground/70">
                {review.quote}
              </p>
              <div className="mt-5 flex items-center gap-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#9e3722]/10 text-[#9e3722] dark:bg-[#e58a73]/15 dark:text-[#f0a08a]">
                  <UserRound aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold">{review.reader}</p>
                  <p className="mt-0.5 text-xs text-foreground/55">{review.book}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <footer className="px-6 pb-10 pt-4 text-center sm:pb-12">
          <p className="text-sm text-foreground/60">
            Have you read the book?{" "}
            <Link
              to="/books/the-boy-who-refused-to-die"
              className="font-semibold text-[#9e3722] underline decoration-[#9e3722]/40 underline-offset-4 transition-colors hover:text-[#762716] dark:text-[#f0a08a] dark:decoration-[#f0a08a]/50 dark:hover:text-[#ffc0ad]"
            >
              Explore the book
            </Link>
          </p>
        </footer>
      </section>
    </main>
  );
}