import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { books } from "@/data/books";
import type { BookshelfMode } from "@/components/home/bookshelf-engine";

const Bookshelf3D = lazy(() => import("@/components/home/Bookshelf3D"));

export default function Books() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [bookshelfMode, setBookshelfMode] = useState<BookshelfMode>("browse");
  const [inspectRequest, setInspectRequest] = useState(0);
  const volumeCount = books.length + 1;
  const activeBook = books[activeIndex];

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
    <section
      ref={sectionRef}
      id="books"
      className="bg-[#e6e1d7] px-3 py-10 text-[#24231f] sm:px-6 sm:py-14 lg:px-10 lg:py-16"
    >
      <div className="bookshelf-frame mx-auto max-w-[1400px]">
        <header className="bookshelf-topline">
          <div className="bookshelf-topline__identity">
            <p className={hasEntered ? "bookshelf-copy-revealed bookshelf-copy-eyebrow" : ""}>
              On the bookshelf
            </p>
            <span aria-hidden="true" />
            <p>Stories that carry us home</p>
          </div>
          <div className="bookshelf-topline__count">
            <span>{String(volumeCount).padStart(2, "0")} volumes</span>
            <span>01 continuous shelf</span>
          </div>
        </header>

        <div
          className={`bookshelf-stage${bookshelfMode !== "browse" ? " is-inspecting" : ""}`}
          role="region"
          aria-label="Interactive 3D bookshelf. Select a book to inspect it, drag to rotate, or use the arrow keys to browse."
          tabIndex={0}
          onKeyDown={(event) => {
            if (
              event.target !== event.currentTarget ||
              bookshelfMode !== "browse"
            ) {
              return;
            }
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              setActiveIndex((index) => Math.min(index + 1, volumeCount - 1));
            }
          }}
        >
          <p className="bookshelf-status">
            <span aria-hidden="true" />
            {bookshelfMode === "browse"
              ? "02 titles ready · 01 mystery volume"
              : "Inspecting volume · rotate and zoom"}
          </p>

          <div className="bookshelf-caption" aria-live="polite" aria-atomic="true">
            <div className="bookshelf-caption__content" key={activeIndex}>
              <p className="bookshelf-caption__index">
                {String(activeIndex + 1).padStart(2, "0")}
                <span aria-hidden="true">/</span>
                {String(volumeCount).padStart(2, "0")}
              </p>
              <h2 className={hasEntered ? "bookshelf-copy-revealed bookshelf-copy-heading" : ""}>
                {activeBook?.title ?? "Coming soon"}
              </h2>
              <p className="bookshelf-caption__byline">
                {activeBook?.author ?? "Volume 03"}
              </p>
              {activeBook ? (
                <button
                  type="button"
                  className="bookshelf-inspect"
                  disabled={bookshelfMode !== "browse"}
                  onClick={() => setInspectRequest((request) => request + 1)}
                >
                  Inspect volume
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </button>
              ) : (
                <span className="bookshelf-inspect bookshelf-inspect--soon">
                  The next chapter awaits
                </span>
              )}
            </div>
          </div>

          <Suspense
            fallback={
              <div className="bookshelf-3d__loading" role="status">
                Loading the 3D bookshelf...
              </div>
            }
          >
            <Bookshelf3D
              books={books}
              activeIndex={activeIndex}
              onSelect={setActiveIndex}
              onModeChange={setBookshelfMode}
              inspectRequest={inspectRequest}
            />
          </Suspense>

          <button
            type="button"
            className="bookshelf-arrow bookshelf-arrow--previous"
            aria-label="Previous volume"
            disabled={activeIndex === 0 || bookshelfMode !== "browse"}
            onClick={() => setActiveIndex((index) => Math.max(index - 1, 0))}
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="bookshelf-arrow bookshelf-arrow--next"
            aria-label="Next volume"
            disabled={
              activeIndex === volumeCount - 1 || bookshelfMode !== "browse"
            }
            onClick={() => setActiveIndex((index) => Math.min(index + 1, volumeCount - 1))}
          >
            <ArrowRight className="size-5" aria-hidden="true" />
          </button>
          <div className="bookshelf-shelf" aria-hidden="true" />
        </div>

        <div className="bookshelf-index">
          <div className="bookshelf-index__track">
            {Array.from({ length: volumeCount }, (_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Browse to volume ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                disabled={bookshelfMode !== "browse"}
                onClick={() => setActiveIndex(index)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
          <p>
            {bookshelfMode === "browse"
              ? "Select to inspect · Use arrow keys"
              : "Return to bookshelf or view this title"}
          </p>
        </div>
      </div>
    </section>
  );
}
