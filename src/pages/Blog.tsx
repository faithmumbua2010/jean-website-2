import { ArrowUpRight } from "lucide-react";

const stories: {
  title: string;
  description: string;
  source: string;
  image: string;
  imageAlt: string;
  href: string;
}[] = [
  {
    title: "How international students are spending Christmas",
    description:
      "Jean D’amour Ruvahafi discusses international students finding community, connection and a place to belong over the holiday season.",
    source: "CBC Radio · The Morning Edition",
    image: "/images/press-cbc-holiday-host.jpg",
    imageAlt: "Jean D’amour Ruvahafi and his Laurier Holiday Host family",
    href: "https://www.cbc.ca/listen/live-radio/1-104-the-morning-edition-k-w/clip/16256848-how-international-students-spending-christmas",
  },
  {
    title: "How this Laurier international student found “a place to call home”",
    description:
      "Through Laurier’s Holiday Host program, Jean D’amour Ruvahafi found a second home in Canada and a genuine Canadian Christmas.",
    source: "CBC News",
    image: "/images/press-cbc-holiday-host.jpg",
    imageAlt: "Jean D’amour Ruvahafi featured in a CBC News holiday story",
    href: "https://www.cbc.ca/news/canada/kitchener-waterloo/wilfrid-laurier-university-holiday-host-program-home-9.7467913",
  },
  {
    title: "This Laurier program creates a Canadian Christmas",
    description:
      "Laurier’s Holiday Host program connects international students with university staff and their families for skating, decorating and shared holiday meals.",
    source: "CBC News",
    image: "/images/press-cbc-canadian-christmas.jpg",
    imageAlt: "Jean D’amour Ruvahafi sharing his Laurier Holiday Host experience",
    href: "https://www.cbc.ca/player/play/video/9.7465604",
  },
  {
    title: "Sharing his survival story",
    description:
      "After applying for scholarships through a student refugee program, Jean D’amour M. Ruvahafi is now studying Health Sciences at Laurier.",
    source: "The Record",
    image: "/images/blog-record-survival.jpg",
    imageAlt: "Jean speaking at a Laurier and WUSC event",
    href: "https://www.therecord.com/news/waterloo-region/ruvahafi-laurier-memoir/article_9a3d8e67-3993-5f9b-bec4-7fce50331bba.html",
  },
  {
    title: "Cambridge Times today: Survivor shares his story",
    description:
      "Jean’s story is featured in the Cambridge Times morning update.",
    source: "Cambridge Times",
    image: "/images/blog-cambridge-morning.jpg",
    imageAlt: "Jean at Laurier’s Health Sciences open house",
    href: "https://www.cambridgetimes.ca/news/cambridge-times-morning-update/article_0e60a8f0-44a2-5765-9963-25069191cd1c.html",
  },
  {
    title: "Laurier student shares personal triumphs and traumas",
    description:
      "At 23, Jean D’amour M. Ruvahafi has survived more than most people endure in a lifetime.",
    source: "Wilfrid Laurier University",
    image: "/images/blog-laurier-feature.jpg",
    imageAlt: "Jean D’amour Ruvahafi holding his memoir at Laurier",
    href: "https://www.wlu.ca/features/2025/fall/laurier-student-shares-personal-triumphs-traumas-in-new-memoir-the-boy-who-refused-to-die.html",
  },
  {
    title: "Congrats to Jean D’amour M. Ruvahafi on his book launch",
    description:
      "Jean, a Laurier student, WUSC Scholar and International Student Leader, recently launched his memoir, The Boy Who Refused to Die.",
    source: "Wilfrid Laurier University",
    image: "/images/blog-facebook-launch.jpg",
    imageAlt: "Jean holding a copy of The Record featuring his story",
    href: "https://www.facebook.com/WilfridLaurierUniversity/posts/congrats-to-jean-damour-m-ruvahafi-on-his-book-launch-jean-a-laurier-student-wus/1336231185213176/",
  },
];

export default function Blog() {
  return (
    <main className="min-h-[calc(100vh-96px)] bg-[#f5f4f0] px-4 pb-16 pt-12 text-foreground sm:px-8 sm:pb-20 sm:pt-16 lg:px-12">
      <section className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9e3722]">
            Jean D’amour
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Stories of hope, resilience &amp; belonging.
          </h1>
          <p className="mx-auto mt-5 max-w-3xl font-serif text-lg leading-8 text-foreground/75 sm:text-xl">
            Conversations, milestones and features on the journey behind{" "}
            <em>The Boy Who Refused to Die</em>.
          </p>
        </header>

        <section className="pt-14 sm:pt-20">
        
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {stories.map((story) => (
              <article key={story.href} className="group min-w-0">
                <a
                  href={story.href}
                  target="_blank"
                  rel="noreferrer"
                  className="relative block w-full overflow-hidden bg-white"
                  style={{ aspectRatio: "5 / 7" }}
                  aria-label={`${story.title} — open article from ${story.source}`}
                >
                  <img
                    src={story.image}
                    alt={story.imageAlt}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </a>
                <p className="mt-5 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground/45">
                  {story.source}
                </p>
                <h3 className="mt-2 font-serif text-xl leading-snug">
                  <a
                    href={story.href}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors group-hover:text-[#9e3722]"
                  >
                    {story.title}
                  </a>
                </h3>
                <p className="mt-2 text-sm leading-6 text-foreground/65">
                  {story.description}
                </p>
                <a
                  href={story.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#9e3722] transition-colors hover:text-[#762716]"
                >
                  Read story
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
