import { Link } from "react-router";

export default function Hero() {
  return (
    <section className="relative min-h-svh overflow-hidden bg-[#087b68] text-white">
      <img
        src="/images/WhatsApp Image 2026-11-05 at 14.14.39.jpeg"
        alt=""
        aria-hidden="true"
        className="absolute inset-y-0 right-0 h-full w-full object-cover object-top lg:w-[75%]"
      />
      <div className="absolute inset-0 bg-[#071b19]/40 lg:hidden" />
      <div className="absolute inset-y-0 left-0 hidden w-[55%] bg-gradient-to-r from-[#071b19]/60 via-[#071b19]/25 to-transparent lg:block" />
      <div className="relative z-[1] flex min-h-svh items-center justify-center px-6 py-28 text-center sm:px-10 lg:justify-start lg:px-16 lg:text-left xl:px-24">
        <div className="w-full max-w-4xl lg:max-w-[34rem]">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-white/85">
            Stories of love, memory &amp; belonging
          </p>
          <h1 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-8xl">
            Jean D&apos;amour
          </h1>
          <p className="mx-auto mt-7 max-w-3xl text-lg leading-8 text-white/90 sm:text-xl lg:mx-0">
            He gives voice to lives history leaves behind, weaving stories of
            survival, sacrifice, and the stubborn hope of finding home.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4 lg:justify-start">
            <Link
              to="/get-the-books"
              className="rounded-full bg-[#9E3722] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              Explore the books
            </Link>
            <Link
              to="/about"
              className="rounded-full border border-white/75 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              Meet the author
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
