import type { ComponentType, SVGProps } from "react";
import { Link } from "react-router";

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M5.2 8.6a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM3.8 10h2.8v9H3.8zM9 10h2.7v1.2h.1c.4-.7 1.3-1.5 2.8-1.5 3 0 3.6 1.9 3.6 4.3V19h-2.8v-4.4c0-1.1 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V19H9z" />
    </svg>
  );
}

function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.5V10H7v3h2.9v8h3.6Z" />
    </svg>
  );
}

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com/", icon: InstagramIcon },
  { label: "LinkedIn", href: "https://linkedin.com/", icon: LinkedInIcon },
  { label: "Facebook", href: "https://facebook.com/", icon: FacebookIcon },
] satisfies { label: string; href: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[];

export default function Footer() {
  return (
    <footer className="bg-[#11171f] px-6 py-12 text-[#ebe9e1] sm:px-8 sm:py-14 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr] lg:gap-16">
          <div className="max-w-sm">
            <Link to="/" className="font-serif text-2xl tracking-tight hover:text-[#e58a73]">
              Jean D&apos;amour
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#ebe9e1]/65">
              Stories written for the heart to keep.
            </p>
            <p className="mt-6 font-serif text-lg italic leading-7 text-[#e58a73]">
              “Some stories find a home in us long after the last page.”
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#ebe9e1]/45">
              Explore
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/" className="text-[#ebe9e1]/75 transition-colors hover:text-[#e58a73]">Home</Link></li>
              <li><Link to="/get-the-books" className="text-[#ebe9e1]/75 transition-colors hover:text-[#e58a73]">Books</Link></li>
              <li><Link to="/reviews" className="text-[#ebe9e1]/75 transition-colors hover:text-[#e58a73]">Reviews</Link></li>
              <li><Link to="/#about" className="text-[#ebe9e1]/75 transition-colors hover:text-[#e58a73]">About the author</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#ebe9e1]/45">
              Connect
            </h2>
            <div className="mt-4 flex gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid size-10 place-items-center rounded-full border border-[#ebe9e1]/20 text-[#ebe9e1]/75 transition-colors hover:border-[#e58a73] hover:bg-[#e58a73] hover:text-[#11171f]"
                >
                  <Icon aria-hidden="true" className="size-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#ebe9e1]/15 pt-5 text-xs text-[#ebe9e1]/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Jean D&apos;amour. All rights reserved.</p>
          <Link
            to="/privacy-policy"
            className="w-fit transition-colors hover:text-[#e58a73]"
          >
            Privacy policy
          </Link>
        </div>
      </div>
    </footer>
  );
}