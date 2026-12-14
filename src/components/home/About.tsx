import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-[linear-gradient(180deg,#e7f2ef_0%,#dcece8_52%,#c6e0da_100%)] px-6 py-24 text-[#11171f] sm:px-8 sm:py-28 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-4xl text-center">
        <p className={`text-sm font-semibold uppercase tracking-[0.22em] text-[#087b68]${hasEntered ? " author-copy-revealed" : ""}`}>
          Meet the author
        </p>
        <h2 className={`mt-5 font-serif text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl${hasEntered ? " author-copy-revealed author-copy-revealed--title" : ""}`}>
          The journey behind the stories.
        </h2>
        <p className={`mx-auto mt-7 max-w-3xl text-lg leading-8 text-[#11171f]/75 sm:text-xl${hasEntered ? " author-copy-revealed author-copy-revealed--description" : ""}`}>
          Jean D&rsquo;amour Ruvahafi writes about displacement, resilience, and
          the search for belonging. His deeply personal books honor the lives,
          sacrifices, and quiet hopes that history too often overlooks.
        </p>
        <Link
          to="/about"
          className={`mt-9 inline-flex items-center gap-2 rounded-md bg-[#087b68] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#065f52]${hasEntered ? " author-copy-revealed author-copy-revealed--link" : ""}`}
        >
          Learn more
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
