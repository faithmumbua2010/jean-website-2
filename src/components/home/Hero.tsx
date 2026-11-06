import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

type HeroProps = {
  onSlideChange: (index: number) => void;
};

const slides = [
  {
    eyebrow: "Stories of love, memory & belonging",
    title: "Jean D'amour",
    description:
      "He gives voice to lives history leaves behind, weaving stories of survival, sacrifice, and the stubborn hope of finding home.",
    primaryLabel: "Explore the books",
    primaryTo: "/get-the-books",
    secondaryLabel: "Meet the author",
    secondaryTo: "/#about",
    imageLabel: "Jean D'amour Ruvahafi",
    imageSrc: "/images/WhatsApp Image 2026-11-05 at 14.14.39.jpeg",
    quote: "Every story begins with a moment worth remembering.",
  },
  {
    title: "The Boy Who Refused to Die",
    description:
      "Some battles are fought in silence. Some journeys demand everything. And some souls refuse to give up, no matter how dark the road becomes. The Boy Who Refused to Die is a powerful, thought-provoking title that evokes a story of survival, resilience, and the determination to keep moving forward when life seems impossible",
    primaryLabel: "Get if from Amazon",
    primaryTo: "/get-the-books",
    secondaryLabel: "Read more",
    secondaryTo: "/#books",
    imageLabel: "Book One cover",
    imageSrc: "/images/Sunset Road_ The Boy Who Refused to Die.png",
   
  },
  {
    eyebrow: "Featured book 02",
    title: "Book Two",
    description:
      "A placeholder for the second book's story, release information, and a compelling reason for readers to keep exploring.",
    primaryLabel: "Discover Book Two",
    primaryTo: "/get-the-books",
    secondaryLabel: "Read more",
    secondaryTo: "/#books",
    imageLabel: "Book Two cover",
    quote: "Add a short review, quote, or release date here.",
  },
];

