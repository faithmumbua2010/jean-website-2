import { Star } from "lucide-react";

const reviews = [
  {
    quote:
      "The Boy Who Refused to Die is one of the best memoirs I have ever read and is beyond a doubt the best book I have read this year.",
    reader: "Taryn",
  },
  {
    quote:
      "This book is a raw and honest account of a young man’s desperate struggle to not just better his life but to survive at all. It is a true testament to humanity’s resilience in the face of extreme adversity.",
    reader: "Mark",
  },
  {
    quote:
      "A beautifully powerful story of resilience, hope, pain and everything in between. The immersive writing makes you feel like you are living the story alongside the author - feeling the heartbreak, desperation, pain and love.",
    reader: "Alexia",
  },
];

export default function ReaderReviews() {
  return (
    <section className="bg-[#f5f0e8] px-6 py-20 text-[#11171f] sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#243858]">
            Reader reviews
          </p>
         
        </header>

        <div className="mt-10 border-t border-[#11171f]/20 sm:mt-12" />

        <div className="mt-12 grid gap-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {reviews.map((review) => (
            <article key={review.reader} className="flex flex-col items-center text-center">
              <span
                aria-label="5 out of 5 stars"
                className="flex gap-1 text-[#f3c66b]"
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    aria-hidden="true"
                    className="size-4 fill-current"
                  />
                ))}
              </span>
              <span aria-hidden="true" className="mt-5 font-serif text-5xl leading-none text-[#354f83]">
                “
              </span>
              <blockquote className="mt-3 max-w-sm text-base leading-7 text-[#11171f]/80">
                {review.quote}
              </blockquote>
              <span aria-hidden="true" className="mt-7 h-px w-14 bg-[#11171f]/35" />
              <p className="mt-5 text-sm font-bold uppercase tracking-[0.12em]">
                {review.reader}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#11171f]/60">
                Amazon reader review
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
