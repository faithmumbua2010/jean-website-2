import { ArrowUpRight, Mail } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { Link } from "react-router";

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5.4" />
      <circle cx="12" cy="12" r="4.15" />
      <circle cx="17.45" cy="6.55" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="2.35" fill="#243858" />
      <circle cx="8.05" cy="8.15" r="1.42" fill="white" />
      <path fill="white" d="M6.68 10.38h2.74v7H6.68zM11.05 10.38h2.62v.96c.43-.65 1.18-1.17 2.55-1.17 2.17 0 2.58 1.43 2.58 3.29v3.92h-2.74v-3.48c0-.83-.02-1.9-1.16-1.9-1.16 0-1.34.9-1.34 1.84v3.54h-2.74z" />
    </svg>
  );
}

function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <circle cx="12" cy="12" r="10" fill="#243858" />
      <path
        fill="white"
        d="M13.55 20.9v-7.65h2.57l.39-3h-2.96V8.34c0-.87.24-1.46 1.49-1.46h1.59V4.2c-.27-.04-1.21-.12-2.31-.12-2.29 0-3.86 1.4-3.86 3.96v2.21H7.88v3h2.59v7.65a10.05 10.05 0 0 0 3.08 0Z"
      />
    </svg>
  );
}

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com/", icon: InstagramIcon },
  { label: "LinkedIn", href: "https://linkedin.com/", icon: LinkedInIcon },
  { label: "Facebook", href: "https://facebook.com/", icon: FacebookIcon },
  { label: "Email Jean D'amour", href: "mailto:hello@example.com", icon: Mail },
] satisfies { label: string; href: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[];

export default function About() {
  return (
    <section
      id="about"
      className="overflow-hidden bg-[linear-gradient(180deg,#e5d8ca_0%,#d8c7b6_52%,#c9a98f_100%)] px-6 py-20 text-[#11171f] transition-colors sm:px-8 sm:py-24 lg:px-12 lg:py-28 dark:bg-[#29313b] dark:bg-none dark:text-[#ebe9e1]"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
        <div className="relative mx-auto w-full max-w-md lg:mx-0">
          <div className="absolute -left-5 -top-5 h-full w-full border border-[#9e3722]/65 sm:-left-7 sm:-top-7" />
          <div className="relative aspect-[4/5] overflow-hidden bg-[#c9bfb0]">
            <img
              src="/images/jean-damour-author.png"
              alt="Jean D'amour, author"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="max-w-xl pt-5 lg:pt-0">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9e3722] dark:text-[#e58a73]">
            Meet the author
          </p>
          <h2 className="mt-5 font-serif text-5xl leading-[0.98] tracking-tight sm:text-6xl">
            Stories written for the heart to keep.
          </h2>
          <div className="mt-8 space-y-5 text-lg leading-8 text-[#11171f]/75 dark:text-[#ebe9e1]/75">
            <p>
              Jean D&apos;amour writes intimate, richly felt stories about love,
              memory, and the quiet moments that shape who we become.
            </p>
            <p>
              With a tender eye for the everyday, her work invites readers to
              pause, reflect, and find a little more of themselves on every
              page.
            </p>
          </div>
          <Link
            to="/reviews"
            className="mt-9 inline-flex items-center gap-2 border-b-2 border-[#9e3722] pb-1 text-sm font-bold uppercase tracking-[0.12em] text-[#11171f] transition-colors hover:text-[#9e3722] dark:text-[#ebe9e1] dark:hover:text-[#e58a73]"
          >
            Read what readers say
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="mt-8 flex items-center gap-3">
            <span className="mr-1 text-xs font-bold uppercase tracking-[0.16em] text-[#11171f]/55 dark:text-[#ebe9e1]/55">
              Follow
            </span>
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noreferrer" : undefined}
                className="grid size-10 place-items-center rounded-full border border-[#11171f]/25 text-[#11171f] transition-colors hover:border-[#9e3722] hover:bg-[#9e3722] hover:text-white dark:border-[#ebe9e1]/30 dark:text-[#ebe9e1] dark:hover:border-[#e58a73] dark:hover:bg-[#e58a73]"
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
