import About from "@/components/home/About";
import Books from "@/components/home/Books";
import Hero from "@/components/home/Hero";
import StoryValues from "@/components/home/StoryValues";

export default function Home() {
  return (
    <main>
      <Hero />
      <Books />
      <About />
      <StoryValues />
    </main>
  );
}
