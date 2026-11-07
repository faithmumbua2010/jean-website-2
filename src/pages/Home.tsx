import About from "@/components/home/About";
import FeaturedBooks from "@/components/home/FeaturedBooks";
import Hero from "@/components/home/Hero";
import StoryValues from "@/components/home/StoryValues";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturedBooks />
      <About />
      <StoryValues />
    </main>
  );
}
