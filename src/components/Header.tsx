import { useState } from "react"
import { Link } from "react-router"
import { Menu, X } from "lucide-react"
import ThemeToggle from "@/components/ThemeToggle"

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="bg-background px-6 py-5 transition-colors">
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        {/* Website name */}
        <Link to="/" className="text-xl font-bold" onClick={closeMenu}>
          Jean D'amour
        </Link>

        {/* Navigation links */}
        <div className="hidden items-center gap-6 lg:flex">
          <Link
            to="/"
            className="rounded px-3 py-2 text-foreground transition-colors  hover:text-[#9E3722]"
          >
            Home
          </Link>
          <a
            href="/#about"
            className="rounded px-3 py-2 text-foreground transition-colors  hover:text-[#9E3722]"
          >
            About
          </a>
          <Link
            to="/get-the-books"
            className="rounded px-3 py-2 text-foreground transition-colors  hover:text-[#9E3722]"
          >
            Books
          </Link>
          <Link
            to="/reviews"
            className="rounded px-3 py-2 text-foreground transition-colors  hover:text-[#9E3722]"
          >
            Reviews
          </Link>
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          <ThemeToggle />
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
          className="grid size-10 place-items-center rounded-full border border-input text-foreground lg:hidden"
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
          className="mx-auto mt-5 max-w-6xl border-t border-input pt-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            <Link to="/" onClick={closeMenu} className="rounded px-3 py-3 text-foreground hover:bg-input">
              Home
            </Link>
            <a href="/#about" onClick={closeMenu} className="rounded px-3 py-3 text-foreground hover:bg-input">
              About
            </a>
            <Link to="/get-the-books" onClick={closeMenu} className="rounded px-3 py-3 text-foreground hover:bg-input">
              Books
            </Link>
            <Link to="/reviews" onClick={closeMenu} className="rounded px-3 py-3 text-foreground hover:bg-input">
              Reviews
            </Link>
            <div className="flex items-center justify-between px-3 py-3 text-foreground">
              <span>Theme</span>
              <ThemeToggle />
            </div>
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
