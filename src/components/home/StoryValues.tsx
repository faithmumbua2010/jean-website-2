import { BookHeart, MapPinned, Sprout } from "lucide-react";
import { Link } from "react-router";

const themes = [
  { icon: MapPinned, title: "Remembering", text: "Making room for histories and lives too often left at the edges of the page." },
  { icon: Sprout, title: "Enduring", text: "Finding dignity, humour, and possibility even when the future is uncertain." },
  { icon: BookHeart, title: "Belonging", text: "Tracing the places, people, and small acts of love that become home." },
];

export default function StoryValues() {
  return (
    <section className="overflow-hidden bg-[#243858] px-6 py-20 text-[#ebe9e1] sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#e58a73]">Between the lines</p>
            <h2 className="mt-4 max-w-md font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
              The stories behind the stories.
            </h2>
            <p className="mt-6 max-w-md text-base leading-7 text-[#ebe9e1]/75">
              Jean&rsquo;s work is rooted in the belief that every life holds a story worth preserving—and that hope can survive even the longest journey.
            </p>
            <Link
              to="/get-the-books"
              className="mt-8 inline-flex rounded-full bg-[#e58a73] px-6 py-3 text-sm font-bold text-[#11171f] transition-transform hover:-translate-y-0.5"
            >
              Begin reading
            </Link>
          </div>

          <div className="grid gap-0 divide-y divide-[#ebe9e1]/20 border-y border-[#ebe9e1]/20">
            {themes.map(({ icon: Icon, title, text }) => (
              <article key={title} className="grid grid-cols-[2.75rem_1fr] gap-4 py-6 sm:grid-cols-[3.5rem_1fr] sm:gap-5 sm:py-7">
                <span className="grid size-10 place-items-center rounded-full bg-[#ebe9e1]/10 text-[#e58a73]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-serif text-2xl">{title}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-[#ebe9e1]/70 sm:text-base">{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
