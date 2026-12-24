import { useState } from "react"
import { Link, useLocation } from "react-router"
import { Menu, X } from "lucide-react"

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = useLocation().pathname
  const isHomePage = pathname === "/"
  const isBookExcerptPage = pathname.endsWith("/excerpt")
  const isBookDetailPage = pathname.startsWith("/books/") && !isBookExcerptPage
  const isDarkPage = isHomePage
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header
      className={`px-6 py-5 transition-colors ${
        isHomePage
          ? "absolute inset-x-0 top-0 z-20 bg-transparent text-white"
          : isBookDetailPage
            ? "bg-[#c6e0da] text-[#11171f]"
            : isBookExcerptPage
              ? "bg-[#f5f0e8] text-[#171615]"
              : "bg-background"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        {/* Website name */}
        <Link
          to="/"
          className={`text-xl font-bold ${isDarkPage ? "text-white" : "text-foreground"}`}
          onClick={closeMenu}
        >
          Jean D'amour
        </Link>

        {/* Navigation links */}
        <div className="hidden items-center gap-6 lg:flex">
          <Link
            to="/"
            className={`rounded px-3 py-2 transition-colors hover:text-[#9E3722] ${
              isDarkPage ? "text-white" : "text-foreground"
            }`}
          >
            Home
          </Link>
          <Link
            to="/about"
            className={`rounded px-3 py-2 transition-colors hover:text-[#9E3722] ${
              isDarkPage ? "text-white" : "text-foreground"
            }`}
          >
            About
          </Link>
          <Link
            to="/get-the-books"
            className={`rounded px-3 py-2 transition-colors hover:text-[#9E3722] ${
              isDarkPage ? "text-white" : "text-foreground"
            }`}
          >
            Books
          </Link>
          <Link
            to="/press"
            className={`rounded px-3 py-2 transition-colors hover:text-[#9E3722] ${
              isDarkPage ? "text-white" : "text-foreground"
            }`}
          >
            Press
          </Link>
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          <Link
            to="/get-the-books"
            className="rounded-full bg-[#9E3722] px-5 py-3 text-white"
          >
            Get the Books
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className={`grid size-10 place-items-center rounded-full border lg:hidden ${
            isDarkPage
              ? "border-white/60 text-white"
              : "border-input text-foreground"
          }`}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {isMenuOpen ? (
        <div
          id="mobile-navigation"
          className={`mx-auto mt-5 max-w-6xl border-t pt-4 lg:hidden ${
            isDarkPage
              ? "border-white/30 bg-[#071b19]/90 text-white backdrop-blur"
              : "border-input"
          }`}
        >
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={closeMenu}
              className={`rounded px-3 py-3 hover:bg-input ${
                isDarkPage ? "text-white hover:bg-white/10" : "text-foreground"
              }`}
            >
              Home
            </Link>
            <Link
              to="/about"
              onClick={closeMenu}
              className={`rounded px-3 py-3 hover:bg-input ${
                isDarkPage ? "text-white hover:bg-white/10" : "text-foreground"
              }`}
            >
              About
            </Link>
            <Link
              to="/get-the-books"
              onClick={closeMenu}
              className={`rounded px-3 py-3 hover:bg-input ${
                isDarkPage ? "text-white hover:bg-white/10" : "text-foreground"
              }`}
            >
              Books
            </Link>
            <Link
              to="/press"
              onClick={closeMenu}
              className={`rounded px-3 py-3 hover:bg-input ${
                isDarkPage ? "text-white hover:bg-white/10" : "text-foreground"
              }`}
            >
              Press
            </Link>
            <Link
              to="/get-the-books"
              onClick={closeMenu}
              className="mt-2 rounded-full bg-[#9E3722] px-4 py-3 text-center text-sm font-bold text-white"
            >
              Get the Books
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
