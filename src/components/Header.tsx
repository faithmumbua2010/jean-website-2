import { Link } from "react-router";
import ThemeToggle from "@/components/ThemeToggle"


export default function Header() {
  return (
    <header className="bg-background px-6 py-5 transition-colors">
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        {/* Website name */}
        <Link to="/" className="text-xl font-bold">
          Jean D'amour
        </Link>

        {/* Navigation links */}
        <div className="flex items-center gap-6">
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
          <a
            href="/#books"
            className="rounded px-3 py-2 text-foreground transition-colors  hover:text-[#9E3722]"
          >
            Books
          </a>
          <Link
            to="/reviews"
            className="rounded px-3 py-2 text-foreground transition-colors  hover:text-[#9E3722]"
          >
            Reviews
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link
            to="/get-the-books"
            className="rounded-full bg-[#9E3722] px-5 py-3 text-white"
          >
            Get the Books
          </Link>
        </div>
      </nav>
    </header>
  );
}