export default function Hero({ onSlideChange }: HeroProps) {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const next = () => setCurrent((i) => (i + 1) % slides.length);
  const prev = () => setCurrent((i) => (i - 1 + slides.length) % slides.length);

  // Move to the next slide every 5 seconds
  // Auto-advance every 5 seconds, but only while the mouse is away
  useEffect(() => {
    onSlideChange(current);
  }, [current, onSlideChange]);

  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrent((i) => (i + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [current, isPaused]);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative min-h-svh overflow-hidden bg-background text-foreground transition-colors"
    >
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.title}
            aria-hidden={index !== current}
            className={`relative w-full shrink-0 ${
              index === 0
                ? "min-h-svh bg-[#087b68]"
                : "px-6 pb-16 pt-8 sm:px-8 lg:px-12 lg:py-14"
            }`}
          >
            {index === 0 ? (
              <>
                <img
                  src={slide.imageSrc}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 h-full w-full object-cover object-top lg:w-[75%]"
                />
                <div className="absolute inset-0 bg-[#071b19]/40 lg:hidden" />
                <div className="absolute inset-y-0 left-0 hidden w-[55%] bg-gradient-to-r from-[#071b19]/60 via-[#071b19]/25 to-transparent lg:block" />
                <div className="relative z-[1] flex min-h-svh items-center justify-center px-6 py-28 text-center text-white sm:px-10 lg:justify-start lg:px-16 lg:text-left xl:px-24">
                  <div className="w-full max-w-4xl lg:max-w-[34rem]">
                    <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-white/85">
                      {slide.eyebrow}
                    </p>
                    <h1 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-8xl">
                      {slide.title}
                    </h1>
                    <p className="mx-auto mt-7 max-w-3xl text-lg leading-8 text-white/90 sm:text-xl lg:mx-0">
                      {slide.description}
                    </p>
                    <div className="mt-9 flex flex-wrap justify-center gap-4 lg:justify-start">
                      <Link
                        to={slide.primaryTo}
                        className="rounded-full bg-[#9E3722] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
                      >
                        {slide.primaryLabel}
                      </Link>
                      <a
                        href={slide.secondaryTo}
                        className="rounded-full border border-white/75 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                      >
                        {slide.secondaryLabel}
                      </a>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
                <div className="order-2 max-w-xl lg:order-1">
                  <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-[#9E3722]">
                    {slide.eyebrow}
                  </p>
                  <h2 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-8xl">
                    {slide.title}
                  </h2>
                  <p className="mt-7 max-w-lg text-lg leading-8 text-foreground/75 sm:text-xl">
                    {slide.description}
                  </p>
                  <div className="mt-9 flex flex-wrap gap-4">
                    <Link
                      to={slide.primaryTo}
                      className="rounded-full bg-[#9E3722] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
                    >
                      {slide.primaryLabel}
                    </Link>
                    <a
                      href={slide.secondaryTo}
                      className="rounded-full border border-input px-6 py-3 text-sm font-semibold transition-colors hover:bg-input"
                    >
                      {slide.secondaryLabel}
                    </a>
                  </div>
                </div>

                <div className="relative order-1 min-h-[28rem] sm:min-h-[36rem] lg:order-2 lg:min-h-[40rem]">
                  {slide.imageSrc ? (
                    <img
                      src={slide.imageSrc}
                      alt={slide.imageLabel}
                      className="absolute inset-0 h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-[#C9BFB0] text-center text-sm font-medium uppercase tracking-[0.18em] text-[#11171F]/65 dark:bg-[#29313B] dark:text-[#EBE9E1]/65">
                      <span>
                        {slide.imageLabel}
                        <br />
                        image placeholder
                      </span>
                    </div>
                  )}
                  <p className="absolute bottom-5 right-5 max-w-48 text-right text-sm italic text-[#11171F]/70 dark:text-[#EBE9E1]/70">
                    &ldquo;{slide.quote}&rdquo;
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-input bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-input sm:left-4"
      >
        <ChevronLeft size={22} />
      </button>

      <button
        type="button"
        onClick={next}
        aria-label="Next slide"
        className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-input bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-input sm:right-4"
      >
        <ChevronRight size={22} />
      </button>
    </section>
  );
}

// export default function Hero() {
//   const [current, setCurrent] = useState(0);
//   const slide = slides[current];

//   const next = () => setCurrent((i) => (i + 1) % slides.length);
//   const prev = () => setCurrent((i) => (i - 1 + slides.length) % slides.length);

//     // Move to the next slide every 5 seconds
//   useEffect(() => {
//     const timer = setInterval(() => {
//       setCurrent((i) => (i + 1) % slides.length)
//     }, 10000)

//     // Clear the timer when the slide changes or the page unmounts
//     return () => clearInterval(timer)
//   }, [current])

//   return (
//     <section className="relative bg-background px-6 pb-16 pt-8 text-foreground transition-colors sm:px-8 lg:min-h-[calc(100vh-96px)] lg:px-12 lg:py-14">
//       <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
//         <div className="order-2 max-w-xl lg:order-1">
//           <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-[#9E3722]">
//             {slide.eyebrow}
//           </p>
//           <h1 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-8xl">
//             {slide.title}
//           </h1>
//           <p className="mt-7 max-w-lg text-lg leading-8 text-foreground/75 sm:text-xl">
//             {slide.description}
//           </p>
//           <div className="mt-9 flex flex-wrap gap-4">
//             <Link
//               to={slide.primaryTo}
//               className="rounded-full bg-[#9E3722] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
//             >
//               {slide.primaryLabel}
//             </Link>
//             <a
//               href={slide.secondaryTo}
//               className="rounded-full border border-input px-6 py-3 text-sm font-semibold transition-colors hover:bg-input"
//             >
//               {slide.secondaryLabel}
//             </a>
//           </div>
//         </div>

//         <div className="relative order-1 min-h-[28rem] sm:min-h-[36rem] lg:order-2 lg:min-h-[40rem]">
//           <div className="absolute inset-0 grid place-items-center bg-[#C9BFB0] text-center text-sm font-medium uppercase tracking-[0.18em] text-[#11171F]/65 dark:bg-[#29313B] dark:text-[#EBE9E1]/65">
//             <span>
//               {slide.imageLabel}
//               <br />
//               image placeholder
//             </span>
//           </div>
//           <div className="absolute -bottom-7 -left-3 grid h-44 w-28 place-items-center border-4 border-background bg-[#9E3722] px-3 text-center text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-xl sm:-left-8 sm:h-56 sm:w-36">
//             <span>{slide.detailLabel}</span>
//           </div>
//           <p className="absolute bottom-5 right-5 max-w-48 text-right text-sm italic text-[#11171F]/70 dark:text-[#EBE9E1]/70">
//             &ldquo;{slide.quote}&rdquo;
//           </p>
//         </div>
//       </div>

//       <button
//         type="button"
//         onClick={prev}
//         aria-label="Previous slide"
//         className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-input bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-input sm:left-4"
//       >
//         <ChevronLeft size={22} />
//       </button>

//       <button
//         type="button"
//         onClick={next}
//         aria-label="Next slide"
//         className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-input bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-input sm:right-4"
//       >
//         <ChevronRight size={22} />
//       </button>
//     </section>
//   );
// }
