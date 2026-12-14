import { useEffect, useRef, useState } from "react";
import type { Book } from "@/data/books";
import {
  BookshelfEngine,
  type BookshelfMode,
} from "@/components/home/bookshelf-engine";

type Bookshelf3DProps = {
  books: Book[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onOpenBook: (index: number) => void;
  onModeChange?: (mode: BookshelfMode) => void;
  inspectRequest: number;
  onFallbackInspect: () => void;
};

const MYSTERY_PALETTE = {
  jacket: "#d8d0c0",
  spine: "#b8aa91",
  ink: "#39352e",
};

export default function Bookshelf3D({
  books,
  activeIndex,
  onSelect,
  onOpenBook,
  onModeChange,
  inspectRequest,
  onFallbackInspect,
}: Bookshelf3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const actionButtonRef = useRef<HTMLButtonElement>(null);
  const engineRef = useRef<BookshelfEngine | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const onSelectRef = useRef(onSelect);
  const onOpenBookRef = useRef(onOpenBook);
  const onModeChangeRef = useRef(onModeChange);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<BookshelfMode>("browse");
  const volumeCount = books.length + 1;
  const volumeOrder = Array.from(
    { length: volumeCount },
    (_, offset) => (activeIndex + offset) % volumeCount,
  );

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    onSelectRef.current = onSelect;
    onOpenBookRef.current = onOpenBook;
    onModeChangeRef.current = onModeChange;
  }, [activeIndex, onModeChange, onOpenBook, onSelect]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    try {
      const engine = new BookshelfEngine(
        container,
        books,
        activeIndexRef.current,
        {
          onSelect: (index) => onSelectRef.current(index),
          onOpenBook: (index) => onOpenBookRef.current(index),
          onModeChange: (nextMode) => {
            const restoreFocus =
              actionButtonRef.current === document.activeElement;
            setMode(nextMode);
            onModeChangeRef.current?.(nextMode);
            if (restoreFocus) {
              requestAnimationFrame(() => actionButtonRef.current?.focus());
            }
          },
          onTextureError: (errorMessage) => {
            console.error(errorMessage);
            setMessage(errorMessage);
          },
        },
      );
      engineRef.current = engine;
      container.dataset.fallback = "false";

      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    } catch (error) {
      console.error("Could not initialize the 3D bookshelf.", error);
      container.dataset.fallback = "true";
    }
  }, [books]);

  useEffect(() => {
    engineRef.current?.setActiveIndex(activeIndex);
  }, [activeIndex]);

  const inspectActiveBook = () => {
    if (engineRef.current) {
      engineRef.current.focusActiveBook();
    } else {
      onFallbackInspect();
    }
  };

  const returnToShelf = () => {
    if (engineRef.current) {
      engineRef.current.returnToShelf();
    }
  };

  useEffect(() => {
    if (!inspectRequest) return;
    inspectActiveBook();
    // `inspectRequest` is a monotonic signal from the React panel; the engine
    // remains the owner of animation and mode state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inspectRequest]);

  return (
    <div
      className="bookshelf-3d"
      ref={containerRef}
      data-mode={mode}
    >
      <p className="bookshelf-3d__message" role="status" hidden={!message}>
        {message}
      </p>

      {mode !== "browse" && (
        <button
          ref={actionButtonRef}
          type="button"
          className="bookshelf-3d__action"
          onClick={returnToShelf}
        >
          Return to shelf
        </button>
      )}
      <p className="bookshelf-3d__hint" aria-live="polite">
        {mode === "inspect"
          ? "Drag to rotate · Scroll to zoom · Esc to return"
          : mode === "browse"
            ? "Select a book to inspect it"
            : "Moving between shelf and inspection"}
      </p>

      <div className="bookshelf-3d__fallback">
        {volumeOrder.map((volumeIndex, position) => {
          const book = books[volumeIndex];
          const selected = position === 0;
          const palette = book
            ? {
                jacket: book.jacketColor,
                spine: book.spineColor,
                ink: book.inkColor,
              }
            : MYSTERY_PALETTE;

          return (
            <button
              key={book?.slug ?? "mystery-volume"}
              type="button"
              className={[
                "bookshelf-3d__fallback-volume",
                selected ? "is-selected" : "is-spine",
                !book ? "is-mystery" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{
                backgroundColor: selected ? palette.jacket : palette.spine,
                color: palette.ink,
              }}
              aria-label={book ? `Open ${book.title}` : "Select coming soon volume"}
              onClick={() => {
                onSelect(volumeIndex);
                if (book) onOpenBook(volumeIndex);
              }}
            >
              {selected && book ? (
                <img src={book.cover} alt="" />
              ) : (
                <span>{book?.title ?? "?"}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
