import About from "@/components/home/About";
import Books from "@/components/home/Books";
import Hero from "@/components/home/Hero";
import ReaderReviews from "@/components/home/ReaderReviews";

export default function Home() {
  return (
    <main>
      <Hero />
      <Books />
      <About />
      <ReaderReviews />
    </main>
  );
}
