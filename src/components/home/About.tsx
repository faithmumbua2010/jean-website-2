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
      className="overflow-hidden bg-white px-6 py-20 text-[#11171f] transition-colors sm:px-8 sm:py-24 lg:px-12 lg:py-28 dark:bg-[#11171f] dark:text-[#ebe9e1]"
    >
      <div className="mx-auto grid max-w-5xl items-start gap-10 sm:gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="mx-auto w-full max-w-sm lg:mx-0">
          <div className="aspect-[3/4] overflow-hidden bg-[#05a9ed]">
            <img
              src="/images/about.jpeg"
              alt="Jean D'amour, author"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="max-w-2xl lg:pt-0">
          <h2 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            About Me
          </h2>
          <p className="mt-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#243858] dark:text-[#e58a73]">
            Meet the author
          </p>

          <div className="mt-5 space-y-4 text-base leading-7 text-[#11171f]/75 dark:text-[#ebe9e1]/75">
            <p>
              Jean D&apos;amour Ruvahafi is a Burundian-Canadian author born in
              Rwanda, whose life and literary voice have been shaped by
              displacement, resilience, and the enduring human search for
              belonging. Having spent much of his early life as a refugee before
              eventually making Canada his home, he writes with a deep
              appreciation for the stories history often overlooks and the
              extraordinary courage found in ordinary lives.
            </p>
            <p>
              He is the author of two books, <b>The Boy Who Refused to Die</b>{" "}
              and <b>The Unburied Dreams of Belonging: Where the Earth Refused
              Our Roots</b>, deeply personal works connected by family,
              displacement, hope, and the relentless pursuit of a place to call
              home.
            </p>
            <p>
              In <em>The Boy Who Refused to Die</em>, Jean D&apos;amour recounts
              his journey from a childhood marked by uncertainty and life in
              refugee camps to pursuing higher education in Canada—a dream that
              once seemed impossible. It is a story of determination, survival,
              and the stubborn belief that one&apos;s circumstances do not have
              to determine one&apos;s destiny.
            </p>
            <p>
              His second book turns toward the life of the woman whose
              sacrifices made his own journey possible. Through his
              mother&apos;s experiences of loss, motherhood, and an unending
              search for home, he explores the quiet strength of those who
              carry entire families through circumstances the world may never
              fully understand.
            </p>
            <p>
              Together, the two books tell interconnected stories across
              generations: one of a son searching for a future, and another of
              a mother who spent her life trying to give her children one.
            </p>
            <p>
              Beyond his literary pursuits, Jean D&apos;amour is a Health
              Sciences student at Wilfrid Laurier University in Ontario,
              Canada. His passion for writing is rooted in a desire to preserve
              overlooked histories, amplify unheard voices, and explore the
              complexities of human experience through storytelling.
            </p>
            <p>
              Through his work, he hopes to inspire those facing seemingly
              insurmountable challenges and encourage readers to look beyond
              the stories that make headlines, recognizing the countless
              lives, sacrifices, and dreams that quietly shape our world. He
              believes the greatest stories are not always those the world
              celebrates, but those the world nearly forgets.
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
