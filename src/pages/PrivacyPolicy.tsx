import { Link } from "react-router";

export default function PrivacyPolicy() {
  return (
    <main className="min-h-[calc(100vh-96px)] bg-background px-6 py-16 text-foreground sm:px-8 sm:py-20 lg:px-12">
      <article className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#9e3722] dark:text-[#e58a73]">
          Your privacy
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">
          Privacy policy
        </h1>
        <p className="mt-5 text-sm text-foreground/55">
          Last updated October 2026
        </p>

        <div className="mt-10 space-y-8 text-base leading-7 text-foreground/75">
          <section>
            <h2 className="font-serif text-2xl text-foreground">Information this site stores</h2>
            <p className="mt-3">
              This site saves your light or dark theme choice in your browser&apos;s local
              storage so your preference is remembered on your next visit. The site
              does not currently provide an account, newsletter signup, or contact form.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-foreground">Third-party links</h2>
            <p className="mt-3">
              This site may link to external services, including social networks and
              book retailers. When you follow those links, the third party&apos;s own
              privacy policy and practices apply.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-foreground">Changes</h2>
            <p className="mt-3">
              This policy may be updated if the site&apos;s features or data practices
              change. The latest version will be posted on this page.
            </p>
          </section>
        </div>

        <Link
          to="/"
          className="mt-10 inline-block border-b-2 border-[#9e3722] pb-1 text-sm font-bold uppercase tracking-[0.12em] text-foreground transition-colors hover:text-[#9e3722] dark:border-[#e58a73] dark:hover:text-[#e58a73]"
        >
          Back to home
        </Link>
      </article>
    </main>
  );
}