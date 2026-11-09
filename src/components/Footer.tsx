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
    <svg viewBox="0 0 24 24" {...props}>
      <rect x="1" y="1" width="22" height="22" rx="3" fill="#0a66c2" />
      <path
        fill="white"
        d="M5.2 9h3v10h-3zM6.7 4.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM10.5 9h2.9v1.4h.1c.4-.8 1.4-1.6 3-1.6 3.2 0 3.8 2.1 3.8 4.8V19h-3v-4.8c0-1.2 0-2.8-1.8-2.8s-2 1.4-2 2.8V19h-3z"
      />
    </svg>
  );
}

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/jean__janda", icon: InstagramIcon },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/jean-d-amour-m-ruvahafi-6b6567294", icon: LinkedInIcon },
] satisfies { label: string; href: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[];

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-gradient-to-br from-[#e0d3f0] via-[#cdbbe3] to-[#e9dff2] px-6 py-12 text-[#11171f] sm:px-8 sm:py-14 lg:px-12 dark:from-[#392d4b] dark:via-[#30233f] dark:to-[#45324f]">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 size-80 rounded-full bg-[#a88bc9]/35 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-20 size-96 rounded-full bg-[#b39acb]/45 blur-3xl" />
      <div className="relative mx-auto max-w-6xl rounded-3xl bg-[#e7f2ef]/95 px-6 py-8 shadow-[0_24px_70px_rgba(47,32,63,0.16)] sm:px-10 sm:py-10 dark:bg-[#17231f]/95 dark:text-[#ebe9e1]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr] lg:gap-16">
          <div className="max-w-sm">
            <Link to="/" className="font-serif text-3xl font-bold tracking-tight transition-colors hover:text-[#9e3722] dark:hover:text-[#e58a73] sm:text-4xl">
              Jean D&apos;amour
            </Link>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#11171f]/55 dark:text-[#ebe9e1]/55">
              Explore
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/" className="text-[#11171f]/80 transition-colors hover:text-[#9e3722] dark:text-[#ebe9e1]/80 dark:hover:text-[#e58a73]">Home</Link></li>
              <li><Link to="/get-the-books" className="text-[#11171f]/80 transition-colors hover:text-[#9e3722] dark:text-[#ebe9e1]/80 dark:hover:text-[#e58a73]">Books</Link></li>
              <li><Link to="/reviews" className="text-[#11171f]/80 transition-colors hover:text-[#9e3722] dark:text-[#ebe9e1]/80 dark:hover:text-[#e58a73]">Reviews</Link></li>
              <li><Link to="/about" className="text-[#11171f]/80 transition-colors hover:text-[#9e3722] dark:text-[#ebe9e1]/80 dark:hover:text-[#e58a73]">About the author</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#11171f]/55 dark:text-[#ebe9e1]/55">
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
                  className="grid size-10 place-items-center rounded-full border border-[#11171f]/20 text-[#11171f]/75 transition-colors hover:border-[#9e3722] hover:bg-[#9e3722] hover:text-white dark:border-[#ebe9e1]/20 dark:text-[#ebe9e1]/75 dark:hover:border-[#e58a73] dark:hover:bg-[#e58a73] dark:hover:text-[#11171f]"
                >
                  <Icon aria-hidden="true" className="size-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#11171f]/15 pt-5 text-xs text-[#11171f]/60 sm:flex-row sm:items-center sm:justify-between dark:border-[#ebe9e1]/15 dark:text-[#ebe9e1]/60">
          <p>© {new Date().getFullYear()} Jean D&apos;amour. All rights reserved.</p>
          <Link
            to="/privacy-policy"
            className="w-fit transition-colors hover:text-[#9e3722] dark:hover:text-[#e58a73]"
          >
            Privacy policy
          </Link>
        </div>
      </div>
    </footer>
  );
}