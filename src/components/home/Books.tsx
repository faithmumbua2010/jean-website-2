import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { books } from "@/data/books";

export default function Books() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="books" className="bg-[#f5f0e8] px-6 py-20 text-[#11171f] sm:px-8 sm:py-24 lg:px-12 lg:py-28 dark:bg-[#182029] dark:text-[#ebe9e1]">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center gap-10 text-center">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9e3722] dark:text-[#e58a73]">
              On the bookshelf
            </p>
            <h2 className={`mt-4 font-serif text-5xl leading-tight tracking-tight sm:text-6xl${hasEntered ? " bookshelf-copy-revealed" : ""}`}>
              Stories that carry us home.
            </h2>
            <p className={`mx-auto mt-5 max-w-3xl text-lg leading-8 text-[#11171f]/70 dark:text-[#ebe9e1]/70 sm:text-xl${hasEntered ? " bookshelf-copy-revealed bookshelf-copy-description" : ""}`}>
              Two connected journeys—a son’s determination to build a future
              and a mother’s sacrifices to make one possible—woven together by
              displacement, hope, and the search for belonging.
            </p>
          </div>
          <Link
            to="/get-the-books"
            className="group inline-flex w-fit items-center gap-2 border-b-2 border-[#9e3722] pb-1 text-sm font-bold uppercase tracking-[0.12em] transition-colors hover:text-[#9e3722] dark:border-[#e58a73] dark:hover:text-[#e58a73]"
          >
            View all books
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:gap-12">
          {books.map((book, index) => (
            <article key={book.slug} className="group grid grid-cols-[7rem_1fr] gap-5 sm:grid-cols-[9rem_1fr] sm:gap-7">
              <Link to={`/books/${book.slug}`} className="block overflow-hidden shadow-[0_14px_28px_rgba(0,0,0,0.18)]">
                <img
                  src={book.cover}
                  alt={`${book.title} book cover`}
                  className="aspect-[3/4] h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </Link>
              <div className="flex flex-col items-start">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9e3722] dark:text-[#e58a73]">
                  0{index + 1}
                </span>
                <h3 className="mt-3 font-serif text-2xl leading-tight sm:text-3xl">{book.title}</h3>
                {book.subtitle ? <p className="mt-1 text-sm text-[#11171f]/60 dark:text-[#ebe9e1]/60">{book.subtitle}</p> : null}
                <p className="mt-4 text-sm leading-6 text-[#11171f]/70 dark:text-[#ebe9e1]/70">{book.description}</p>
                <Link
                  to={`/books/${book.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#9e3722] transition-colors hover:text-[#762716] dark:text-[#f0a08a] dark:hover:text-[#ffc0ad]"
                >
                  Discover the book <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
