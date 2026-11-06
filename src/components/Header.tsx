import { useState } from "react"
import { Link, useLocation } from "react-router"
import { Menu, X } from "lucide-react"
import ThemeToggle from "@/components/ThemeToggle"

type HeaderProps = {
  isFirstHeroSlide: boolean;
}

export default function Header({ isFirstHeroSlide }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isHomePage = useLocation().pathname === "/"
  const isHeroOverlay = isHomePage && isFirstHeroSlide
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header
      className={`px-6 py-5 transition-colors ${
        isHomePage
          ? `absolute inset-x-0 top-0 z-20 bg-transparent ${
              isHeroOverlay ? "text-white" : "text-foreground"
            }`
          : "bg-background"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        {/* Website name */}
        <Link
          to="/"
          className={`text-xl font-bold ${isHeroOverlay ? "text-white" : "text-foreground"}`}
          onClick={closeMenu}
        >
          Jean D'amour
        </Link>

        {/* Navigation links */}
        <div className="hidden items-center gap-6 lg:flex">
          <Link
            to="/"
            className={`rounded px-3 py-2 transition-colors hover:text-[#9E3722] ${
              isHeroOverlay ? "text-white" : "text-foreground"
            }`}
          >
            Home
          </Link>
          <a
            href="/#about"
            className={`rounded px-3 py-2 transition-colors hover:text-[#9E3722] ${
              isHeroOverlay ? "text-white" : "text-foreground"
            }`}
          >
            About
          </a>
          <Link
            to="/get-the-books"
            className={`rounded px-3 py-2 transition-colors hover:text-[#9E3722] ${
              isHeroOverlay ? "text-white" : "text-foreground"
            }`}
          >
            Books
          </Link>
          <Link
            to="/reviews"
            className={`rounded px-3 py-2 transition-colors hover:text-[#9E3722] ${
              isHeroOverlay ? "text-white" : "text-foreground"
            }`}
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
          className={`grid size-10 place-items-center rounded-full border lg:hidden ${
            isHeroOverlay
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
            isHeroOverlay
              ? "border-white/30 bg-[#071b19]/90 text-white backdrop-blur"
              : "border-input"
          }`}
        >
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={closeMenu}
              className={`rounded px-3 py-3 hover:bg-input ${
                isHeroOverlay ? "text-white hover:bg-white/10" : "text-foreground"
              }`}
            >
              Home
            </Link>
            <a
              href="/#about"
              onClick={closeMenu}
              className={`rounded px-3 py-3 hover:bg-input ${
                isHeroOverlay ? "text-white hover:bg-white/10" : "text-foreground"
              }`}
            >
              About
            </a>
            <Link
              to="/get-the-books"
              onClick={closeMenu}
              className={`rounded px-3 py-3 hover:bg-input ${
                isHeroOverlay ? "text-white hover:bg-white/10" : "text-foreground"
              }`}
            >
              Books
            </Link>
            <Link
              to="/reviews"
              onClick={closeMenu}
              className={`rounded px-3 py-3 hover:bg-input ${
                isHeroOverlay ? "text-white hover:bg-white/10" : "text-foreground"
              }`}
            >
              Reviews
            </Link>
            <div
              className={`flex items-center justify-between px-3 py-3 ${
                isHeroOverlay ? "text-white" : "text-foreground"
              }`}
            >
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
