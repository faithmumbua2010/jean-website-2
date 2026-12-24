import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { Book } from "@/data/books";
import { ProductBookEngine } from "@/components/books/product-book-engine";

type ProductBook3DProps = {
  book: Book;
};

export default function ProductBook3D({ book }: ProductBook3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ProductBookEngine | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(
    book.readingPages?.length ?? book.synopsis.length,
  );
  const [fallback, setFallback] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isTurningPage, setIsTurningPage] = useState(false);
  const [isBookHovered, setIsBookHovered] = useState(false);
  const [magnifier, setMagnifier] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    try {
      const engine = new ProductBookEngine(container, book, {
        onPageChange: setPage,
        onTransitionChange: setIsTransitioning,
        onPageTurnChange: setIsTurningPage,
        onBookHover: setIsBookHovered,
      });
      engineRef.current = engine;
      setPageCount(engine.pageCount);
      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    } catch (error) {
      console.error("Could not initialize the product book.", error);
      setFallback(true);
    }
  }, [book]);

  const openBook = () => {
    setIsOpen(true);
    engineRef.current?.setOpen(true);
  };

  const toggleMagnifier = () => {
    const next = !magnifier;
    setMagnifier(next);
    engineRef.current?.setMagnifier(next);
  };

  const closeBook = () => {
    setMagnifier(false);
    engineRef.current?.setMagnifier(false);
    setIsOpen(false);
    engineRef.current?.setOpen(false);
  };

  const landscapeClass =
    book.slug === "the-boy-who-refused-to-die"
      ? "product-book-3d--misty-horizon"
      : book.slug === "the-unburied-dreams-of-belonging"
        ? "product-book-3d--unburied-horizon"
        : "";

  return (
    <div
      className={`product-book-3d${landscapeClass ? ` product-book-3d--landscape ${landscapeClass}` : ""}`}
      ref={containerRef}
      data-fallback={fallback || undefined}
      onPointerLeave={() => setIsBookHovered(false)}
    >
      <div className="product-book-3d__atmosphere" aria-hidden="true" />
      {fallback ? (
        <img
          className="product-book-3d__fallback"
          src={book.cover}
          alt={`${book.title} book cover`}
        />
      ) : !isOpen ? (
        <button
          type="button"
          className={`product-book-3d__open${isBookHovered ? " is-visible" : ""}`}
          disabled={isTransitioning}
          onClick={openBook}
        >
          <BookOpen className="size-4" aria-hidden="true" />
          Open book
        </button>
      ) : (
        <div
          className="product-book-3d__reader-controls"
          aria-label="Book reader controls"
        >
          <button
            type="button"
            aria-label="Previous page"
            disabled={page === 0 || isTransitioning || isTurningPage}
            onClick={() => engineRef.current?.previousPage()}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <span>
            {String(page + 1).padStart(2, "0")} <i>/</i>{" "}
            {String(pageCount).padStart(2, "0")}
          </span>
          <button
            type="button"
            aria-label="Next page"
            disabled={page >= pageCount - 1 || isTransitioning || isTurningPage}
            onClick={() => engineRef.current?.nextPage()}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`product-book-3d__lens-toggle${magnifier ? " is-active" : ""}`}
            aria-label="Toggle magnifier"
            aria-pressed={magnifier}
            disabled={isTransitioning}
            onClick={toggleMagnifier}
          >
            <ZoomIn className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="product-book-3d__close"
            disabled={isTransitioning}
            onClick={closeBook}
          >
            <X className="size-3.5" aria-hidden="true" />
            Close
          </button>
        </div>
      )}
      {!fallback && (
        <p className="product-book-3d__hint">
          {isOpen
            ? "Drag the right page left to continue · Drag the left page right to go back"
            : "Move your cursor to explore · Drag to inspect"}
        </p>
      )}
    </div>
  );
}
